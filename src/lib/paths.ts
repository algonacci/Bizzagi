export const localeParams = () =>
  (["id", "en"] as const).map((locale) => ({ params: { lang: locale === "en" ? "en" : undefined }, props: { locale } }));
