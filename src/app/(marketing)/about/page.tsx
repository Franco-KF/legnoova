import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { SubpageHero } from "@/components/marketing/subpage-hero";
import { CTASection } from "@/components/marketing/cta-section";
import { JsonLd } from "@/components/seo/json-ld";
import { MONEY_BACK_DAYS } from "@/config/billing";
import { siteConfig, siteUrl } from "@/config/site";
import {
  createBreadcrumbSchema,
  createWebPageSchema,
  organizationId,
} from "@/lib/seo-schema";

const description =
  "Legnoova AI is an independent forex trading technology platform building transparent AI chart analysis and demo-first MT5 automation for traders.";

export const metadata: Metadata = {
  title: {
    absolute: "About Legnoova AI | Forex Chart Analysis & MT5 Automation",
  },
  description,
  alternates: {
    canonical: `${siteUrl}/about`,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: "About Legnoova AI",
    description,
    url: `${siteUrl}/about`,
    images: [siteConfig.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Legnoova AI",
    description,
    images: [siteConfig.ogImage.url],
  },
};

const aboutSchema = {
  ...createWebPageSchema({
    path: "/about",
    name: "About Legnoova AI",
    description,
    type: "AboutPage",
  }),
  mainEntity: { "@id": organizationId },
};

const breadcrumbSchema = createBreadcrumbSchema([
  { name: "Home", path: "" },
  { name: "About Legnoova AI", path: "/about" },
]);

const principles = [
  {
    title: "Clarity over hype",
    body: "Every review shows the visible factors behind it so you can check the reasoning instead of trusting a black box.",
  },
  {
    title: "Risk first",
    body: "Automation starts on demo, uses clear checks and risk limits, and lets you pause new orders at any time.",
  },
  {
    title: "You stay in control",
    body: "Legnoova AI is a second opinion. The final decision, and the responsibility for it, always stays with you.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SubpageHero
        eyebrow="About"
        title={<>About Legnoova AI</>}
        subtitle="A clearer second opinion for forex traders — with transparent reasoning, demo-first MT5 automation, and no promises of profit."
      />
      <section className="py-16">
        <div className="mx-auto max-w-3xl space-y-12 px-4 sm:px-6">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              What Legnoova AI is
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Legnoova AI is an independent forex trading technology platform.
              It gives traders an AI second opinion on a chart screenshot:
              possible trend, market structure, support and resistance, and
              possible entry, stop-loss and take-profit levels, each with the
              visible reasons behind it. Traders can keep a journal, follow
              signals and email alerts, and connect a MetaTrader 5 (MT5) demo
              account for controlled automation.
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Legnoova AI is offered as two monthly plans: Forex Essentials at
              $29/month for chart reviews, signals and tools, and Legnoova AI
              MT5 Automation at $59/month for demo-first MT5 automation with
              risk controls. Both plans include a {MONEY_BACK_DAYS}-day
              money-back guarantee.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              What Legnoova AI is not
            </h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-muted-foreground sm:text-base">
              <li>
                Legnoova AI is not a broker. We do not hold your funds, execute
                trades for you, or manage your account.
              </li>
              <li>
                Legnoova AI does not provide financial, investment, or trading
                advice. Chart analysis is for informational and educational
                purposes only.
              </li>
              <li>
                Legnoova AI does not promise profits, win rates, or guaranteed
                results. AI analysis can be wrong, and trading involves risk.
              </li>
              <li>
                Legnoova AI is not affiliated with any computer hardware,
                electronics, furniture, or wood-products company that may share
                a similar name. The official Legnoova AI website is
                www.legnoova.com.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              How the analysis works
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              A chart screenshot passes through six transparent stages: vision
              extraction, structured chart data, seven independent strategy
              modules, a consensus engine, a risk validator, and a final
              validated result. When the strategies disagree, Legnoova AI can
              return WAIT instead of forcing a call.
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Read more about{" "}
              <Link
                href="/how-it-works"
                className="font-medium text-emerald-400 hover:text-emerald-300"
              >
                how the Legnoova AI pipeline works
              </Link>
              ,{" "}
              <Link
                href="/forex-chart-analysis"
                className="font-medium text-emerald-400 hover:text-emerald-300"
              >
                forex chart analysis
              </Link>
              ,{" "}
              <Link
                href="/forex-automation"
                className="font-medium text-emerald-400 hover:text-emerald-300"
              >
                MT5 forex automation
              </Link>
              , or{" "}
              <Link
                href="/pricing"
                className="font-medium text-emerald-400 hover:text-emerald-300"
              >
                pricing
              </Link>
              .
            </p>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              What we stand for
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {principles.map((principle) => (
                <div
                  key={principle.title}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5"
                >
                  <h3 className="font-heading font-semibold">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {principle.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              Contact Legnoova AI
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Questions about Legnoova AI, your subscription, or MT5 setup? Our
              support team can help you with the next step.
            </p>
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
            >
              <Mail className="h-4 w-4" />
              {siteConfig.contactEmail}
            </a>
          </div>
        </div>
      </section>
      <CTASection />
    </>
  );
}
