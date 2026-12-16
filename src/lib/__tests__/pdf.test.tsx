import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { renderQuotePdf } from "../server/quote-pdf";

describe("devis PDF", () => {
  it("génère un PDF valide", async () => {
    const buf = await renderQuotePdf({
      number: "KREA-2026-0001", createdAt: "16/12/2026", validUntil: "15/01/2027", eventDate: "12/06/2027",
      company: { name: "L'Atelier Kréa", lines: ["Adresse à renseigner"] }, client: { name: "Léa & Hugo" },
      lines: [{ label: "Gravure en direct, 3 h, 100 porte-clés", quantity: 1, unitHtCents: 70000, discountBp: 0, totalHtCents: 70000 }],
      totals: { subtotalHt: 70000, vat: 14000, vatRateBp: 2000, totalTtc: 84000, deposit: 25200, balance: 58800 },
      terms: "Conditions de démonstration.", demo: true,
    });
    expect(buf.subarray(0, 4).toString()).toBe("%PDF");
  });
});
