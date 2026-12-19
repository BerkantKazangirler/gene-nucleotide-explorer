import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { LanguageSwitch } from "./language-switch";

const ORGANISMS = ["Homo sapiens", "Mus musculus"];

interface Props {
  query: string;
  organism: string;
  showSearch: boolean;
  onHome: () => void;
  onSearch: (q: string, organism: string) => void;
  onOpenData: () => void;
}

export const Navbar = ({ query, organism, showSearch, onHome, onSearch, onOpenData }: Props) => {
  const { t } = useTranslation();
  const [text, setText] = useState(query);
  const [org, setOrg] = useState(organism);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (q) onSearch(q, org);
  };

  return (
    <header className="border-b border-line bg-paper">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center gap-x-8 gap-y-2">
        <button onClick={onHome} className="font-bold text-[17px] whitespace-nowrap">
          Gene Nucleotide Explorer
        </button>
        {showSearch && (
          <form onSubmit={submit} role="search" className="flex flex-1 min-w-[280px] max-w-2xl">
            <label className="sr-only" htmlFor="q">
              {t("nav.searchLabel")}
            </label>
            <input
              id="q"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              autoComplete="off"
              spellCheck={false}
              className="flex-1 min-w-0 h-9 border border-line border-r-0 rounded-l px-3 bg-paper focus:outline-none focus:border-base-c"
            />
            <label className="sr-only" htmlFor="organism">
              {t("common.species")}
            </label>
            <select
              id="organism"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              className="h-9 border border-line border-r-0 px-2 bg-sheet text-sm"
            >
              <option value="">{t("common.allSpecies")}</option>
              {ORGANISMS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <button className="h-9 px-4 rounded-r bg-ink text-paper text-sm font-semibold hover:bg-base-c">{t("common.search")}</button>
          </form>
        )}
        <div className="ml-auto flex items-center gap-2">
        <LanguageSwitch />
        <button
          onClick={onOpenData}
          className="h-8 px-3 border border-line rounded bg-paper hover:border-ink text-sm font-semibold whitespace-nowrap"
        >
          {t("common.rawData")}
        </button>
        </div>
      </div>
    </header>
  );
};
