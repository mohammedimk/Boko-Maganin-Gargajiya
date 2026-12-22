import { describe, expect, it } from "vitest";
import { checkImageBytes, parsePrice, settingsSchema, validateProduct } from "@/lib/validation";
import { slugify, formatNaira } from "@/lib/text";

const valid = { nameHa: "Samfurin Gwaji", availability: "enquire" };

describe("product validation", () => {
  it("accepts a minimal product", () => {
    const r = validateProduct(valid);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.data.nameEn).toBeNull(); expect(r.data.priceNaira).toBeNull(); expect(r.data.published).toBe(false); }
  });
  it("requires a Hausa name", () => {
    const r = validateProduct({ ...valid, nameHa: "   " });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.nameHa).toBeTruthy();
  });
  it("rejects an invalid availability", () => expect(validateProduct({ ...valid, availability: "sold" }).ok).toBe(false));
  it("parses alternate names from commas and lines", () => {
    const r = validateProduct({ ...valid, alternateNames: "a, b\nc;  d ,," });
    expect(r.ok && r.data.alternateNames).toEqual(["a", "b", "c", "d"]);
  });
  it("normalises price", () => {
    expect(parsePrice("1,500")).toBe(1500);
    expect(parsePrice("₦ 2500.50")).toBe(2500.5);
    expect(parsePrice("")).toBeNull();
    expect(parsePrice("-5")).toBe("invalid");
    expect(parsePrice("12abc")).toBe("invalid");
    expect(validateProduct({ ...valid, priceNaira: "abc" }).ok).toBe(false);
  });
  it("validates a WhatsApp override", () => {
    expect(validateProduct({ ...valid, whatsappNumber: "0801234" }).ok).toBe(false);
    const r = validateProduct({ ...valid, whatsappNumber: "+234 801 234 5678" });
    expect(r.ok && r.data.whatsappNumber).toBe("2348012345678");
  });
  it("only accepts safe image references", () => {
    expect(validateProduct({ ...valid, image: "products/abc-123.webp" }).ok).toBe(true);
    expect(validateProduct({ ...valid, image: "/demo/placeholder-product.svg" }).ok).toBe(true);
    expect(validateProduct({ ...valid, image: "https://evil.example/x.png" }).ok).toBe(false);
    expect(validateProduct({ ...valid, image: "products/../../etc/passwd" }).ok).toBe(false);
  });
  it("strips control characters and trims", () => {
    const r = validateProduct({ ...valid, nameHa: "  Sunan\u0007  Gwaji " });
    expect(r.ok && r.data.nameHa).toBe("Sunan Gwaji");
  });
  it("generates URL-safe slugs from Hausa names", () => {
    expect(slugify("Ƙwaya Ɗanye Ɓaure!")).toBe("kwaya-danye-baure");
    expect(slugify("  Ta'ba  Mai ")).toBe("taba-mai");
  });
  it("normalises an explicit slug", () => {
    const r = validateProduct({ ...valid, slug: "Mai Gwaji 2" });
    expect(r.ok && r.data.slug).toBe("mai-gwaji-2");
  });
});

describe("settings validation", () => {
  const base = { siteName: "Site", defaultLanguage: "ha" };
  it("accepts no number", () => expect(settingsSchema.safeParse({ ...base, whatsappNumber: "" }).success).toBe(true));
  it("rejects a bad number", () => expect(settingsSchema.safeParse({ ...base, whatsappNumber: "08012345678" }).success).toBe(false));
  it("rejects a bad language and email", () => {
    expect(settingsSchema.safeParse({ ...base, defaultLanguage: "fr" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...base, contactEmail: "nope" }).success).toBe(false);
  });
});

describe("image upload checks", () => {
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0]);
  const webp = new Uint8Array([...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP"), 0]);
  it("accepts real JPEG, PNG and WebP", () => {
    expect(checkImageBytes(jpg, "image/jpeg", 1000).ext).toBe("jpg");
    expect(checkImageBytes(png, "image/png", 1000).ext).toBe("png");
    expect(checkImageBytes(webp, "image/webp", 1000).ext).toBe("webp");
  });
  it("rejects wrong declared types, oversize and empty files", () => {
    expect(checkImageBytes(jpg, "image/gif", 1000).ok).toBe(false);
    expect(checkImageBytes(jpg, "image/jpeg", 50 * 1024 * 1024).ok).toBe(false);
    expect(checkImageBytes(jpg, "image/jpeg", 0).ok).toBe(false);
  });
  it("rejects a disguised file (script renamed to .jpg)", () => {
    const fake = new Uint8Array(Buffer.from("<script>alert(1)</script>"));
    expect(checkImageBytes(fake, "image/jpeg", fake.length).ok).toBe(false);
  });
});

describe("formatting", () => {
  it("formats naira", () => expect(formatNaira(1500)).toMatch(/1,500/));
  it("returns null for missing price", () => expect(formatNaira(null)).toBeNull());
});
