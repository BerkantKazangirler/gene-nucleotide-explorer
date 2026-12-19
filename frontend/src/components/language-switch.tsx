import { useTranslation } from "react-i18next";
import { LANGUAGES } from "@/i18n";

/** TR | EN toggle. The choice is saved in the browser and restored on the next visit. */
export const LanguageSwitch = () => {
  const { t, i18n } = useTranslation();
  return (
    <div role="group" aria-label={t("common.language")} className="flex h-8 rounded border border-line bg-paper p-0.5 text-xs font-semibold">
      {LANGUAGES.map((lng) => {
        const active = i18n.resolvedLanguage === lng;
        return (
          <button
            key={lng}
            type="button"
            lang={lng}
            aria-pressed={active}
            onClick={() => void i18n.changeLanguage(lng)}
            className={`px-2 rounded-sm uppercase ${active ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}
          >
            {lng}
          </button>
        );
      })}
    </div>
  );
};
