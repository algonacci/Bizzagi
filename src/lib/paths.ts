import type { LocaleKey } from "./catalog";

export const localeParams = () =>
  (["id", "en"] as const).map((locale) => ({ params: { lang: locale === "en" ? "en" : undefined }, props: { locale } }));

export const localeFromParam = (lang: string | undefined): LocaleKey => (lang === "en" ? "en" : "id");
