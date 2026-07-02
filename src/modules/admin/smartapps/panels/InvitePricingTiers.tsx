import type { InviteTier } from '../data';
import styles from './invitePricing.module.css';

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const int = (n: number) => n.toLocaleString('pt-BR');

/** Faixa de volume legível a partir de min/max. */
function tierVolume(t: InviteTier): string {
  if (t.maxInvites === null) return `acima de ${int(t.minInvites - 1)}`;
  if (t.minInvites <= 1) return `até ${int(t.maxInvites)}`;
  return `${int(t.minInvites)} a ${int(t.maxInvites)}`;
}

function tierPrice(t: InviteTier): string {
  if (t.pricePerInvite !== null) return `${brl(t.pricePerInvite)} / convite`;
  if (t.flatMonthly) return `${brl(t.flatMonthly)} / mês`;
  return '—';
}

export interface InvitePricingTiersProps {
  readonly tiers: readonly InviteTier[];
  /** Quando passado, destaca a faixa atual (usado na aba Uso). */
  readonly currentTierId?: string;
}

/**
 * Tabela de faixas do modelo pay-as-you-go do Pesquisas. Sem planos fixos · a
 * faixa é aplicada pelo volume de convites do mês.
 */
export function InvitePricingTiers({ tiers, currentTierId }: InvitePricingTiersProps) {
  return (
    <div className={styles.tiersCard}>
      <div className={styles.tiersHead}>
        <h2 className={styles.tiersTitle}>Faixas de convites</h2>
        <p className={styles.tiersSubtitle}>
          Você paga no mínimo o valor da faixa do plano ativo, mesmo enviando menos convites. As
          features são as mesmas em todas as faixas · muda só o volume. No fim do mês geramos um
          recibo com o valor.
        </p>
      </div>
      <div className={styles.tiersTableWrap}>
        <table className={styles.tiersTable}>
          <thead>
            <tr>
              <th>Faixa</th>
              <th>Convites no mês</th>
              <th>Preço</th>
            </tr>
          </thead>
          <tbody>
            {tiers.map((t) => (
              <tr key={t.id} data-current={t.id === currentTierId ? 'true' : 'false'}>
                <td className={styles.tierName}>
                  {t.name}
                  {t.id === currentTierId && <span className={styles.currentBadge}>faixa atual</span>}
                </td>
                <td>{tierVolume(t)}</td>
                <td className={styles.tierPrice}>{tierPrice(t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
