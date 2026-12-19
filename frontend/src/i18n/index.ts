import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./locales/en";
import { tr } from "./locales/tr";

export const LANGUAGES = ["tr", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = "gne-lang";
const isLanguage = (v: unknown): v is Language => LANGUAGES.includes(v as Language);

// Order: ?lang= in the address (handy for sharing an English link), the user's saved choice,
// then the browser language. Turkish stays the default.
function initialLanguage(): Language {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (isLanguage(fromUrl)) return fromUrl;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // storage may be unavailable (private mode); fall through
  }
  const browser = (navigator.languages?.[0] ?? navigator.language ?? "").toLowerCase();
  return browser.startsWith("tr") || !browser ? "tr" : "en";
}

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  try {
    window.localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // ignore
  }
});

void i18n.use(initReactI18next).init({
  resources: { tr: { translation: tr }, en: { translation: en } },
  lng: initialLanguage(),
  fallbackLng: "tr",
  supportedLngs: LANGUAGES,
  interpolation: { escapeValue: false }, // React already escapes
});
document.documentElement.lang = i18n.language;

/** Locale for number and time formatting. */
export const numberLocale = () => (i18n.language === "en" ? "en-US" : "tr-TR");

export default i18n;
