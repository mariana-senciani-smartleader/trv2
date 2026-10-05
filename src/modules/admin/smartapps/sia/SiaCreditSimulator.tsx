import { useId, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Badge, Button, Input, SegmentedControl } from '@smartleader/ui';
import type { SiaPlanId } from '../data';
import { formatBRL, formatNumber } from '../format';
import {
  annualTotal,
  SIA_SEAT_TIERS,
  estimateForPlan,
  findSiaAction,
  findSiaPlan,
  recommendSiaPlan,
  seatsCharged,
  type SiaActionId,
} from './plans';
import styles from './siaCreditSimulator.module.css';

interface SiaCreditSimulatorProps {
  activePlanId: string | null;
  onRequestPlan: (planId: string) => void;
}

/* Uso de UMA pessoa típica por mês · créditos vêm do catálogo (em média). */
const INPUTS: { actionId: SiaActionId; label: string; defaultValue: number }[] = [
  { actionId: 'chat', label: 'Perguntas no chat ou melhorias de texto', defaultValue: 4 },
  { actionId: 'one-on-one-agenda', label: 'Pautas ou análises de 1:1', defaultValue: 1 },
  { actionId: 'individual-report', label: 'Relatórios individuais da avaliação', defaultValue: 0 },
  { actionId: 'consolidated-report', label: 'Relatórios consolidados', defaultValue: 0 },
  { actionId: 'climate-analysis', label: 'Análises de clima, Pulse ou NR-1', defaultValue: 0 },
  { actionId: 'pdi-builder', label: 'PDIs com o PDI Builder', defaultValue: 0 },
];

const MAX_QTY = 500;
const MAX_SEATS = 50000;
const DEFAULT_TIER: SiaPlanId = 'essential';

function clampInt(raw: string, max: number): number {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, max);
}

/* Calculadora por usuários · escolhe o nível de uso por usuário (tier) e vê a mensalidade.
   Cota individual: cada pessoa tem os próprios créditos; o excesso vira recarga. */
export default function SiaCreditSimulator({ activePlanId, onRequestPlan }: SiaCreditSimulatorProps) {
  const baseId = useId();
  const [seats, setSeats] = useState(25);
  const [tierId, setTierId] = useState<SiaPlanId>(DEFAULT_TIER);
  const [qty, setQty] = useState<Record<string, number>>(
    () => Object.fromEntries(INPUTS.map((i) => [i.actionId, i.defaultValue])),
  );

  const perUserNeed = INPUTS.reduce((sum, i) => sum + (qty[i.actionId] ?? 0) * findSiaAction(i.actionId).credits, 0);
  const tier = findSiaPlan(tierId) ?? SIA_SEAT_TIERS[0];
  const chosen = estimateForPlan(tier, seats, perUserNeed);
  const recommended = recommendSiaPlan(seats, perUserNeed, 'essential');
  const activePlan = findSiaPlan(activePlanId);
  const isActive = activePlan?.id === tier.id;
  const charged = seatsCharged(tier, seats);
  const perSeat = tier.pricePerSeat ?? 0;
  const quota = tier.creditsPerSeat ?? 0;
  const subscription = chosen?.subscription ?? charged * perSeat;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h3 className={styles.title}>Qual plano é ideal para você?</h3>
        <p className={styles.subtitle}>
          Informe quantas pessoas vão usar a SIA e escolha o nível de uso de cada uma.
        </p>
      </div>

      <div className={styles.grid}>
        <div className={styles.inputs}>
          <div className={styles.span2}>
            <Input
              id={`${baseId}-seats`}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_SEATS}
              label="Usuários que vão usar a SIA"
              hint={`Cobrança por usuário habilitado, com mínimo de ${tier.minSeats}`}
              value={String(seats)}
              onChange={(e) => setSeats(Math.max(1, clampInt(e.target.value, MAX_SEATS)))}
            />
          </div>

          <div className={styles.span2}>
            <span className={styles.fieldLabel}>Nível de uso por usuário</span>
            <SegmentedControl<SiaPlanId>
              ariaLabel="Nível de uso por usuário"
              value={tierId}
              onChange={setTierId}
              options={SIA_SEAT_TIERS.map((p) => ({ value: p.id, label: p.name }))}
            />
            <span className={styles.fieldHint}>
              {tier.name}: {formatNumber(quota)} {quota === 1 ? 'crédito' : 'créditos'} por usuário por mês, a {formatBRL(perSeat)} por usuário.
            </span>
          </div>

          <div className={styles.estimate}>
            <span className={styles.fieldLabel}>Não sabe o nível? Estime o uso de uma pessoa típica por mês</span>
            <div className={styles.estimateGrid}>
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
                    hint={`em média ${formatNumber(action.credits)} ${action.credits === 1 ? 'crédito' : 'créditos'} cada`}
                    value={String(qty[input.actionId] ?? 0)}
                    onChange={(e) => setQty((prev) => ({ ...prev, [input.actionId]: clampInt(e.target.value, MAX_QTY) }))}
                  />
                );
              })}
            </div>
            {recommended && (
              <div className={styles.estimateResult}>
                <span>
                  Uma pessoa típica usa cerca de <strong>{formatNumber(perUserNeed)} créditos</strong> por mês.
                  {' '}O nível que sai mais em conta é o <strong>{recommended.plan.name}</strong>.
                </span>
                {recommended.plan.id !== tier.id && (
                  <Button size="sm" variant="secondary" onClick={() => setTierId(recommended.plan.id)}>
                    Usar o {recommended.plan.name}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        <aside className={styles.result} aria-live="polite">
          <span className={styles.resultLabel}>Mensalidade estimada</span>
          <span className={styles.resultCredits}>{formatBRL(chosen?.monthlyCost ?? subscription)}</span>

          <div className={styles.planRow}>
            {recommended?.plan.id === tier.id && (
              <span className={styles.badge}>
                <Sparkles size={12} strokeWidth={2.5} /> Recomendado para você
              </span>
            )}
            <span className={styles.planName}>{tier.name}</span>
            {isActive && <Badge size="sm" color="success">Seu plano atual</Badge>}
          </div>

          <dl className={styles.facts}>
            <div className={styles.fact}>
              <dt>Cada usuário tem</dt>
              <dd>{formatNumber(quota)} créditos/mês</dd>
            </div>
            <div className={styles.fact}>
              <dt>Usuários cobrados</dt>
              <dd>{formatNumber(charged)} × {formatBRL(perSeat)}</dd>
            </div>
            <div className={styles.fact}>
              <dt>Mensalidade</dt>
              <dd>{formatBRL(subscription)}</dd>
            </div>
            <div className={styles.fact}>
              <dt>No plano anual</dt>
              <dd>{formatBRL(annualTotal(subscription))}/ano</dd>
            </div>
          </dl>

          <ul className={styles.notes}>
            {seats < tier.minSeats && (
              <li>O plano cobra no mínimo {tier.minSeats} usuários.</li>
            )}
            {chosen?.packs && (
              <li>
                Uma pessoa típica passaria da cota em {formatNumber(perUserNeed - quota)} créditos. Para {formatNumber(seats)} usuários,
                {' '}a recarga estimada é de {formatBRL(chosen.packs.cost)} por mês.
              </li>
            )}
            {!chosen?.packs && perUserNeed > 0 && (
              <li>A cota cobre o uso de uma pessoa típica, sem recarga.</li>
            )}
            <li>Cada usuário tem a própria cota: quem usa mais não consome os créditos dos colegas.</li>
          </ul>

          {!isActive && (
            <Button variant="primary" onClick={() => onRequestPlan(tier.id)}>
              Contratar o {tier.name}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
