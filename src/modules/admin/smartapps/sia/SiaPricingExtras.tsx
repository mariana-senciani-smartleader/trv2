import { useState } from 'react';
import { Check, Coins } from 'lucide-react';
import { Button } from '@smartleader/ui';
import CapContractModal from '../panels/CapContractModal';
import { formatBRL, formatNumber } from '../format';
import SiaCreditSimulator from './SiaCreditSimulator';
import PackSuccess from './PackSuccess';
import {
  SIA_ANNUAL_DISCOUNT_LABEL,
  SIA_BASIC_CREDITS,
  SIA_CREDIT_PACKS,
  SIA_CREDIT_STEPS,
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
  /** Créditos contratados hoje no Pro · null fora do Pro. */
  activeCredits: number | null;
  /** Abre o fluxo de contratação do PricingSection para o plano (Enterprise). */
  onRequestPlan: (planId: string) => void;
  /** Abre a contratação do Pro com a faixa pré-selecionada. */
  onChooseCredits: (credits: number) => void;
  onPackPurchased: (packId: string) => void;
}

const PACKAGES = siaPacksAsCapPackages();
const PRO = SIA_PLANS[1];
const ENTERPRISE = SIA_PLANS[SIA_PLANS.length - 1];
const BASIC = SIA_PLANS[0];
const PAID_FEATURES = siaPaidFeatureList();
const BASIC_FEATURES = siaBasicFeatureList();

/* Abaixo dos cards da SIA · faixas de créditos do Pro, recursos, recargas e calculadora. */
export default function SiaPricingExtras({ activePlanId, activeCredits, onRequestPlan, onChooseCredits, onPackPurchased }: SiaPricingExtrasProps) {
  const [packModalOpen, setPackModalOpen] = useState(false);
  const activePlan = findSiaPlan(activePlanId);
  const canBuy = Boolean(activePlan?.caps.canBuyPacks);
  const validity = SIA_CREDIT_PACKS[0].validityMonths;

  return (
    <div className={styles.stack}>
      <p className={styles.footnote}>
        Os créditos são da empresa toda. No plano mensal, renovam todo mês e não acumulam. No anual, o total do ano fica
        {' '}disponível de uma vez, para usar como quiser até a renovação, com {SIA_ANNUAL_DISCOUNT_LABEL}.
        {' '}Recargas valem {validity} meses e são usadas depois dos créditos do plano.
        {' '}Precisa de mais de {formatNumber(SIA_CREDIT_STEPS[SIA_CREDIT_STEPS.length - 1].credits)} créditos por mês?{' '}
        <button type="button" className={styles.inlineLink} onClick={() => onRequestPlan(ENTERPRISE.id)}>
          Fale com um consultor sobre o {ENTERPRISE.name}
        </button>
        .
      </p>

      <section className={styles.included} aria-labelledby="sia-included-title">
        <div className={styles.includedHead}>
          <h3 id="sia-included-title" className={styles.includedTitle}>Tudo isso no {PRO.name}, em qualquer faixa</h3>
          <p className={styles.includedSubtitle}>
            Todos os recursos de IA da SIA. O que muda entre as faixas é só a quantidade de créditos.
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
          No {BASIC.name}, grátis com {formatNumber(SIA_BASIC_CREDITS)} créditos por mês: {BASIC_FEATURES.map((f) => f.charAt(0).toLowerCase() + f.slice(1)).join(', ')}.
        </p>
      </section>

      <section className={styles.packs} aria-labelledby="sia-packs-title">
        <div className={styles.packsHead}>
          <h3 id="sia-packs-title" className={styles.packsTitle}>Os créditos acabaram antes do fim do mês?</h3>
          <p className={styles.packsSubtitle}>
            Compre uma recarga a qualquer momento no {PRO.name}. Os créditos valem por {validity} meses e são usados depois dos créditos do plano.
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
            <p className={styles.packsNote}>
              As recargas estão disponíveis no {PRO.name}. Se a empresa recarrega todo mês, uma faixa maior sai mais barata.
            </p>
          )}
        </div>
      </section>

      <SiaCreditSimulator
        activeCredits={activeCredits}
        onChooseCredits={onChooseCredits}
        onRequestEnterprise={() => onRequestPlan(ENTERPRISE.id)}
      />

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
