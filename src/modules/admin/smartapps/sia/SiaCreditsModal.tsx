import { Coins } from 'lucide-react';
import { Badge, Button, Modal, Table } from '@smartleader/ui';
import { formatNumber } from '../format';
import {
  SIA_CREDIT_DEFINITION,
  SIA_CREDIT_EXAMPLE_BASE,
  SIA_CREDIT_EXAMPLES,
  SIA_EVERYDAY_TEXT,
  SIA_EQUIVALENCE_ACTIONS,
  SIA_EQUIVALENCE_PLANS,
  SIA_PLANS,
  SIA_PLAN_EXAMPLES,
  SIA_ROADMAP,
  findSiaAction,
  findSiaPlan,
  siaPlanRank,
  type SiaAction,
} from './plans';
import SiaCreditsAnimation from './SiaCreditsAnimation';
import styles from './siaCreditsModal.module.css';

interface SiaCreditsModalProps {
  open: boolean;
  onClose: () => void;
}

type RoadmapRow = (typeof SIA_ROADMAP)[number];
interface EquivalenceRow {
  label: string;
  values: string[];
}

function planName(id: SiaAction['minPlan']): string {
  return findSiaPlan(id)?.name ?? id;
}



const EQUIVALENCE_ROWS: EquivalenceRow[] = SIA_EQUIVALENCE_ACTIONS.map(({ actionId, label }) => {
  const action = findSiaAction(actionId);
  return {
    label,
    values: SIA_EQUIVALENCE_PLANS.map((planId) => {
      const plan = findSiaPlan(planId);
      if (!plan || siaPlanRank(planId) < siaPlanRank(action.minPlan)) return 'Não incluso';
      const n = Math.floor((plan.creditsPerSeat ?? 0) / action.credits);
      return n > 0 ? `até ${formatNumber(n)}` : 'Não cabe';
    }),
  };
});

/* "Como funcionam os créditos" · definição, catálogo, o que cabe no plano e Em breve. */
export default function SiaCreditsModal({ open, onClose }: SiaCreditsModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Como funcionam os créditos"
      subtitle={SIA_CREDIT_DEFINITION.short}
      featuredIcon={<Coins size={20} strokeWidth={2} />}
      size="xl"
      maxWidth={960}
      headerType="horizontalLeftAligned"
      maxHeight="viewport"
      actions={<Button variant="primary" onClick={onClose}>Entendi</Button>}
    >
      <div className={styles.body}>
        <section className={styles.section} aria-labelledby="sia-credit-catalog">
          <h3 id="sia-credit-catalog" className={styles.sectionTitle}>O que dá para fazer com os créditos</h3>
          <div className={styles.oneCredit}>
            <p className={styles.oneCreditText}>{SIA_EVERYDAY_TEXT}</p>
          </div>
          <SiaCreditsAnimation />
          <p className={styles.sectionHint}>
            Ações maiores usam mais créditos. Veja até quanto rende uma recarga de {formatNumber(SIA_CREDIT_EXAMPLE_BASE)} créditos:
          </p>
          <ul className={styles.amounts}>
            {SIA_CREDIT_EXAMPLES.map(({ actionId, label }) => {
              const action = findSiaAction(actionId);
              return (
                <li key={actionId} className={styles.amount}>
                  <span className={styles.amountQty}>até {formatNumber(Math.floor(SIA_CREDIT_EXAMPLE_BASE / action.credits))}</span>
                  <span className={styles.amountLabel}>{label}</span>
                  <span className={styles.amountCost}>em média {formatNumber(action.credits)} créditos cada</span>
                </li>
              );
            })}
          </ul>
          <p className={styles.sectionHint}>
            {SIA_CREDIT_DEFINITION.plain} O resumo de cada 1:1 concluída é automático e não consome créditos.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="sia-credit-fit">
          <h3 id="sia-credit-fit" className={styles.sectionTitle}>O que cabe na cota de cada usuário</h3>
          <p className={styles.sectionHint}>Cada usuário tem a própria cota do mês. Exemplos de um mês típico de uma pessoa: vale uma ação ou outra, ou qualquer mistura delas.</p>
          <ul className={styles.examples}>
            {SIA_PLANS.map((plan) => {
              const example = SIA_PLAN_EXAMPLES[plan.id];
              const total = typeof example === 'string'
                ? null
                : example.reduce((sum, item) => sum + item.qty * findSiaAction(item.actionId).credits, 0);
              return (
                <li key={plan.id} className={styles.example}>
                  <div className={styles.exampleHead}>
                    <span className={styles.exampleName}>{plan.name}</span>
                    <span className={styles.exampleCredits}>
                      {plan.creditsPerSeat === null ? 'cota sob medida' : `${formatNumber(plan.creditsPerSeat)} créditos por usuário/mês`}
                    </span>
                  </div>
                  {typeof example === 'string' ? (
                    <p className={styles.exampleText}>{example}</p>
                  ) : (
                    <>
                      <ul className={styles.exampleList}>
                        {example.map((item) => (
                          <li key={item.label}>
                            <strong>{formatNumber(item.qty)}</strong> {item.label}
                          </li>
                        ))}
                      </ul>
                      {total !== null && (
                        <span className={styles.exampleTotal}>
                          no mínimo {formatNumber(total)} de {formatNumber(plan.creditsPerSeat ?? 0)} créditos
                        </span>
                      )}
                    </>
                  )}
                </li>
              );
            })}
          </ul>

          <h4 className={styles.subTitle}>Equivalências por usuário no mês (uma ação só)</h4>
          <Table<EquivalenceRow>
            size="sm"
            rowKey="label"
            data={EQUIVALENCE_ROWS}
            columns={[
              { key: 'label', header: 'Ação', render: (r) => r.label },
              ...SIA_EQUIVALENCE_PLANS.map((planId, i) => ({
                key: planId,
                header: `${planName(planId)} (${formatNumber(findSiaPlan(planId)?.creditsPerSeat ?? 0)})`,
                align: 'right' as const,
                render: (r: EquivalenceRow) => r.values[i],
              })),
            ]}
          />
        </section>

        <section className={styles.section} aria-labelledby="sia-credit-soon">
          <h3 id="sia-credit-soon" className={styles.sectionTitle}>Em breve</h3>
          <p className={styles.sectionHint}>Novas ações de IA que estão a caminho, com o preço estimado em créditos.</p>
          <Table<RoadmapRow>
            size="sm"
            rowKey="action"
            data={SIA_ROADMAP}
            columns={[
              { key: 'action', header: 'Ação', wrap: true, render: (r) => r.action },
              { key: 'module', header: 'Módulo', wrap: true, width: 170, dense: true, render: (r) => r.module },
              { key: 'credits', header: 'Créditos (estim.)', align: 'right', width: 170, dense: true, render: (r) => <span className={styles.credits}>{r.credits}</span> },
              { key: 'status', header: 'Status', width: 150, dense: true, render: () => <Badge size="sm" color="gray">Em breve</Badge> },
            ]}
          />
        </section>
      </div>
    </Modal>
  );
}
