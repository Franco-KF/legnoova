import type { Metadata } from "next";
import { Features } from "@/components/marketing/features";
import { SubpageHero } from "@/components/marketing/subpage-hero";
import { CTASection } from "@/components/marketing/cta-section";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig, siteUrl } from "@/config/site";
import {
  createBreadcrumbSchema,
  createWebPageSchema,
} from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "AI Forex Analysis Features | Chart Tools & Signals",
  description:
    "Explore Legnoova AI feature set: AI chart analysis, trend detection, market structure, support and resistance, entry TP & SL ideas, multi-timeframe thinking and analysis history.",
  alternates: {
    canonical: `${siteUrl}/features`,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: "Features — Legnoova AI",
    description:
      "AI chart analysis, trend detection, market structure, levels, entry TP & SL ideas, and multi-timeframe thinking.",
    url: `${siteUrl}/features`,
    images: [siteConfig.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Features — Legnoova AI",
    description:
      "Everything you need for smarter chart analysis. Your AI second opinion for forex.",
    images: [siteConfig.ogImage.url],
  },
};

const webPageSchema = createWebPageSchema({
  path: "/features",
  name: "Features — Legnoova AI",
  description:
    "All Legnoova AI features: chart analysis, trend detection, market structure, support & resistance, entries, take profit, stop loss, multi-timeframe thinking and history.",
});

const breadcrumbSchema = createBreadcrumbSchema([
  { name: "Home", path: "" },
  { name: "Features", path: "/features" },
]);

export default function FeaturesPage() {
  return (
    <>
      <JsonLd data={webPageSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SubpageHero
        eyebrow="Features"
        title={<>Everything You Need to<br className="hidden sm:block" /> Validate Your Analysis</>}
        subtitle="Every feature of Legnoova is engineered to give you one thing: a clearer decision before you risk your money."
      />
      <Features />
      <CTASection />
    </>
  );
}
