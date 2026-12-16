import "server-only";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { formatEur, VAT_EXEMPT_MENTION } from "../pricing";

export type QuotePdfData = {
  number: string;
  createdAt: string;
  validUntil: string;
  eventDate?: string | null;
  company: { name: string; lines: string[] };
  client: { name: string; email?: string; venue?: string | null };
  lines: { label: string; quantity: number; unitHtCents: number; discountBp: number; totalHtCents: number }[];
  totals: { subtotalHt: number; vat: number; vatRateBp: number; totalTtc: number; deposit: number; balance: number };
  terms: string;
  demo?: boolean;
};

const C = { bk: "#080808", an: "#252525", gr: "#414141", ne: "#E5F0FF", mu: "#6b7079" };
const s = StyleSheet.create({
  page: { padding: 40, fontSize: 9.5, fontFamily: "Helvetica", color: C.bk },
  band: { backgroundColor: C.bk, color: "#fff", margin: -40, marginBottom: 24, padding: 32, flexDirection: "row", justifyContent: "space-between" },
  logo: { fontFamily: "Times-Roman", fontSize: 24, color: C.ne },
  slogan: { fontFamily: "Times-Italic", fontSize: 10, color: C.ne, marginTop: 4 },
  h: { fontFamily: "Times-Roman", fontSize: 16, marginBottom: 6 },
  muted: { color: C.mu },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#d5d7db", paddingVertical: 6 },
  th: { flexDirection: "row", backgroundColor: C.an, color: "#fff", paddingVertical: 6 },
  c1: { flex: 5, paddingHorizontal: 4 }, c2: { flex: 1, textAlign: "right", paddingHorizontal: 4 },
  tot: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  big: { fontFamily: "Times-Bold", fontSize: 14 },
  demo: { color: "#b00020", marginBottom: 10 },
});

function QuoteDoc({ d }: { d: QuotePdfData }) {
  return (
    <Document title={`Devis ${d.number}`} author={d.company.name}>
      <Page size="A4" style={s.page}>
        <View style={s.band}>
          <View><Text style={s.logo}>L&apos;Atelier Kréa</Text><Text style={s.slogan}>Vos moments. Nos créations.</Text></View>
          <View style={{ alignItems: "flex-end" }}>
            {d.company.lines.map((l) => <Text key={l}>{l}</Text>)}
          </View>
        </View>
        {d.demo && <Text style={s.demo}>Document de démonstration, sans valeur commerciale</Text>}
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 18 }}>
          <View>
            <Text style={s.h}>Devis {d.number}</Text>
            <Text style={s.muted}>Établi le {d.createdAt}, valable jusqu&apos;au {d.validUntil}</Text>
            {d.eventDate && <Text style={s.muted}>Date de l&apos;événement : {d.eventDate}</Text>}
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text>{d.client.name}</Text>
            {d.client.email && <Text style={s.muted}>{d.client.email}</Text>}
            {d.client.venue && <Text style={s.muted}>{d.client.venue}</Text>}
          </View>
        </View>
        <View style={s.th}><Text style={s.c1}>Désignation</Text><Text style={s.c2}>Qté</Text><Text style={s.c2}>{d.totals.vatRateBp ? "P.U. HT" : "P.U."}</Text><Text style={s.c2}>Remise</Text><Text style={s.c2}>{d.totals.vatRateBp ? "Total HT" : "Total"}</Text></View>
        {d.lines.map((l, i) => (
          <View style={s.row} key={i} wrap={false}>
            <Text style={s.c1}>{l.label}</Text><Text style={s.c2}>{l.quantity}</Text><Text style={s.c2}>{formatEur(l.unitHtCents)}</Text>
            <Text style={s.c2}>{l.discountBp ? `${l.discountBp / 100} %` : "—"}</Text><Text style={s.c2}>{formatEur(l.totalHtCents)}</Text>
          </View>
        ))}
        <View style={{ marginLeft: "auto", width: 220, marginTop: 14 }}>
          {d.totals.vatRateBp > 0 && <View style={s.tot}><Text>Total HT</Text><Text>{formatEur(d.totals.subtotalHt)}</Text></View>}
          {d.totals.vatRateBp > 0 && <View style={s.tot}><Text>TVA {d.totals.vatRateBp / 100} %</Text><Text>{formatEur(d.totals.vat)}</Text></View>}
          <View style={[s.tot, { borderTopWidth: 1, marginTop: 4, paddingTop: 6 }]}><Text style={s.big}>{d.totals.vatRateBp > 0 ? "Total TTC" : "Total"}</Text><Text style={s.big}>{formatEur(d.totals.totalTtc)}</Text></View>
          <View style={s.tot}><Text>Acompte demandé</Text><Text>{formatEur(d.totals.deposit)}</Text></View>
          <View style={s.tot}><Text>Solde restant</Text><Text>{formatEur(d.totals.balance)}</Text></View>
          {d.totals.vatRateBp === 0 && <Text style={[s.muted, { marginTop: 6 }]}>{VAT_EXEMPT_MENTION}</Text>}
        </View>
        <View style={{ marginTop: 24 }}>
          <Text style={[s.h, { fontSize: 12 }]}>Conditions commerciales</Text>
          <Text style={s.muted}>{d.terms}</Text>
        </View>
      </Page>
    </Document>
  );
}

export const renderQuotePdf = (d: QuotePdfData) => renderToBuffer(<QuoteDoc d={d} />);
