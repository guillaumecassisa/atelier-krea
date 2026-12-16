import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { buildEngraveSvg } from "../live/svg";
import { cleanEngraveText, decodeToken, encodeToken, guestSchema } from "../live/token";
import { writeFileSync } from "node:fs";

const ev = { v: 1 as const, n: "Mariage Léa & Hugo", d: "2027-06-12", p: "porte-cles-bois", m: "montagne", f: "capitales", l2: "12.06.2027" };

describe("gravure en direct", () => {
  it("signe et vérifie un jeton, refuse une modification", () => {
    const g = { e: { p: ev.p, m: ev.m, f: ev.f, l2: ev.l2 }, id: "a1" };
    const tok = encodeToken({ ...g, t: "Camille" });
    expect(tok.length).toBeLessThan(170);
    expect(decodeToken(tok, guestSchema)?.t).toBe("Camille");
    const [body, sig] = tok.split(".");
    const forged = Buffer.from(JSON.stringify({ ...g, t: "Pirate" })).toString("base64url");
    expect(decodeToken(`${forged}.${sig}`, guestSchema)).toBeNull();
    expect(decodeToken(`${body}.xxxx`, guestSchema)).toBeNull();
  });
  it("nettoie le texte gravé", () => {
    expect(cleanEngraveText("  Zoé <script>  ", 24)).toBe("Zoé script");
  });
  it("produit un SVG vectorisé aux dimensions réelles", async () => {
    for (const f of ["capitales", "calligraphie", "moderne"]) {
      const svg = await buildEngraveSvg({ text: "Camille", line2: "12.06.2027", font: f, motif: "montagne", mm: { w: 26, h: 36 } });
      expect(svg).toContain('width="26mm"');
      expect(svg).not.toContain("<text");
      expect((svg.match(/<path d="M/g) ?? []).length).toBeGreaterThanOrEqual(3);
      writeFileSync(`/tmp/gravure-${f}.svg`, svg);
    }
  });
});
