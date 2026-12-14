import { CONSENSUS_THRESHOLDS, PLANS } from "@/config/plans";
import { siteConfig, siteUrl } from "@/config/site";

export const organizationId = `${siteUrl}/#organization`;
export const websiteId = `${siteUrl}/#website`;
export const softwareId = `${siteUrl}/#software`;

const logoUrl = `${siteUrl}/logo.png`;
const prices = PLANS.map((plan) => plan.price);

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": organizationId,
  name: siteConfig.name,
  alternateName: siteConfig.alternateNames,
  legalName: siteConfig.legalName,
  url: siteUrl,
  logo: {
    "@type": "ImageObject",
    "@id": `${siteUrl}/#logo`,
    url: logoUrl,
    contentUrl: logoUrl,
    width: 512,
    height: 512,
    caption: `${siteConfig.name} logo`,
  },
  image: { "@id": `${siteUrl}/#logo` },
  description: siteConfig.entityDescription,
  disambiguatingDescription: siteConfig.disambiguatingDescription,
  slogan: siteConfig.tagline,
  email: siteConfig.contactEmail,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    email: siteConfig.contactEmail,
    availableLanguage: ["English"],
  },
  knowsAbout: [
    "Forex trading",
    "Forex chart analysis",
    "Technical analysis",
    "Market structure",
    "Support and resistance",
    "Smart Money Concepts",
    "MetaTrader 5 automation",
    "Risk management",
    "AI trading tools",
  ],
  ...(siteConfig.socialProfiles.length > 0
    ? { sameAs: siteConfig.socialProfiles }
    : {}),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": websiteId,
  name: siteConfig.name,
  alternateName: siteConfig.alternateNames,
  url: siteUrl,
  description: siteConfig.description,
  inLanguage: siteConfig.inLanguage,
  publisher: { "@id": organizationId },
};

export const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": softwareId,
  name: siteConfig.name,
  alternateName: siteConfig.alternateNames,
  url: siteUrl,
  description: siteConfig.entityDescription,
  applicationCategory: "FinanceApplication",
  applicationSubCategory: "Forex chart analysis and MetaTrader 5 automation",
  operatingSystem: "Web",
  inLanguage: siteConfig.inLanguage,
  image: logoUrl,
  publisher: { "@id": organizationId },
  offers: {
    "@type": "AggregateOffer",
    lowPrice: String(Math.min(...prices)),
    highPrice: String(Math.max(...prices)),
    priceCurrency: "USD",
    offerCount: PLANS.length,
    offers: PLANS.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      price: String(plan.price),
      priceCurrency: "USD",
      description: plan.tagline,
      url: `${siteUrl}/pricing`,
    })),
  },
  featureList: [
    "AI forex chart analysis",
    "Trend detection",
    "Market structure",
    "Support and resistance",
    "Smart Money Concepts",
    "Entry, take profit and stop loss ideas",
    `${CONSENSUS_THRESHOLDS.buy}% agreement threshold before a signal forms`,
  ],
};

export function createBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path ? `${siteUrl}${item.path}` : siteUrl,
    })),
  };
}

export function createWebPageSchema(input: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage";
}) {
  return {
    "@context": "https://schema.org",
    "@type": input.type ?? "WebPage",
    "@id": `${siteUrl}${input.path}#webpage`,
    url: `${siteUrl}${input.path}`,
    name: input.name,
    description: input.description,
    inLanguage: siteConfig.inLanguage,
    isPartOf: { "@id": websiteId },
    about: { "@id": organizationId },
    publisher: { "@id": organizationId },
  };
}
