import type { Metadata } from "next";
import { Hero } from "@/components/marketing/hero";
import { ProductExplanation } from "@/components/marketing/product-explanation";
import { CoreValue } from "@/components/marketing/core-value";
import { Features } from "@/components/marketing/features";
import { Strategies } from "@/components/marketing/strategies";
import { UseCase } from "@/components/marketing/use-case";
import { TrustPrinciples } from "@/components/marketing/trust-principles";
import { Pricing } from "@/components/marketing/pricing";
import { FAQ } from "@/components/marketing/faq";
import { CTASection } from "@/components/marketing/cta-section";
import { SupportSection } from "@/components/marketing/support-section";
import { BrokerAutomation } from "@/components/marketing/broker-automation";
import { TraderCommunity } from "@/components/marketing/trader-community";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig, siteUrl } from "@/config/site";
import { faqs } from "@/config/faqs";
import { createWebPageSchema, softwareSchema } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: { absolute: siteConfig.defaultTitle },
  description: siteConfig.description,
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.defaultTitle,
    description: siteConfig.description,
    url: siteUrl,
    images: [siteConfig.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.defaultTitle,
    description: siteConfig.description,
    images: [siteConfig.ogImage.url],
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${siteUrl}#faq`,
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

const homePageSchema = createWebPageSchema({
  path: "",
  name: siteConfig.defaultTitle,
  description: siteConfig.description,
});

export default function Home() {
  return (
    <>
      <JsonLd data={faqSchema} />
      <JsonLd data={homePageSchema} />
      <JsonLd data={softwareSchema} />
      <Hero />
      <TraderCommunity />
      <ProductExplanation />
      <CoreValue />
      <Features />
      <BrokerAutomation />
      <Strategies />
      <UseCase />
      <TrustPrinciples />
      <Pricing />
      <FAQ />
      <SupportSection />
      <CTASection />
    </>
  );
}
