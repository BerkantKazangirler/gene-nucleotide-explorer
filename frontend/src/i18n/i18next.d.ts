import "i18next";
import type { tr } from "./locales/tr";

// Type-checks every t("...") key against the Turkish texts.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: typeof tr };
  }
}
