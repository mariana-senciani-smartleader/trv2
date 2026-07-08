import { useState } from 'react';
import { FileText, FileDown } from 'lucide-react';
import { Modal, Button } from '@smartleader/ui';
import type { InviteBillingEntry, InviteUsage, BillingStatus } from '../data';
import styles from './invitePricing.module.css';

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const int = (n: number) => n.toLocaleString('pt-BR');

const STATUS: Record<BillingStatus, { label: string; cls: string }> = {
  paid: { label: 'Pago', cls: styles.statusPaid },
  pending: { label: 'Em aberto', cls: styles.statusPending },
  failed: { label: 'Falhou', cls: styles.statusFailed },
};

export interface InviteBillingPanelProps {
  readonly statement: readonly InviteBillingEntry[];
  readonly usage: InviteUsage;
  readonly appName: string;
}

/** Aba Cobrança do Pesquisas · extrato mensal + recibo por mês (pay-as-you-go). */
export function InviteBillingPanel({ statement, usage, appName }: InviteBillingPanelProps) {
  const [selected, setSelected] = useState<InviteBillingEntry | null>(null);
  const open = statement
    .filter((e) => e.status !== 'paid')
    .reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className={styles.panel}>
      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Mês corrente (projetado)</span>
          <span className={styles.kpiValue}>{brl(usage.projectedAmount)}</span>
          <span className={styles.kpiHint}>
            {int(usage.invitesThisMonth)} convites · {usage.monthLabel}
          </span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Em aberto</span>
          <span className={styles.kpiValue}>{brl(open)}</span>
          <span className={styles.kpiHint}>recibos não pagos</span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Recibos emitidos</span>
          <span className={styles.kpiValue}>{statement.length}</span>
          <span className={styles.kpiHint}>histórico mensal</span>
        </div>
      </div>

      <div className={styles.tiersTableWrap}>
        <table className={styles.billingTable}>
          <thead>
            <tr>
              <th>Mês</th>
              <th>Convites</th>
              <th>Faixa</th>
              <th>Por convite</th>
              <th>Total</th>
              <th>Status</th>
              <th aria-label="Ações" />
            </tr>
          </thead>
          <tbody>
            {statement.map((e) => (
              <tr key={e.id}>
                <td>{e.monthLabel}</td>
                <td>{int(e.invites)}</td>
                <td>{e.tierName}</td>
                <td>{e.pricePerInvite != null ? brl(e.pricePerInvite) : '—'}</td>
                <td className={styles.tierPrice}>{brl(e.amount)}</td>
                <td>
                  <span className={`${styles.status} ${STATUS[e.status].cls}`}>
                    {STATUS[e.status].label}
                  </span>
                </td>
                <td className={styles.actionCell}>
                  <button type="button" className={styles.receiptBtn} onClick={() => setSelected(e)}>
                    <FileText size={14} aria-hidden="true" /> Ver recibo
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        size="sm"
        eyebrow={selected ? `Recibo · ${appName}` : undefined}
        title={selected ? selected.monthLabel : ''}
        subtitle={selected ? `Status: ${STATUS[selected.status].label}` : undefined}
        actions={
          <Button variant="secondary" size="sm" iconLeading={<FileDown size={14} />}>
            Baixar PDF
          </Button>
        }
      >
        {selected && (
          <div className={styles.receipt}>
            <div className={styles.receiptRows}>
              <div className={styles.receiptRow}>
                <span className={styles.receiptRowLabel}>Convites enviados</span>
                <span className={styles.receiptRowValue}>{int(selected.invites)}</span>
              </div>
              <div className={styles.receiptRow}>
                <span className={styles.receiptRowLabel}>Faixa aplicada</span>
                <span className={styles.receiptRowValue}>{selected.tierName}</span>
              </div>
              <div className={styles.receiptRow}>
                <span className={styles.receiptRowLabel}>Valor por convite</span>
                <span className={styles.receiptRowValue}>
                  {selected.pricePerInvite != null ? brl(selected.pricePerInvite) : 'valor fixo'}
                </span>
              </div>
              <div className={styles.receiptRow}>
                <span className={styles.receiptRowLabel}>Recibo emitido em</span>
                <span className={styles.receiptRowValue}>
                  {new Date(selected.issuedAt).toLocaleDateString('pt-BR')}
                </span>
              </div>
            </div>
            <div className={styles.receiptTotal}>
              <span>Total do mês</span>
              <span className={styles.receiptTotalValue}>{brl(selected.amount)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
