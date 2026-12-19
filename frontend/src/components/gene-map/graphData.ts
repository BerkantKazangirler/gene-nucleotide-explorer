import type { TFunction } from "i18next";
import type { Transcript } from "@/types";
import { formatNumber } from "@/utils/format";
import { transcriptBlocks } from "./geometry";

export type NodeKind = "gene" | "transcript" | "exon" | "protein";

export interface GeneNode {
  id: string;
  kind: NodeKind;
  label: string;
  product?: string | null;
  exonCount?: number;
  transcriptCount?: number;
  exonIn?: Record<string, number>;
  coding?: boolean;
  length?: number;
  transcripts?: string[];
}

export interface GeneLink {
  source: string;
  target: string;
  kind: "gene-transcript" | "transcript-exon" | "transcript-protein";
  transcript: string;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function buildGraph(symbol: string, transcripts: Transcript[]) {
  const nodes = new Map<string, GeneNode>();
  const links: GeneLink[] = [];
  const geneId = "gene";

  nodes.set(geneId, {
    id: geneId,
    kind: "gene",
    label: symbol,
    transcriptCount: transcripts.length,
  });

  const unique = new Map<string, { start: number; end: number }>();
  for (const t of transcripts) for (const e of t.exons) unique.set(`${e.start}-${e.end}`, { start: e.start, end: e.end });
  const order = [...unique.entries()].sort((a, b) => a[1].start - b[1].start || a[1].end - b[1].end);
  order.forEach(([key, e], i) => {
    nodes.set(`exon:${key}`, {
      id: `exon:${key}`,
      kind: "exon",
      label: `E${i + 1}`,
      exonIn: {},
      coding: false,
      length: e.end - e.start + 1,
    });
  });

  for (const t of transcripts) {
    const tid = `tx:${t.id}`;
    nodes.set(tid, {
      id: tid,
      kind: "transcript",
      label: t.id,
      product: t.product,
      exonCount: t.exons.length,
    });
    links.push({ source: geneId, target: tid, kind: "gene-transcript", transcript: t.id });

    const coding = new Set(transcriptBlocks(t).filter((b) => b.kind === "cds").map((b) => b.exon));
    for (const e of t.exons) {
      const node = nodes.get(`exon:${e.start}-${e.end}`)!;
      node.exonIn![t.id] = e.number;
      node.coding ||= coding.has(e.number);
      links.push({ source: tid, target: node.id, kind: "transcript-exon", transcript: t.id });
    }

    if (t.cds) {
      const pid = `protein:${t.cds.protein_id ?? t.id}`;
      const existing = nodes.get(pid);
      if (existing) existing.transcripts!.push(t.id);
      else
        nodes.set(pid, {
          id: pid,
          kind: "protein",
          label: t.cds.protein_id ?? "protein",
          transcripts: [t.id],
        });
      links.push({ source: tid, target: pid, kind: "transcript-protein", transcript: t.id });
    }
  }

  return { nodes: [...nodes.values()], links };
}

/** HTML tooltip for a graph node, built when it is shown so it follows the current language. */
export function nodeTooltip(n: GeneNode, t: TFunction): string {
  switch (n.kind) {
    case "gene":
      return `<b>${esc(n.label)}</b><br>${t("units.transcripts", { count: n.transcriptCount ?? 0 })}`;
    case "transcript":
      return `<b>${esc(n.label)}</b>${n.product ? `<br>${esc(n.product)}` : ""}<br>${t("units.exons", { count: n.exonCount ?? 0 })}`;
    case "exon": {
      const [s, e] = n.id.slice(5).split("-").map(Number);
      const uses = Object.entries(n.exonIn!)
        .map(([tid, num]) => t("graph.exonUse", { id: esc(tid), n: num }))
        .join("<br>");
      const kind = n.coding ? t("graph.exonCoding") : t("graph.exonNoncoding");
      return `<b>${n.label}</b> ${kind}<br>${formatNumber(s)}–${formatNumber(e)}, ${t("units.bases", { n: formatNumber(n.length!) })}<br>${uses}`;
    }
    case "protein":
      return `<b>${esc(n.label)}</b><br>${t("graph.proteinTip")}<br>${n.transcripts!.map(esc).join("<br>")}`;
  }
}
