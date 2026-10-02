import { useId, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Badge, Button, Input } from '@smartleader/ui';
import type { SiaPlanId } from '../data';
import { formatBRL, formatNumber } from '../format';
import {
  findSiaAction,
  findSiaPlan,
  recommendSiaPlan,
  siaPlanRank,
  type SiaActionId,
} from './plans';
import styles from './siaCreditSimulator.module.css';

interface SiaCreditSimulatorProps {
  activePlanId: string | null;
  onRequestPlan: (planId: string) => void;
}

/* Ações que o cliente informa por mês · créditos vêm do catálogo. */
const INPUTS: { actionId: SiaActionId; label: string; defaultValue: number }[] = [
  { actionId: 'text-edit', label: 'Ações de texto e perguntas no chat', defaultValue: 40 },
  { actionId: 'individual-report', label: 'Relatórios individuais da avaliação', defaultValue: 5 },
  { actionId: 'consolidated-report', label: 'Relatórios consolidados', defaultValue: 0 },
  { actionId: 'pdi-free', label: 'PDIs por instrução', defaultValue: 2 },
  { actionId: 'pdi-builder', label: 'PDIs com o PDI Builder', defaultValue: 0 },
  { actionId: 'climate-analysis', label: 'Análises de clima, Pulse ou NR-1', defaultValue: 0 },
  { actionId: 'full-course', label: 'Cursos completos gerados pela SIA', defaultValue: 0 },
];

const MAX_QTY = 5000;
const MAX_SEATS = 20000;

function clampInt(raw: string, max: number): number {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, max);
}

/** Créditos a partir dos quais o plano recomendado muda para um plano maior. */
function nextPlanThreshold(credits: number, seats: number, minPlan: SiaPlanId, currentId: SiaPlanId) {
  for (let c = credits + 10; c <= credits + 5000; c += 10) {
    const r = recommendSiaPlan(c, seats, minPlan);
    if (siaPlanRank(r.plan.id) > siaPlanRank(currentId)) return { credits: c, plan: r.plan };
  }
  return null;
}

export default function SiaCreditSimulator({ activePlanId, onRequestPlan }: SiaCreditSimulatorProps) {
  const baseId = useId();
  const [qty, setQty] = useState<Record<string, number>>(
    () => Object.fromEntries(INPUTS.map((i) => [i.actionId, i.defaultValue])),
  );
  const [seats, setSeats] = useState(10);

  const credits = INPUTS.reduce((sum, i) => sum + (qty[i.actionId] ?? 0) * findSiaAction(i.actionId).credits, 0);
  const minPlan = INPUTS.reduce<SiaPlanId>((acc, i) => {
    if ((qty[i.actionId] ?? 0) === 0) return acc;
    const needed = findSiaAction(i.actionId).minPlan;
    return siaPlanRank(needed) > siaPlanRank(acc) ? needed : acc;
  }, 'basic');
  const estimate = recommendSiaPlan(credits, seats, minPlan);
  const threshold = nextPlanThreshold(credits, seats, minPlan, estimate.plan.id);
  const activePlan = findSiaPlan(activePlanId);
  const isActive = activePlan?.id === estimate.plan.id;
  const minPlanReason = siaPlanRank(minPlan) > 0 && siaPlanRank(estimate.plan.id) === siaPlanRank(minPlan)
    ? INPUTS.find((i) => (qty[i.actionId] ?? 0) > 0 && findSiaAction(i.actionId).minPlan === minPlan)
    : undefined;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h3 className={styles.title}>Qual plano é ideal para você?</h3>
        <p className={styles.subtitle}>
          Informe quantas vezes por mês sua empresa faz cada ação e veja uma estimativa mínima dos créditos que precisa.
        </p>
      </div>

      <div className={styles.grid}>
        <div className={styles.inputs}>
          {INPUTS.map((input) => {
            const action = findSiaAction(input.actionId);
            return (
              <Input
                key={input.actionId}
                id={`${baseId}-${input.actionId}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_QTY}
                label={input.label}
                hint={`a partir de ${formatNumber(action.credits)} ${action.credits === 1 ? 'crédito' : 'créditos'} cada`}
                value={String(qty[input.actionId] ?? 0)}
                onChange={(e) => setQty((prev) => ({ ...prev, [input.actionId]: clampInt(e.target.value, MAX_QTY) }))}
              />
            );
          })}
          <Input
            id={`${baseId}-seats`}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_SEATS}
            label="Usuários que vão usar a SIA"
            hint="Usuários habilitados na SIA"
            value={String(seats)}
            onChange={(e) => setSeats(Math.max(1, clampInt(e.target.value, MAX_SEATS)))}
          />
        </div>

        <aside className={styles.result} aria-live="polite">
          <span className={styles.resultLabel}>Créditos por mês (no mínimo)</span>
          <span className={styles.resultCredits}>{formatNumber(credits)}</span>

          <div className={styles.planRow}>
            <span className={styles.badge}>
              <Sparkles size={12} strokeWidth={2.5} /> Recomendado para você
            </span>
            <span className={styles.planName}>{estimate.plan.name}</span>
            {isActive && <Badge size="sm" color="success">Seu plano atual</Badge>}
          </div>

          <dl className={styles.facts}>
            <div className={styles.fact}>
              <dt>Custo mensal estimado</dt>
              <dd>
                {estimate.plan.priceFrom ? 'a partir de ' : ''}
                {estimate.monthlyCost === 0 ? 'Grátis' : formatBRL(estimate.monthlyCost)}
              </dd>
            </div>
            <div className={styles.fact}>
              <dt>Créditos do plano</dt>
              <dd>{formatNumber(estimate.plan.credits)} por mês</dd>
            </div>
          </dl>

          <ul className={styles.notes}>
            {estimate.packs && (
              <li>
                Precisa de recarga:{' '}
                {estimate.packs.packs.map((p) => `${p.qty} × ${formatNumber(p.pack.credits)} créditos`).join(' + ')}{' '}
                ({formatBRL(estimate.packs.cost)}) no mês.
              </li>
            )}
            {estimate.overageCredits > 0 && (
              <li>{formatNumber(estimate.overageCredits)} créditos de excedente contratado no mês.</li>
            )}
            {!estimate.packs && estimate.overageCredits === 0 && credits > 0 && (
              <li>O plano cobre esse uso sem recarga.</li>
            )}
            {minPlanReason && (
              <li>{minPlanReason.label} estão disponíveis nos planos pagos.</li>
            )}
            {threshold && (
              <li>
                A partir de cerca de {formatNumber(threshold.credits)} créditos por mês, o {threshold.plan.name} passa a valer mais a pena.
              </li>
            )}
            {activePlan && !isActive && siaPlanRank(estimate.plan.id) > siaPlanRank(activePlan.id) && (
              <li>Seu plano atual ({activePlan.name}) não cobre esse uso.</li>
            )}
          </ul>

          {!isActive && (
            <Button variant="primary" onClick={() => onRequestPlan(estimate.plan.id)}>
              {estimate.plan.contact ? 'Falar com consultor' : `Contratar o ${estimate.plan.name}`}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
