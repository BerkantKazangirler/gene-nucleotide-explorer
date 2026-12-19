import { useState, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useFetch } from "@/hooks/useFetch";
import type { SearchResponse } from "@/types";
import { formatLength } from "@/utils/format";

const EXAMPLES = ["MEFV", "BRCA1", "TP53", "CFTR", "HBB"];
const ORGANISMS = [
  { value: "", label: "common.allSpecies" },
  { value: "Homo sapiens", label: "common.human" },
  { value: "Mus musculus", label: "common.mouse" },
] as const;

interface Props {
  query: string;
  organism: string;
  onSearch: (q: string, organism: string) => void;
  onOpen: (geneId: string) => void;
}

export const SearchLayout = ({ query, organism, onSearch, onOpen }: Props) => {
  const { t } = useTranslation();
  const url = query
    ? `/api/search?q=${encodeURIComponent(query)}${organism ? `&organism=${encodeURIComponent(organism)}` : ""}`
    : null;
  const state = useFetch<SearchResponse>(url);
  const [text, setText] = useState(query);
  const [org, setOrg] = useState(organism);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (q) onSearch(q, org);
  };

  if (!query) {
    return (
      <div className="pt-8 max-w-3xl">
        <h1 className="text-xl font-semibold">{t("search.title")}</h1>
        <p className="mt-2 text-ink-soft leading-relaxed">
          {t("search.intro")}
        </p>
        <form onSubmit={submit} className="mt-6">
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="home-q">
              {t("search.inputLabel")}
            </label>
            <input
              id="home-q"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("search.placeholder")}
              autoComplete="off"
              spellCheck={false}
              autoFocus
              className="flex-1 min-w-0 h-14 rounded-xl border border-line bg-paper px-4 text-lg font-medium placeholder:text-ink-soft/60 focus:outline-none focus:border-base-c"
            />
            <button className="h-14 px-6 rounded-xl bg-ink text-paper font-bold hover:bg-base-c transition-colors">{t("common.search")}</button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <fieldset className="flex rounded-lg border border-line p-0.5 bg-paper">
              <legend className="sr-only">{t("common.species")}</legend>
              {ORGANISMS.map((o) => (
                <label
                  key={o.value}
                  className={`px-3 py-1.5 rounded-md cursor-pointer ${org === o.value ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}
                >
                  <input
                    type="radio"
                    name="organism"
                    className="sr-only"
                    checked={org === o.value}
                    onChange={() => setOrg(o.value)}
                  />
                  {t(o.label)}
                </label>
              ))}
            </fieldset>
            <div className="flex flex-wrap items-center gap-2 text-ink-soft">
              <span>{t("search.try")}</span>
              {EXAMPLES.map((ex) => (
                <button
                  type="button"
                  key={ex}
                  onClick={() => {
                    setText(ex);
                    setOrg("Homo sapiens");
                    onSearch(ex, "Homo sapiens");
                  }}
                  className="font-mono text-[13px] px-2 py-1 rounded-md border border-line bg-paper text-ink hover:border-ink"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="pt-6" aria-live="polite">
      <h1 className="text-xl font-semibold">
        {t("search.resultsTitle")} <span className="font-normal">{query}</span>
        {organism && <span className="font-normal text-ink-soft"> ({organism})</span>}
      </h1>

      {state.status === "loading" && <p className="mt-4 text-ink-soft">{t("search.searching")}</p>}
      {state.status === "error" && (
        <div className="mt-4">
          <Notice tone="error">{state.error}</Notice>
        </div>
      )}
      {state.status === "success" && state.data.results.length === 0 && (
        <div className="mt-4">
          <Notice>
            {t("search.noResults", { query: state.data.query, all: t("common.allSpecies") })}
          </Notice>
        </div>
      )}
      {state.status === "success" && state.data.results.length > 0 && (
        <>
          <p className="mt-1 text-sm text-ink-soft">
            {state.data.total > state.data.results.length
              ? t("search.foundShown", { total: state.data.total, shown: state.data.results.length })
              : t("search.found", { count: state.data.results.length })}
          </p>
          <div className="mt-4 overflow-x-auto border border-line rounded">
            <table className="w-full text-sm">
              <thead className="bg-sheet text-left text-ink-soft">
                <tr>
                  <th className="px-3 py-2 font-semibold">{t("search.colSymbol")}</th>
                  <th className="px-3 py-2 font-semibold">{t("search.colDescription")}</th>
                  <th className="px-3 py-2 font-semibold">{t("search.colSpecies")}</th>
                  <th className="px-3 py-2 font-semibold">{t("search.colLocation")}</th>
                  <th className="px-3 py-2 font-semibold text-right">{t("search.colExons")}</th>
                  <th className="px-3 py-2 font-semibold text-right">{t("search.colLength")}</th>
                </tr>
              </thead>
              <tbody>
                {state.data.results.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => r.has_location && onOpen(r.id)}
                    className={`border-t border-line ${r.has_location ? "cursor-pointer hover:bg-sheet" : "text-ink-soft"}`}
                  >
                    <td className="px-3 py-2 font-semibold whitespace-nowrap">
                      {r.has_location ? (
                        <a
                          href={`?gene=${r.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onOpen(r.id);
                          }}
                        >
                          {r.symbol ?? r.id}
                        </a>
                      ) : (
                        r.symbol ?? r.id
                      )}
                    </td>
                    <td className="px-3 py-2">{r.description}</td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <i>{r.organism}</i>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">{r.map_location ?? "—"}</td>
                    <td className="px-3 py-2 text-right">{r.exon_count > 0 ? r.exon_count : "—"}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      {r.has_location ? formatLength(r.length) : t("search.noLocation")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export const Notice = ({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "error" }) => (
  <div
    role={tone === "error" ? "alert" : undefined}
    className={`border-l-4 px-3 py-2 max-w-3xl text-sm ${tone === "error" ? "border-base-t bg-base-t/5 text-base-t" : "border-line bg-sheet text-ink-soft"}`}
  >
    {children}
  </div>
);
