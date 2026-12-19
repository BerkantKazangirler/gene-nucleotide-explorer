import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { Transcript } from "@/types";
import { formatNumber } from "@/utils/format";
import { codingShare, transcriptBlocks, type HoverTarget } from "./geometry";

interface Props {
  transcript: Transcript;
  target: HoverTarget | null;
  onPin: (t: HoverTarget) => void;
  onShowBases?: (exon: number) => void;
}

export const ExonInfo = ({ transcript: t, target, onPin, onShowBases }: Props) => {
  const { t: tr } = useTranslation();
  const exon = target && target.transcriptId === t.id ? t.exons.find((e) => e.number === target.exon) : undefined;
  const go = (n: number) => onPin({ transcriptId: t.id, exon: n });

  if (!exon) {
    const share = codingShare(t);
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p>
          <b>{t.id}</b>
          {t.product && <span className="text-ink-soft"> {t.product}</span>}
          <br />
          {tr("exonInfo.summary", {
            count: t.exons.length,
            total: formatNumber(share.total),
            cds: formatNumber(share.cds),
          })}
        </p>
        <Btn onClick={() => go(1)}>{tr("exonInfo.selectFirst")}</Btn>
      </div>
    );
  }

  const blocks = transcriptBlocks(t).filter((b) => b.exon === exon.number);
  const coding = blocks.filter((b) => b.kind === "cds").reduce((a, b) => a + b.end - b.start + 1, 0);
  const kind = coding === 0 ? "UTR" : coding === exon.length ? "CDS" : tr("exonInfo.partlyCds");

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <div className="overflow-x-auto max-w-full">
        <table>
          <tbody>
            <tr className="text-ink-soft">
              <Cell>{tr("exonInfo.colExon")}</Cell>
              <Cell>{tr("exonInfo.colPosition")}</Cell>
              <Cell>{tr("exonInfo.colLength")}</Cell>
              <Cell>{tr("exonInfo.colCoding")}</Cell>
              <Cell>{tr("exonInfo.colType")}</Cell>
            </tr>
            <tr className="font-semibold">
              <Cell>
                {exon.number} / {t.exons.length}
              </Cell>
              <Cell>
                {formatNumber(exon.start)}–{formatNumber(exon.end)}
              </Cell>
              <Cell>{tr("units.bases", { n: formatNumber(exon.length) })}</Cell>
              <Cell>{tr("units.bases", { n: formatNumber(coding) })}</Cell>
              <Cell>{kind}</Cell>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => go(exon.number - 1)} disabled={exon.number <= 1}>
          {tr("exonInfo.previous")}
        </Btn>
        <Btn onClick={() => go(exon.number + 1)} disabled={exon.number >= t.exons.length}>
          {tr("exonInfo.next")}
        </Btn>
        {onShowBases && <Btn onClick={() => onShowBases(exon.number)}>{tr("exonInfo.showBases")}</Btn>}
      </div>
    </div>
  );
};

const Cell = ({ children }: { children: ReactNode }) => <td className="pr-6 py-0.5 whitespace-nowrap">{children}</td>;

const Btn = ({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="h-8 px-3 border border-line rounded bg-paper hover:border-ink disabled:opacity-40 disabled:hover:border-line"
  >
    {children}
  </button>
);
