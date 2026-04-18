/* PDF receipt document — rendered by @react-pdf/renderer.
   Imported lazily from receiptGenerator.ts so its ~180kb dependency
   only enters the bundle when the user actually clicks a receipt. */
import { Document, Page, Text, View, StyleSheet, Svg, Path, Rect } from '@react-pdf/renderer';
import type { BillingEntry, BillingEntryType } from '../data';

const BRAND = {
  orange500:  '#ef6820',
  orange600:  '#b93815',
  gray900:    '#181d27',
  gray700:    '#414651',
  gray500:    '#717680',
  gray300:    '#d5d7da',
  gray100:    '#f5f5f5',
  gray50:     '#fafafa',
  success600: '#079455',
  success50:  '#ecfdf3',
  warning700: '#b54708',
  warning50:  '#fffaeb',
  error700:   '#b42318',
  error50:    '#fef3f2',
  white:      '#ffffff',
};

const styles = StyleSheet.create({
  page: {
    padding: 0,
    fontFamily: 'Helvetica',
    color: BRAND.gray900,
    backgroundColor: BRAND.white,
  },

  /* Top accent bar */
  accentBar: {
    height: 6,
    backgroundColor: BRAND.orange500,
  },

  /* Header */
  header: {
    paddingHorizontal: 48,
    paddingTop: 36,
    paddingBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: BRAND.gray300,
    borderBottomStyle: 'solid',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: BRAND.orange500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkInner: {
    width: 16,
    height: 16,
  },
  brandText: {
    flexDirection: 'column',
  },
  brandName: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray900,
    letterSpacing: -0.3,
  },
  brandTagline: {
    fontSize: 9,
    color: BRAND.gray500,
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  receiptLabel: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray500,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  receiptId: {
    fontSize: 11,
    color: BRAND.gray700,
    fontFamily: 'Courier',
  },

  /* Body wrapper */
  body: {
    paddingHorizontal: 48,
    paddingTop: 32,
    paddingBottom: 48,
    flexDirection: 'column',
    gap: 24,
  },

  /* Meta row (date + status) */
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaBlock: {
    flexDirection: 'column',
    gap: 2,
  },
  metaLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray500,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: 12,
    color: BRAND.gray900,
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },

  /* Amount hero */
  amountHero: {
    marginTop: 8,
    backgroundColor: BRAND.gray50,
    borderWidth: 1,
    borderColor: BRAND.gray300,
    borderRadius: 10,
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray500,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 38,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray900,
    letterSpacing: -0.5,
  },
  amountSubtitle: {
    fontSize: 11,
    color: BRAND.gray500,
    marginTop: 8,
  },

  /* Breakdown table */
  breakdown: {
    borderWidth: 1,
    borderColor: BRAND.gray300,
    borderRadius: 8,
    overflow: 'hidden',
  },
  breakdownHeader: {
    backgroundColor: BRAND.gray50,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: BRAND.gray300,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakdownHeaderLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray500,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  breakdownRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: BRAND.gray300,
    borderBottomStyle: 'solid',
  },
  breakdownRowLast: {
    borderBottomWidth: 0,
  },
  breakdownItem: {
    flex: 1,
    flexDirection: 'column',
    gap: 2,
  },
  breakdownTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray900,
  },
  breakdownSubtitle: {
    fontSize: 9,
    color: BRAND.gray500,
  },
  breakdownValue: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray900,
  },
  totalRow: {
    backgroundColor: BRAND.gray50,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: BRAND.gray300,
  },
  totalLabel: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray700,
  },
  totalValue: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray900,
  },

  /* Footer */
  footer: {
    marginTop: 32,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: BRAND.gray300,
    borderTopStyle: 'solid',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerBlock: {
    flexDirection: 'column',
    gap: 2,
  },
  footerLabel: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: BRAND.gray500,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  footerValue: {
    fontSize: 10,
    color: BRAND.gray700,
  },
  footerNote: {
    marginTop: 20,
    fontSize: 8,
    color: BRAND.gray500,
    textAlign: 'center',
  },
});

const TYPE_LABEL: Record<BillingEntryType, string> = {
  subscription:   'Mensalidade recorrente',
  overage:        'Consumo excedente',
  'cap-purchase': 'Pacote CAP adicional',
};

const STATUS_LABEL = {
  paid:    'Pago',
  pending: 'Em aberto',
  failed:  'Falhou',
};

function statusPillStyles(status: BillingEntry['status']) {
  if (status === 'paid') return { backgroundColor: BRAND.success50, color: BRAND.success600 };
  if (status === 'pending') return { backgroundColor: BRAND.warning50, color: BRAND.warning700 };
  return { backgroundColor: BRAND.error50, color: BRAND.error700 };
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/* Build the breakdown rows based on entry type. Keeps the PDF layout
   predictable while still giving each type a tailored description. */
function getBreakdownLines(entry: BillingEntry): { title: string; subtitle: string }[] {
  switch (entry.type) {
    case 'subscription':
      return [
        { title: entry.description, subtitle: 'Assinatura mensal · Smart Connector API' },
        { title: 'Acesso a todos os endpoints do plano', subtitle: 'Inclui limite mensal de chamadas e suporte' },
      ];
    case 'overage':
      return [
        { title: entry.description, subtitle: 'Consumo acima do limite mensal incluído' },
        { title: 'Cobrança proporcional ao uso extra', subtitle: 'Aplicada automaticamente no fechamento do ciclo' },
      ];
    case 'cap-purchase':
      return [
        { title: entry.description, subtitle: 'Chamadas adicionais para o plano atual' },
        { title: 'Acesso imediato', subtitle: 'Liberação no momento da contratação · sem renovação automática' },
      ];
  }
}

/* Smartleader brand mark — inline squirrel-like silhouette using react-pdf's
   <Svg> component so we avoid shipping a raster asset. */
function BrandMark() {
  return (
    <View style={styles.brandMark}>
      <Svg style={styles.brandMarkInner} viewBox="0 0 16 16">
        {/* Simplified rounded S mark — white on orange */}
        <Rect x="0" y="0" width="16" height="16" rx="3" fill={BRAND.orange500} />
        <Path
          d="M 5 4.5 Q 5 3 7 3 L 10 3 Q 11.5 3 11.5 4.5 L 11.5 5 L 9.8 5 L 9.8 4.8 Q 9.8 4.3 9.3 4.3 L 7.2 4.3 Q 6.7 4.3 6.7 4.8 Q 6.7 5.2 7 5.4 L 10.3 7 Q 11.5 7.6 11.5 9.3 L 11.5 11 Q 11.5 12.8 9.8 12.8 L 6.5 12.8 Q 4.8 12.8 4.8 11 L 4.8 10.4 L 6.5 10.4 L 6.5 10.8 Q 6.5 11.4 7.1 11.4 L 9.3 11.4 Q 9.9 11.4 9.9 10.8 L 9.9 9.8 Q 9.9 9.2 9.4 8.9 L 6.1 7.3 Q 5 6.7 5 5.3 Z"
          fill={BRAND.white}
        />
      </Svg>
    </View>
  );
}

interface ReceiptProps {
  entry: BillingEntry;
}

export function Receipt({ entry }: ReceiptProps) {
  const pillStyles = statusPillStyles(entry.status);
  const breakdown = getBreakdownLines(entry);

  return (
    <Document
      title={`Recibo ${entry.id}`}
      author="Smartleader"
      subject={entry.description}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.accentBar} />

        {/* Header: brand + receipt number */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <BrandMark />
            <View style={styles.brandText}>
              <Text style={styles.brandName}>smartleader</Text>
              <Text style={styles.brandTagline}>Smart Connector API</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.receiptLabel}>RECIBO</Text>
            <Text style={styles.receiptId}>{entry.id}</Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* Meta: date + status */}
          <View style={styles.metaRow}>
            <View style={styles.metaBlock}>
              <Text style={styles.metaLabel}>Emitido em</Text>
              <Text style={styles.metaValue}>{formatDateTime(entry.date)}</Text>
            </View>
            <View style={[styles.statusPill, pillStyles]}>
              <Text style={{ color: pillStyles.color, fontFamily: 'Helvetica-Bold', fontSize: 10 }}>
                {STATUS_LABEL[entry.status]}
              </Text>
            </View>
          </View>

          {/* Amount hero */}
          <View style={styles.amountHero}>
            <Text style={styles.amountLabel}>VALOR TOTAL</Text>
            <Text style={styles.amountValue}>{formatBRL(entry.amount)}</Text>
            <Text style={styles.amountSubtitle}>{TYPE_LABEL[entry.type]}</Text>
          </View>

          {/* Breakdown */}
          <View style={styles.breakdown}>
            <View style={styles.breakdownHeader}>
              <Text style={styles.breakdownHeaderLabel}>DESCRIÇÃO</Text>
              <Text style={styles.breakdownHeaderLabel}>VALOR</Text>
            </View>
            {breakdown.map((line, i) => (
              <View
                key={i}
                style={[
                  styles.breakdownRow,
                  i === breakdown.length - 1 ? styles.breakdownRowLast : {},
                ]}
              >
                <View style={styles.breakdownItem}>
                  <Text style={styles.breakdownTitle}>{line.title}</Text>
                  <Text style={styles.breakdownSubtitle}>{line.subtitle}</Text>
                </View>
                {i === 0 && (
                  <Text style={styles.breakdownValue}>{formatBRL(entry.amount)}</Text>
                )}
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatBRL(entry.amount)}</Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.footerBlock}>
              <Text style={styles.footerLabel}>Solicitado por</Text>
              <Text style={styles.footerValue}>{entry.addedBy}</Text>
            </View>
            <View style={[styles.footerBlock, { alignItems: 'flex-end' }]}>
              <Text style={styles.footerLabel}>Produto</Text>
              <Text style={styles.footerValue}>Smart Connector API</Text>
            </View>
          </View>

          <Text style={styles.footerNote}>
            Este recibo é emitido automaticamente pela plataforma Smartleader.
            Em caso de dúvida sobre este lançamento, entre em contato com nosso suporte.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
