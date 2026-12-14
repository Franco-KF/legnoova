import type { Metadata } from "next";
import { PLANS } from "@/config/plans";
import { MONEY_BACK_DAYS } from "@/config/billing";
import { PricingCard } from "@/components/marketing/pricing-card";
import { SubpageHero } from "@/components/marketing/subpage-hero";
import { FAQ } from "@/components/marketing/faq";
import { CTASection } from "@/components/marketing/cta-section";
import { JsonLd } from "@/components/seo/json-ld";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { siteConfig, siteUrl } from "@/config/site";
import {
  createBreadcrumbSchema,
  createWebPageSchema,
} from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Forex Chart Analysis & MT5 Automation Pricing",
  description: "Legnoova AI pricing: forex chart analysis for $29/month and demo-first MT5 automation for $59/month. Secure monthly billing and cancel anytime.",
  alternates: {
    canonical: `${siteUrl}/pricing`,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: "Pricing — Legnoova AI",
    description: "Secure monthly billing. Your next trade deserves a second opinion.",
    url: `${siteUrl}/pricing`,
    images: [siteConfig.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing — Legnoova AI",
    description: "Secure monthly billing. Your next trade deserves a second opinion.",
    images: [siteConfig.ogImage.url],
  },
};

const pricingSchema = {
  "@context": "https://schema.org",
  "@type": "Product",
  "@id": `${siteUrl}/pricing#product`,
  name: "Legnoova AI Forex Chart Analysis & MT5 Automation",
  description:
    "AI-powered forex chart analysis and demo-first MetaTrader 5 automation. An independent second opinion that validates setups before you trade.",
  url: `${siteUrl}/pricing`,
  image: `${siteUrl}/logo.png`,
  brand: {
    "@type": "Brand",
    name: siteConfig.name,
  },
  offers: {
    "@type": "AggregateOffer",
    lowPrice: String(Math.min(...PLANS.map((p) => p.price))),
    highPrice: String(Math.max(...PLANS.map((p) => p.price))),
    priceCurrency: "USD",
    offerCount: PLANS.length,
    availability: "https://schema.org/InStock",
    offers: PLANS.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      price: String(plan.price),
      priceCurrency: "USD",
      description: plan.tagline,
      url: `${siteUrl}/pricing`,
    })),
  },
};

const webPageSchema = createWebPageSchema({
  path: "/pricing",
  name: "Pricing — Legnoova AI",
  description: "Forex chart analysis for $29/month and demo-first MT5 automation for $59/month.",
});

const breadcrumbSchema = createBreadcrumbSchema([
  { name: "Home", path: "" },
  { name: "Pricing", path: "/pricing" },
]);

export default function PricingPage() {
  return (
    <>
      <JsonLd data={pricingSchema} />
      <JsonLd data={webPageSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SubpageHero
        eyebrow="Pricing"
        title={<>Forex Analysis for $29.<br className="hidden sm:block" /> Legnoova AI MT5 Automation for $59.</>}
        subtitle="Choose chart analysis or connect the Legnoova AI MT5 trading bot. Subscribe securely through Paddle and cancel anytime."
      />
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2 lg:gap-6">
            {PLANS.map((plan) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                popular={plan.id === "broker"}
                ctaLabel={plan.id === "broker" ? "Activate MT5 tools" : "Start chart analysis"}
                footnote={plan.note}
              />
            ))}
          </div>

          <div className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, label: "Secure monthly billing" },
              { icon: BadgeCheck, label: `${MONEY_BACK_DAYS}-day money-back guarantee` },
              { icon: ShieldCheck, label: "Pay monthly · cancel anytime" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center justify-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-3 text-xs text-muted-foreground"
              >
                <Icon className="h-4 w-4 shrink-0 text-emerald-400" />
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>
      <FAQ />
      <CTASection />
    </>
  );
}
