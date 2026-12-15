import { describe, expect, it } from "vitest";
import {
  MARKETING_TEMPLATES,
  getMarketingTemplate,
  renderMarketingEmail,
} from "@/emails/marketing";
import { buildAudienceFilter, MAX_RECIPIENTS } from "@/lib/admin/audiences";
import { parseEmailList } from "@/lib/admin/audience-options";

describe("marketing email templates", () => {
  it("exposes unique templates with complete defaults", () => {
    const ids = new Set(MARKETING_TEMPLATES.map((template) => template.id));
    expect(ids.size).toBe(MARKETING_TEMPLATES.length);

    for (const template of MARKETING_TEMPLATES) {
      expect(template.defaultSubject.length).toBeGreaterThan(0);
      expect(template.defaultHeadline.length).toBeGreaterThan(0);
      expect(template.defaultMessage.length).toBeGreaterThan(0);
      expect(template.defaultCtaLabel.length).toBeGreaterThan(0);
      expect(template.defaultCtaPath.startsWith("/")).toBe(true);
      expect(template.bullets.length).toBeGreaterThan(0);
    }
  });

  it("personalizes the subject and escapes untrusted names", () => {
    const rendered = renderMarketingEmail({
      templateId: "welcome",
      name: "<script>alert(1)</script>",
      unsubscribeUrl: "https://www.legnoova.com/api/unsubscribe?token=test",
    });

    expect(rendered.html).not.toContain("<script>");
    expect(rendered.html).toContain("&lt;script&gt;");
    expect(rendered.html).toContain("Unsubscribe from product updates");
    expect(rendered.text).toContain("Unsubscribe from product updates:");
  });

  it("applies admin overrides and blocks external CTA links", () => {
    const rendered = renderMarketingEmail({
      templateId: "promo",
      subject: "Custom subject",
      headline: "A custom headline",
      message: "A custom message",
      ctaLabel: "Open offer",
      ctaUrl: "https://evil.example/phish",
      unsubscribeUrl: "https://www.legnoova.com/api/unsubscribe?token=test",
    });

    expect(rendered.subject).toBe("Custom subject");
    expect(rendered.html).toContain("A custom headline");
    expect(rendered.html).toContain("A custom message");
    expect(rendered.html).toContain("Open offer");
    expect(rendered.html).not.toContain("evil.example");
    expect(rendered.html).toContain("/app/analyze");
  });

  it("allows internal and legnoova.com CTA links", () => {
    const internal = renderMarketingEmail({
      templateId: "feature",
      ctaUrl: "/app/pricing",
    });
    expect(internal.html).toContain("/app/pricing");

    const official = renderMarketingEmail({
      templateId: "feature",
      ctaUrl: "https://www.legnoova.com/app/signals",
    });
    expect(official.html).toContain("https://www.legnoova.com/app/signals");
  });

  it("renders the brand mark, hero artwork and favicon metadata", () => {
    const rendered = renderMarketingEmail({
      templateId: "welcome",
      unsubscribeUrl: "https://www.legnoova.com/api/unsubscribe?token=test",
    });

    expect(rendered.html).toContain("/email/logo-mark.png");
    expect(rendered.html).toContain("/email/hero.png");
    expect(rendered.html).toContain('rel="icon"');
    expect(rendered.html).toContain('rel="apple-touch-icon"');
  });

  it("falls back to the welcome template for unknown ids", () => {
    expect(getMarketingTemplate("nope")).toBeUndefined();
    const rendered = renderMarketingEmail({ templateId: "nope" });
    expect(rendered.subject).toContain("Welcome to Legnoova");
  });
});

describe("email audiences", () => {
  it("parses, validates and dedupes email lists", () => {
    expect(
      parseEmailList("A@Example.com, b@example.com\nnot-an-email; a@example.com")
    ).toEqual(["a@example.com", "b@example.com"]);
    expect(parseEmailList(undefined)).toEqual([]);
  });

  it("builds audience filters", () => {
    expect(buildAudienceFilter("all")).toEqual({
      marketingOptOut: { $ne: true },
    });

    expect(buildAudienceFilter("free")).toMatchObject({ plan: null });

    expect(buildAudienceFilter("subscribers")).toMatchObject({
      plan: { $in: ["analyze", "broker"] },
      planStatus: { $in: ["active", "trialing"] },
    });

    expect(buildAudienceFilter("specific", "a@x.com, b@y.com")).toMatchObject({
      email: { $in: ["a@x.com", "b@y.com"] },
    });
  });

  it("caps a single send", () => {
    expect(MAX_RECIPIENTS).toBe(500);
  });
});
