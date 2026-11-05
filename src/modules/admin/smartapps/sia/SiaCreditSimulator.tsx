import { useId, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Badge, Button, Input } from '@smartleader/ui';
import { formatBRL, formatNumber } from '../format';
import {
  SIA_BASIC_CREDITS,
  SIA_MAX_STEP,
  estimateSiaCredits,
  findSiaAction,
  type SiaActionId,
} from './plans';
import styles from './siaCreditSimulator.module.css';

interface SiaCreditSimulatorProps {
  /** Créditos contratados hoje no Pro · null fora do Pro. */
  activeCredits: number | null;
  /** Abre a contratação do Pro com a faixa pré-selecionada. */
  onChooseCredits: (credits: number) => void;
  /** Volume acima da maior faixa · fluxo de contato do Enterprise. */
  onRequestEnterprise: () => void;
}

/* Uso de UMA pessoa típica por mês · créditos vêm do catálogo (em média). */
const INPUTS: { actionId: SiaActionId; label: string; defaultValue: number }[] = [
  { actionId: 'chat', label: 'Perguntas no chat ou melhorias de texto', defaultValue: 10 },
  { actionId: 'one-on-one-agenda', label: 'Pautas ou análises de 1:1', defaultValue: 2 },
  { actionId: 'individual-report', label: 'Relatórios individuais da avaliação', defaultValue: 1 },
  { actionId: 'consolidated-report', label: 'Relatórios consolidados', defaultValue: 0 },
  { actionId: 'climate-analysis', label: 'Análises de clima, Pulse ou NR-1', defaultValue: 0 },
  { actionId: 'pdi-builder', label: 'PDIs com o PDI Builder', defaultValue: 0 },
];

const MAX_QTY = 500;
const MAX_USERS = 50000;

function clampInt(raw: string, max: number): number {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, max);
}

/* Calculadora de créditos da empresa · pessoas × uso de uma pessoa típica = créditos por mês,
   que indicam a faixa do Pro (ou o Básico grátis, ou o Enterprise acima da maior faixa). */
export default function SiaCreditSimulator({ activeCredits, onChooseCredits, onRequestEnterprise }: SiaCreditSimulatorProps) {
  const baseId = useId();
  const [users, setUsers] = useState(25);
  const [qty, setQty] = useState<Record<string, number>>(
    () => Object.fromEntries(INPUTS.map((i) => [i.actionId, i.defaultValue])),
  );

  const perUserNeed = INPUTS.reduce((sum, i) => sum + (qty[i.actionId] ?? 0) * findSiaAction(i.actionId).credits, 0);
  const { need, fitsBasic, step } = estimateSiaCredits(users, perUserNeed);
  const isActive = step !== undefined && activeCredits === step.credits;
  const slack = step ? step.credits - need : 0;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h3 className={styles.title}>Quantos créditos sua empresa precisa?</h3>
        <p className={styles.subtitle}>
          Informe quantas pessoas vão usar a SIA e o uso de uma pessoa típica no mês.
        </p>
      </div>

      <div className={styles.grid}>
        <div className={styles.inputs}>
          <div className={styles.span2}>
            <Input
              id={`${baseId}-users`}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_USERS}
              label="Pessoas que vão usar a SIA"
              hint="Os créditos são da empresa toda · você distribui como quiser"
              value={String(users)}
              onChange={(e) => setUsers(Math.max(1, clampInt(e.target.value, MAX_USERS)))}
            />
          </div>

          <div className={styles.estimate}>
            <span className={styles.fieldLabel}>Uso de uma pessoa típica por mês</span>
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
            <div className={styles.estimateResult}>
              <span>
                Uma pessoa típica usa cerca de <strong>{formatNumber(perUserNeed)} créditos</strong> por mês.
                {' '}Para {formatNumber(users)} {users === 1 ? 'pessoa' : 'pessoas'}, a empresa precisa de cerca de{' '}
                <strong>{formatNumber(need)} créditos</strong> por mês.
              </span>
            </div>
          </div>
        </div>

        <aside className={styles.result} aria-live="polite">
          {step ? (
            <>
              <span className={styles.resultLabel}>Mensalidade estimada</span>
              <span className={styles.resultCredits}>
                {formatBRL(step.price)}<small className={styles.resultSuffix}>/mês</small>
              </span>

              <div className={styles.planRow}>
                <span className={styles.badge}>
                  <Sparkles size={12} strokeWidth={2.5} /> Faixa ideal para você
                </span>
                <span className={styles.planName}>Pro {formatNumber(step.credits)}</span>
                {isActive && <Badge size="sm" color="success">Seu plano atual</Badge>}
              </div>

              <dl className={styles.facts}>
                <div className={styles.fact}>
                  <dt>Créditos por mês</dt>
                  <dd>{formatNumber(step.credits)}</dd>
                </div>
                <div className={styles.fact}>
                  <dt>Preço por crédito</dt>
                  <dd>{formatBRL(step.perCredit)}</dd>
                </div>
              </dl>

              <ul className={styles.notes}>
                {fitsBasic && (
                  <li>Esse uso cabe nos {formatNumber(SIA_BASIC_CREDITS)} créditos grátis do Básico para começar.</li>
                )}
                {slack > 0 && <li>Sobra uma folga de {formatNumber(slack)} créditos no mês.</li>}
                <li>Os créditos são da empresa: deixe no piloto automático ou defina um limite por pessoa.</li>
                <li>No plano anual, você recebe {formatNumber(step.credits * 12)} créditos de uma vez para usar quando quiser no ano.</li>
              </ul>

              {!isActive && (
                <Button variant="primary" onClick={() => onChooseCredits(step.credits)}>
                  Contratar {formatNumber(step.credits)} créditos
                </Button>
              )}
            </>
          ) : (
            <>
              <span className={styles.resultLabel}>Volume sob medida</span>
              <span className={styles.planName}>Enterprise</span>
              <ul className={styles.notes}>
                <li>
                  {formatNumber(need)} créditos por mês passam da maior faixa do Pro ({formatNumber(SIA_MAX_STEP.credits)}).
                  {' '}No Enterprise, volume e preço são definidos com nosso time.
                </li>
              </ul>
              <Button variant="primary" onClick={onRequestEnterprise}>Falar com consultor</Button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
