import { useState } from 'react';
import { FileDown, FileText, Plus, Receipt } from 'lucide-react';
import { Badge, Button, EmptyState, Modal, Table } from '@smartleader/ui';
import type { BillingEntry, BillingStatus, SiaCreditPlan, SiaUsageData } from '../data';
import { formatBRL } from '../format';
import { planMonthlyTotal, seatsCharged } from '../sia/plans';
import styles from './siaBillingPanel.module.css';

interface SiaBillingPanelProps {
  plan: SiaCreditPlan;
  usage: SiaUsageData;
  /** Lançamentos de cobrança (mensalidades e recargas) · agregados por mês aqui. */
  statement: BillingEntry[];
  onBuyPacks: () => void;
  onUpgrade: () => void;
}

interface MonthRow {
  key: string;
  label: string;
  subscription: number;
  packs: number;
  total: number;
  status: BillingStatus;
  entries: BillingEntry[];
}

const STATUS: Record<BillingStatus, { label: string; color: 'success' | 'warning' | 'error' }> = {
  paid: { label: 'Pago', color: 'success' },
  pending: { label: 'Em aberto', color: 'warning' },
  failed: { label: 'Falhou', color: 'error' },
};

function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number);
  const label = new Date(y, m - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/* Agrupa os lançamentos por mês (mais recente primeiro). */
function toMonths(statement: BillingEntry[]): MonthRow[] {
  const map = new Map<string, BillingEntry[]>();
  statement.forEach((e) => {
    const key = e.date.slice(0, 7);
    map.set(key, [...(map.get(key) ?? []), e]);
  });
  return [...map.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, entries]) => {
      const subscription = entries.filter((e) => e.type === 'subscription').reduce((s, e) => s + e.amount, 0);
      const packs = entries.filter((e) => e.type !== 'subscription').reduce((s, e) => s + e.amount, 0);
      const status: BillingStatus = entries.some((e) => e.status === 'failed')
        ? 'failed'
        : entries.some((e) => e.status === 'pending') ? 'pending' : 'paid';
      return { key, label: monthLabel(key), subscription, packs, total: subscription + packs, status, entries };
    });
}

/* Extrato financeiro da SIA · valores por mês (mensalidade + recargas) e recibo. */
export default function SiaBillingPanel({ plan, usage, statement, onBuyPacks, onUpgrade }: SiaBillingPanelProps) {
  const [selected, setSelected] = useState<MonthRow | null>(null);
  const months = toMonths(statement);
  const open = months.filter((m) => m.status !== 'paid').reduce((s, m) => s + m.total, 0);
  const paid12 = months.slice(0, 12).filter((m) => m.status === 'paid').reduce((s, m) => s + m.total, 0);

  const charged = seatsCharged(plan, usage.seatsEnabled);
  const lastSubscription = statement.find((e) => e.type === 'subscription')?.amount ?? 0;
  const nextInvoice = plan.pricePerSeat === null ? lastSubscription : planMonthlyTotal(plan, usage.seatsEnabled);

  if (plan.pricePerSeat === 0) {
    return (
      <div className={styles.panel}>
        <EmptyState
          icon={<Receipt size={24} strokeWidth={1.75} />}
          title={`O ${plan.name} é grátis`}
          subtitle="Não há cobrança no seu plano atual. Quando você contratar um plano pago, as mensalidades e as recargas aparecem aqui, mês a mês, com recibo."
          action={{ label: 'Ver planos pagos', onClick: onUpgrade }}
        />
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Próxima fatura</span>
          <strong className={styles.kpiValue}>{formatBRL(nextInvoice)}</strong>
          <span className={styles.kpiSub}>
            {plan.pricePerSeat === null
              ? `mensalidade ${plan.name} em ${formatDate(usage.renewsAt)}`
              : `${charged} usuários × ${formatBRL(plan.pricePerSeat)} em ${formatDate(usage.renewsAt)}`}
          </span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Em aberto</span>
          <strong className={styles.kpiValue}>{formatBRL(open)}</strong>
          <span className={styles.kpiSub}>{months.filter((m) => m.status !== 'paid').length} {months.filter((m) => m.status !== 'paid').length === 1 ? 'mês' : 'meses'} em aberto</span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Pago nos últimos 12 meses</span>
          <strong className={styles.kpiValue}>{formatBRL(paid12)}</strong>
          <span className={styles.kpiSub}>mensalidades e recargas</span>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div>
          <h3 className={styles.title}>Extrato mensal</h3>
          <p className={styles.subtitle}>Mensalidade do plano e recargas de créditos de cada mês.</p>
        </div>
        {plan.caps.canBuyPacks && (
          <Button variant="primary" iconLeading={<Plus size={16} strokeWidth={2.25} />} onClick={onBuyPacks}>
            Comprar recarga
          </Button>
        )}
      </div>

      <Table<MonthRow>
        rowKey="key"
        data={months}
        columns={[
          { key: 'label', header: 'Mês', render: (m) => <strong className={styles.month}>{m.label}</strong> },
          { key: 'subscription', header: 'Mensalidade', align: 'right', render: (m) => formatBRL(m.subscription) },
          { key: 'packs', header: 'Recargas', align: 'right', render: (m) => (m.packs > 0 ? formatBRL(m.packs) : <span className={styles.muted}>R$ 0,00</span>) },
          { key: 'total', header: 'Total', align: 'right', render: (m) => <strong className={styles.total}>{formatBRL(m.total)}</strong> },
          { key: 'status', header: 'Status', render: (m) => <Badge size="sm" color={STATUS[m.status].color}>{STATUS[m.status].label}</Badge> },
          {
            key: 'receipt',
            header: '',
            align: 'right',
            render: (m) => (
              <Button size="sm" variant="tertiary" iconLeading={<FileText size={14} />} onClick={() => setSelected(m)}>
                Ver recibo
              </Button>
            ),
          },
        ]}
      />

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        size="sm"
        title={selected ? `Recibo · ${selected.label}` : ''}
        subtitle={selected ? `SIA · Status: ${STATUS[selected.status].label}` : undefined}
        actions={
          <Button variant="secondary" size="sm" iconLeading={<FileDown size={14} />}>
            Baixar PDF
          </Button>
        }
      >
        {selected && (
          <div className={styles.receipt}>
            <ul className={styles.receiptRows}>
              {selected.entries.map((e) => (
                <li key={e.id} className={styles.receiptRow}>
                  <span className={styles.receiptLabel}>
                    {e.description}
                    <span className={styles.receiptDate}>{formatDate(e.date)}</span>
                  </span>
                  <span className={styles.receiptValue}>{formatBRL(e.amount)}</span>
                </li>
              ))}
            </ul>
            <div className={styles.receiptTotal}>
              <span>Total do mês</span>
              <strong>{formatBRL(selected.total)}</strong>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
