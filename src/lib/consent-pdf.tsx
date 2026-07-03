import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";
import {
  TERMS_HEADING,
  TERMS_SUBHEADING,
  TERMS_INTRO,
  TERMS_CLAUSES,
  TERMS_CLOSING,
} from "@/lib/form-schema";

export interface ConsentData {
  name: string;
  age: string;
  address: string;
  /** Signature image as a data URL, or null if not captured. */
  signature: string | null;
  /** Pre-formatted signing date. */
  date: string;
}

const styles = StyleSheet.create({
  page: {
    paddingVertical: 40,
    paddingHorizontal: 44,
    fontSize: 9,
    lineHeight: 1.45,
    color: "#1c1917",
    fontFamily: "Helvetica",
  },
  heading: { textAlign: "center", fontSize: 13, fontFamily: "Helvetica-Bold" },
  subheading: {
    textAlign: "center",
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    marginTop: 3,
    marginBottom: 12,
  },
  intro: { marginBottom: 10, textAlign: "justify" },
  clause: { flexDirection: "row", marginBottom: 6 },
  clauseNum: { width: 16 },
  clauseText: { flex: 1, textAlign: "justify" },
  bold: { fontFamily: "Helvetica-Bold" },
  closing: { marginTop: 6, marginBottom: 18, fontFamily: "Helvetica-Bold" },
  fieldRow: { flexDirection: "row", alignItems: "flex-end", marginBottom: 10 },
  fieldLabel: { width: 64, fontFamily: "Helvetica-Bold" },
  fieldValue: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#999999",
    paddingBottom: 2,
    minHeight: 12,
  },
  signature: { height: 48 },
});

/** A standalone, signed HealthBerry consent document for PDF download. */
export function ConsentDocument({ name, age, address, signature, date }: ConsentData) {
  const intro = TERMS_INTRO.replace(/_{3,}/, name || "________");
  return (
    <Document title={`HealthBerry Consent${name ? ` — ${name}` : ""}`}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.heading}>{TERMS_HEADING}</Text>
        <Text style={styles.subheading}>{TERMS_SUBHEADING}</Text>

        <Text style={styles.intro}>{intro}</Text>

        {TERMS_CLAUSES.map((clause, i) => (
          <View key={i} style={styles.clause}>
            <Text style={clause.bold ? [styles.clauseNum, styles.bold] : styles.clauseNum}>
              {i + 1}.
            </Text>
            <Text style={clause.bold ? [styles.clauseText, styles.bold] : styles.clauseText}>
              {clause.text}
            </Text>
          </View>
        ))}

        <Text style={styles.closing}>{TERMS_CLOSING}</Text>

        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Name</Text>
          <Text style={styles.fieldValue}>{name}</Text>
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Age</Text>
          <Text style={styles.fieldValue}>{age}</Text>
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Address</Text>
          <Text style={styles.fieldValue}>{address}</Text>
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Signature</Text>
          <View style={styles.fieldValue}>
            {signature ? <Image src={signature} style={styles.signature} /> : null}
          </View>
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Date</Text>
          <Text style={styles.fieldValue}>{date}</Text>
        </View>
      </Page>
    </Document>
  );
}
