const fallbackSiteUrl = "https://www.legnoova.com";

// Keep one canonical host everywhere. Vercel permanently redirects the apex
// domain (legnoova.com) to www.legnoova.com, so every canonical URL, sitemap
// entry and metadata URL must use the final www host. Otherwise Google follows
// the canonical into a redirect and reports "Page with redirect".
function normalizeSiteUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.hostname === "legnoova.com") {
      parsed.hostname = "www.legnoova.com";
    }
    return parsed.origin;
  } catch {
    return fallbackSiteUrl;
  }
}

export const siteUrl = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || fallbackSiteUrl
);

export const siteConfig = {
  name: "Legnoova AI",
  legalName: "Legnoova",
  alternateNames: ["Legnoova", "Legnoova AI Forex", "Legnoova Trading AI"],
  tagline: "A clearer way to check your forex chart and plan your next move.",
  defaultTitle:
    "Legnoova AI | Forex Chart Analysis, Signals & MT5 Automation",
  url: siteUrl,
  description:
    "Legnoova AI gives forex traders an AI second opinion on every chart: trend, key levels, possible entry, stop and targets, plus demo-first MT5 automation.",
  entityDescription:
    "Legnoova AI is an independent forex trading technology platform that provides AI chart analysis, structured signals, a trading journal, and demo-first MetaTrader 5 (MT5) automation for traders who want a clearer second opinion before they act.",
  disambiguatingDescription:
    "Legnoova AI is a forex chart analysis and MetaTrader 5 automation platform. It is a trading technology brand and is not affiliated with any computer hardware, electronics, furniture, or wood-products company that may share a similar name.",
  keywords: [
    "Legnoova",
    "Legnoova AI",
    "Legnoova forex",
    "Legnoova AI trading bot",
    "Legnoova MT5",
    "Legnoova chart analysis",
    "AI forex chart analysis",
    "forex chart analysis",
    "forex trading tools",
    "forex chart screenshot review",
    "structured forex signals",
    "forex signals with stop loss",
    "AI forex signals",
    "forex AI",
    "AI forex analysis",
    "forex second opinion",
    "AI trading assistant",
    "forex market structure",
    "support and resistance AI",
    "forex entry take profit stop loss",
    "AI signal validation",
    "trade analysis tool",
    "forex trend detection",
    "AI for traders",
    "smart money concepts AI",
    "forex analysis tool",
    "MT5 automation",
    "forex trading bot",
    "signal hit rate",
    "trading journal",
  ],
  socialProfiles: [] as string[],
  ogImage: {
    url: `${siteUrl}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: "Legnoova AI — forex chart analysis and demo-first MT5 automation",
  },
  ogSiteName: "Legnoova AI",
  twitter: {
    card: "summary_large_image",
    site: "@legnoova",
    creator: "@legnoova",
  },
  contactEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "support@legnoova.com",
  author: "Legnoova AI",
  inLanguage: "en",
};


