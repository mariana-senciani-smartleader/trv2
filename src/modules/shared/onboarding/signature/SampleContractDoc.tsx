/* ──────────────────────────────────────────────────────────────────────────
 * Assinatura digital · documento PDF de amostra (componente @react-pdf).
 *
 * Mora em arquivo próprio (só exporta o componente) · o gerador que produz a
 * blob URL vive em sampleContract.tsx. Mesmo idioma de Receipt.tsx +
 * receiptGenerator.tsx, e mantém o fast-refresh feliz.
 * ────────────────────────────────────────────────────────────────────────── */
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import type { SignatureItemConfig } from './config';

const styles = StyleSheet.create({
  page: {
    paddingTop: 56,
    paddingBottom: 56,
    paddingHorizontal: 56,
    fontSize: 10.5,
    lineHeight: 1.6,
    color: '#1f2430',
    fontFamily: 'Helvetica',
  },
  watermark: {
    fontSize: 8,
    color: '#9aa1ad',
    letterSpacing: 1.5,
    marginBottom: 18,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 17,
    fontFamily: 'Helvetica-Bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: '#6b7280',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#111827',
    marginTop: 18,
    marginBottom: 6,
  },
  paragraph: {
    marginBottom: 10,
    textAlign: 'justify',
  },
  docItem: {
    marginBottom: 4,
  },
  clauseBox: {
    marginTop: 14,
    padding: 12,
    backgroundColor: '#f5f3ff',
    borderLeftWidth: 3,
    borderLeftColor: '#a855f7',
  },
  clauseLabel: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#7c3aed',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  signatureRow: {
    marginTop: 44,
    borderTopWidth: 1,
    borderTopColor: '#1f2430',
    width: 240,
    paddingTop: 6,
  },
  signatureCaption: {
    fontSize: 9,
    color: '#6b7280',
  },
});

export interface SampleContractDocProps {
  documents: SignatureItemConfig['documents'];
  legalClause: string;
}

export function SampleContractDoc({ documents, legalClause }: SampleContractDocProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.watermark}>Documento de amostra · pré-visualização</Text>
        <Text style={styles.title}>Contrato de Admissão Digital</Text>
        <Text style={styles.subtitle}>
          Esta é uma amostra do conjunto documental que será assinado. O
          conteúdo final é gerado pela empresa no envio real.
        </Text>

        <Text style={styles.paragraph}>
          Por este instrumento, a EMPRESA e o(a) COLABORADOR(A) ajustam as
          condições da relação de trabalho descritas nos documentos abaixo,
          que integram este envelope de assinatura e devem ser lidos na
          íntegra antes do aceite.
        </Text>

        <Text style={styles.sectionTitle}>Documentos deste envelope</Text>
        {documents.length === 0 ? (
          <Text style={styles.docItem}>· Contrato de trabalho</Text>
        ) : (
          documents.map((doc, i) => (
            <Text key={doc.id} style={styles.docItem}>
              {`${i + 1}. ${doc.label}${doc.required ? ' (obrigatório)' : ''}`}
            </Text>
          ))
        )}

        <Text style={styles.sectionTitle}>Disposições gerais</Text>
        <Text style={styles.paragraph}>
          O(a) COLABORADOR(A) declara que recebeu, leu e compreendeu o teor
          dos documentos, comprometendo-se a observar as políticas internas, o
          código de conduta e as normas de segurança da informação da EMPRESA.
        </Text>
        <Text style={styles.paragraph}>
          As partes reconhecem a validade da assinatura eletrônica aposta neste
          ato, nos termos da legislação vigente, dispensada a assinatura física
          para os fins aqui previstos.
        </Text>

        <View style={styles.clauseBox}>
          <Text style={styles.clauseLabel}>Cláusula de aceite</Text>
          <Text>{legalClause}</Text>
        </View>

        <View style={styles.signatureRow}>
          <Text style={styles.signatureCaption}>Assinatura do(a) colaborador(a)</Text>
        </View>
      </Page>
    </Document>
  );
}
