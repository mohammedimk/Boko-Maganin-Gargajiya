import { describe, expect, it } from "vitest";
import { buildMessage, buildWhatsAppUrl, fillTemplate, isValidPhone, normalizePhone, DEFAULT_TEMPLATES } from "@/lib/whatsapp";
import { productWhatsAppUrl, reportWhatsAppUrl, type WaConfig } from "@/lib/links";
import { products } from "./fixtures";

const cfg: WaConfig = { phone: "2348012345678", templateHa: "", templateEn: "", siteUrl: "https://example.com" };

describe("phone numbers", () => {
  it("accepts international digits", () => expect(normalizePhone("2348012345678")).toBe("2348012345678"));
  it("strips +, spaces and dashes", () => expect(normalizePhone("+234 801-234 5678")).toBe("2348012345678"));
  it("rejects local numbers with a leading 0", () => expect(isValidPhone("08012345678")).toBe(false));
  it("rejects empty, short, long and non-numeric", () => {
    for (const v of ["", null, undefined, "123", "1234567890123456", "abc"]) expect(isValidPhone(v as string)).toBe(false);
  });
});

describe("URL construction", () => {
  it("builds a wa.me link with an encoded message", () => {
    const u = buildWhatsAppUrl("2348012345678", "Hello & welcome? 100%\nline2")!;
    expect(u.startsWith("https://wa.me/2348012345678?text=")).toBe(true);
    expect(u).toContain("Hello%20%26%20welcome%3F%20100%25%0Aline2");
    expect(new URL(u).searchParams.get("text")).toBe("Hello & welcome? 100%\nline2");
  });
  it("encodes Hausa hooked letters safely", () => {
    const u = buildWhatsAppUrl("2348012345678", "Ɗanyen ƙwaya")!;
    expect(new URL(u).searchParams.get("text")).toBe("Ɗanyen ƙwaya");
    expect(u).not.toMatch(/[Ɗƙ ]/);
  });
  it("returns null instead of a broken link when the number is invalid", () => {
    expect(buildWhatsAppUrl("", "hi")).toBeNull();
    expect(buildWhatsAppUrl("0801", "hi")).toBeNull();
  });
});

describe("messages", () => {
  it("fills the default English template with name, ref and url", () => {
    const m = buildMessage({ lang: "en", vars: { product: "Samfurin Gwaji", ref: "demo-sample-1", url: "https://example.com/products/demo-sample-1" } });
    expect(m).toContain("Samfurin Gwaji");
    expect(m).toContain("Reference: demo-sample-1");
    expect(m).toContain("https://example.com/products/demo-sample-1");
    expect(m).toContain("confirm its current price, availability");
  });
  it("has a Hausa default", () => expect(DEFAULT_TEMPLATES.ha).toContain("{product}"));
  it("omits blank lines when there is no url", () => expect(fillTemplate("A {product}\n{url}\nB", { product: "X", ref: "r" })).toBe("A X\nB"));
  it("uses a custom template when provided", () => expect(buildMessage({ lang: "en", template: "Hi {product} / {ref}", vars: { product: "P", ref: "R" } })).toBe("Hi P / R"));
  it("never asks for health details", () => {
    for (const t of Object.values(DEFAULT_TEMPLATES)) expect(t.toLowerCase()).not.toMatch(/symptom|illness|disease|diagnos|dose/);
  });
  it("strips newlines/control characters from the product name", () => expect(fillTemplate("{product}", { product: "A\nB\u0007C", ref: "r" })).not.toMatch(/\n|\u0007/));
});

describe("product links", () => {
  it("uses the global number", () => expect(productWhatsAppUrl(products[0], "en", cfg)).toContain("https://wa.me/2348012345678?text="));
  it("prefers a valid per-product override", () => expect(productWhatsAppUrl({ ...products[0], whatsappNumber: "2349011111111" }, "ha", cfg)).toContain("wa.me/2349011111111"));
  it("returns null with no valid number", () => expect(productWhatsAppUrl(products[0], "en", { ...cfg, phone: "" })).toBeNull());
  it("builds a report link", () => expect(reportWhatsAppUrl(products[0], "en", cfg)).toContain("report"));
});
