import { useState } from 'react';
import { Plus, Search, TrendingUp, Zap, RefreshCw } from 'lucide-react';
import type { ComponentProps } from 'react';
import type { BillingData, BillingEntry, BillingEntryType } from '../data';
import CapContractModal from './CapContractModal';
import BillingEntryDetailModal from './BillingEntryDetailModal';
import styles from './billingPanel.module.css';

type PackageModalCopy = Pick<ComponentProps<typeof CapContractModal>, 'title' | 'subtitle' | 'unitLabel' | 'confirmLabel' | 'terms' | 'renderSuccess'>;

interface BillingPanelProps {
  billing: BillingData;
  onCapContracted: (packageId: string) => void;
  /** Rótulo do tipo `cap-purchase` e do botão · defaults = CAP do Connector. */
  packageTypeLabel?: string;
  packageCtaLabel?: string;
  /** Oculta o botão de pacote (ex: plano sem excedente). */
  hidePackageCta?: boolean;
  packageModalCopy?: PackageModalCopy;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const TYPE_LABEL: Record<BillingEntryType, string> = {
  subscription:   'Mensalidade',
  overage:        'Excedente',
  'cap-purchase': 'Pacote CAP',
};

const TYPE_CLASS: Record<BillingEntryType, string> = {
  subscription:   styles.typeSubscription,
  overage:        styles.typeOverage,
  'cap-purchase': styles.typeCap,
};

function TypeIcon({ type }: { type: BillingEntryType }) {
  if (type === 'subscription') return <RefreshCw size={13} strokeWidth={2.25} />;
  if (type === 'overage') return <TrendingUp size={13} strokeWidth={2.25} />;
  return <Zap size={13} strokeWidth={2.25} />;
}

const STATUS_LABEL = {
  paid: 'Pago',
  pending: 'Em aberto',
  failed: 'Falhou',
};

export default function BillingPanel({
  billing,
  onCapContracted,
  packageTypeLabel = TYPE_LABEL['cap-purchase'],
  packageCtaLabel = 'Contratar CAP',
  hidePackageCta = false,
  packageModalCopy,
}: BillingPanelProps) {
  const [query, setQuery] = useState('');
  const [capModalOpen, setCapModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<BillingEntry | null>(null);

  const filtered = billing.statement.filter((e) =>
    e.description.toLowerCase().includes(query.toLowerCase())
  );

  const pendingEntries = billing.statement.filter((e) => e.status === 'pending');
  const pendingCount = pendingEntries.length;
  const nextDueDate = pendingEntries
    .map((e) => e.date)
    .sort()[0];

  return (
    <>
      <div className={styles.panel}>
        {/* Summary strip */}
        <div className={styles.summary}>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Próximo vencimento</span>
            <span className={styles.summaryValue}>
              {nextDueDate ? formatDate(nextDueDate) : '—'}
            </span>
          </div>
          <div className={styles.summaryDivider} />
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Em aberto</span>
            <span className={styles.summaryValue}>{pendingCount}</span>
          </div>
          <div className={styles.summaryDivider} />
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Lançamentos</span>
            <span className={styles.summaryValue}>{billing.statement.length}</span>
          </div>
        </div>

        {/* Toolbar: search + CAP contract button */}
        <div className={styles.toolbar}>
          <div className={styles.searchWrap}>
            <Search size={16} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Buscar descrição, mensalidade, pacote..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar no extrato"
            />
          </div>
          {!hidePackageCta && (
            <button
              type="button"
              className={styles.capButton}
              onClick={() => setCapModalOpen(true)}
            >
              <Plus size={16} strokeWidth={2.25} />
              {packageCtaLabel}
            </button>
          )}
        </div>

        {/* Statement table */}
        <div className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.colDate}>Data</th>
                <th className={styles.colType}>Tipo</th>
                <th>Descrição</th>
                <th className={styles.colUser}>Usuário</th>
                <th className={styles.colAmount}>Valor</th>
                <th className={styles.colStatus}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.emptyRow}>
                    Nenhum lançamento encontrado para "{query}"
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className={styles.row}
                    onClick={() => setSelectedEntry(entry)}
                  >
                    <td className={styles.dateCell}>{formatDate(entry.date)}</td>
                    <td>
                      <span className={`${styles.typeBadge} ${TYPE_CLASS[entry.type]}`}>
                        <TypeIcon type={entry.type} />
                        {entry.type === 'cap-purchase' ? packageTypeLabel : TYPE_LABEL[entry.type]}
                      </span>
                    </td>
                    <td className={styles.descriptionCell}>{entry.description}</td>
                    <td className={styles.userCell}>{entry.addedBy}</td>
                    <td className={styles.amountCell}>{formatBRL(entry.amount)}</td>
                    <td>
                      <span className={`${styles.statusPill} ${styles[`status_${entry.status}`]}`}>
                        {STATUS_LABEL[entry.status]}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CapContractModal
        open={capModalOpen}
        packages={billing.capPackages}
        onClose={() => setCapModalOpen(false)}
        onContracted={onCapContracted}
        {...packageModalCopy}
      />

      <BillingEntryDetailModal
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
      />
    </>
  );
}
