// Keep this file name neutral, for the same reason as pageEvents.ts.
const CONTAINER = "GTM-TH657JPS";
const EEA_GB_CH = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" ");
const DENIED_ADS = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };

if (typeof window !== "undefined" && window.location.hostname === "bizzagi.com") {
  const layer = ((window as Window & { dataLayer?: unknown[] }).dataLayer ??= []);
  // Google reads consent commands only from a real arguments object, not from an array.
  const command: (...args: unknown[]) => void = function () {
    layer.push(arguments);
  };
  command("consent", "default", { ...DENIED_ADS, analytics_storage: "granted" });
  command("consent", "default", { ...DENIED_ADS, analytics_storage: "denied", region: EEA_GB_CH });
  layer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER}`;
  document.head.append(script);
}
