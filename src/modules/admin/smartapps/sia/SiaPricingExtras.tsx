import { useState } from 'react';
import { Check, Coins } from 'lucide-react';
import { Button } from '@smartleader/ui';
import CapContractModal from '../panels/CapContractModal';
import { formatBRL, formatNumber } from '../format';
import SiaCreditSimulator from './SiaCreditSimulator';
import PackSuccess from './PackSuccess';
import {
  SIA_ANNUAL_DISCOUNT_LABEL,
  SIA_CREDIT_PACKS,
  SIA_MIN_SEATS_TEXT,
  SIA_PACK_MODAL_COPY,
  SIA_PACK_TERMS,
  SIA_PLANS,
  findSiaPlan,
  siaBasicFeatureList,
  siaPacksAsCapPackages,
  siaPaidFeatureList,
} from './plans';
import styles from './siaPricingExtras.module.css';

interface SiaPricingExtrasProps {
  activePlanId: string | null;
  /** Abre o fluxo de contratação do PricingSection para o plano. */
  onRequestPlan: (planId: string) => void;
  onPackPurchased: (packId: string) => void;
}

const PACKAGES = siaPacksAsCapPackages();
const ENTERPRISE = SIA_PLANS[SIA_PLANS.length - 1];
const FIRST_PAID = SIA_PLANS.find((p) => p.caps.canBuyPacks);
const BASIC = SIA_PLANS[0];
const PAID_FEATURES = siaPaidFeatureList();
const BASIC_FEATURES = siaBasicFeatureList();

/* Abaixo dos cards da SIA · rodapé, recargas e simulador. */
export default function SiaPricingExtras({ activePlanId, onRequestPlan, onPackPurchased }: SiaPricingExtrasProps) {
  const [packModalOpen, setPackModalOpen] = useState(false);
  const activePlan = findSiaPlan(activePlanId);
  const canBuy = Boolean(activePlan?.caps.canBuyPacks);
  const validity = SIA_CREDIT_PACKS[0].validityMonths;

  return (
    <div className={styles.stack}>
      <p className={styles.footnote}>
        Valores por usuário habilitado, por mês, com mínimo de usuários cobrados ({SIA_MIN_SEATS_TEXT}). No plano anual
        você tem {SIA_ANNUAL_DISCOUNT_LABEL}. A cota de cada usuário renova todo mês e não acumula. Recargas
        valem {validity} meses e formam a reserva da empresa, usada por quem esgota a própria cota.
      </p>

      <section className={styles.included} aria-labelledby="sia-included-title">
        <div className={styles.includedHead}>
          <h3 id="sia-included-title" className={styles.includedTitle}>Tudo isso em qualquer plano pago</h3>
          <p className={styles.includedSubtitle}>
            Todos os recursos de IA da SIA nos planos pagos. O que muda é só quantos créditos cada usuário tem por mês.
          </p>
        </div>
        <ul className={styles.includedList}>
          {PAID_FEATURES.map((feature) => (
            <li key={feature} className={styles.includedItem}>
              <span className={styles.includedIcon} aria-hidden="true">
                <Check size={12} strokeWidth={2.75} />
              </span>
              {feature}
            </li>
          ))}
        </ul>
        <p className={styles.includedBasic}>
          No {BASIC.name}, grátis: {BASIC_FEATURES.map((f) => f.charAt(0).toLowerCase() + f.slice(1)).join(', ')}.
        </p>
      </section>

      <section className={styles.packs} aria-labelledby="sia-packs-title">
        <div className={styles.packsHead}>
          <h3 id="sia-packs-title" className={styles.packsTitle}>Precisa de mais créditos?</h3>
          <p className={styles.packsSubtitle}>
            Quando um usuário esgota a cota do mês, ele usa a reserva de recargas da empresa. Recarregue a qualquer momento, em qualquer plano pago. Os créditos valem por {validity} meses.
          </p>
        </div>
        <ul className={styles.packList}>
          {SIA_CREDIT_PACKS.map((pack) => (
            <li key={pack.id} className={styles.packCard}>
              <span className={styles.packIcon} aria-hidden="true">
                <Coins size={18} strokeWidth={1.75} />
              </span>
              <span className={styles.packCredits}>{formatNumber(pack.credits)} créditos</span>
              <span className={styles.packPrice}>{formatBRL(pack.price)}</span>
              <span className={styles.packUnit}>{formatBRL(pack.price / pack.credits)} por crédito</span>
            </li>
          ))}
        </ul>
        <div className={styles.packsFooter}>
          {canBuy ? (
            <Button variant="primary" onClick={() => setPackModalOpen(true)}>Comprar recarga</Button>
          ) : (
            <>
              <p className={styles.packsNote}>
                As recargas estão disponíveis em qualquer plano pago. No {activePlan?.name ?? 'plano atual'}, faça upgrade para comprar recargas para a reserva da empresa.
              </p>
              {FIRST_PAID && (
                <Button variant="secondary" onClick={() => onRequestPlan(FIRST_PAID.id)}>
                  Conhecer o {FIRST_PAID.name}
                </Button>
              )}
            </>
          )}
          {ENTERPRISE.caps.overagePerCredit !== null && (
            <p className={styles.packsNote}>
              No {ENTERPRISE.name}, o excedente é contratado a {formatBRL(ENTERPRISE.caps.overagePerCredit)} por crédito.
            </p>
          )}
        </div>
      </section>

      <SiaCreditSimulator activePlanId={activePlanId} onRequestPlan={onRequestPlan} />

      <CapContractModal
        open={packModalOpen}
        packages={PACKAGES}
        onClose={() => setPackModalOpen(false)}
        onContracted={onPackPurchased}
        terms={SIA_PACK_TERMS}
        renderSuccess={(name) => <PackSuccess name={name} />}
        {...SIA_PACK_MODAL_COPY}
      />
    </div>
  );
}
