import { useId, useState, type CSSProperties } from 'react';
import { Sparkles } from 'lucide-react';
import styles from './planSimulator.module.css';

export interface SimulatorOption {
  id: string;
  name: string;
}

interface PlanSimulatorProps {
  title: string;
  subtitle?: string;
  /** Pergunta do campo (ex: "Quantas admissões sua empresa faz por ano?"). */
  question: string;
  /** Unidade no plural usada nos textos (ex: "admissões"). */
  unitPlural: string;
  unitSingular: string;
  options: SimulatorOption[];
  /** Custo exibido da opção para a quantidade (ex: média mensal). */
  cost: (optionId: string, quantity: number) => number;
  /** Rótulo do custo exibido (ex: "Custo mensal"). */
  costLabel: string;
  /** Custo médio por unidade · null esconde (quantidade 0). */
  unitCost: (optionId: string, quantity: number) => number | null;
  formatMoney: (value: number) => string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  ctaLabel: string;
  onRequestOption: (optionId: string) => void;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/* Simulador "qual plano é ideal" · slider + campo numérico, custo exibido e
   custo médio por unidade de cada opção, destaca a mais barata. Empate
   fica com a opção mais alta (mais franquia pelo mesmo valor). */
export default function PlanSimulator({
  title,
  subtitle,
  question,
  unitPlural,
  unitSingular,
  options,
  cost,
  costLabel,
  unitCost,
  formatMoney,
  min,
  max,
  step,
  defaultValue,
  ctaLabel,
  onRequestOption,
}: PlanSimulatorProps) {
  const inputId = useId();
  const [quantity, setQuantity] = useState(defaultValue);

  const results = options.map((option) => {
    const value = cost(option.id, quantity);
    return { option, value, perUnit: unitCost(option.id, quantity) };
  });
  const best = results.reduce((acc, r) => (r.value <= acc.value ? r : acc), results[0]);

  function handleNumberChange(raw: string) {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    setQuantity(clamp(Math.round(parsed), min, max));
  }

  const progress = ((quantity - min) / (max - min)) * 100;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      <div className={styles.inputCard}>
        <label htmlFor={inputId} className={styles.question}>{question}</label>
        <div className={styles.inputRow}>
          <input
            type="range"
            className={styles.range}
            min={min}
            max={max}
            step={step}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            aria-label={question}
            style={{ '--sim-progress': `${progress}%` } as CSSProperties}
          />
          <div className={styles.numberWrap}>
            <input
              id={inputId}
              type="number"
              inputMode="numeric"
              className={styles.number}
              min={min}
              max={max}
              step={step}
              value={quantity}
              onChange={(e) => handleNumberChange(e.target.value)}
            />
            <span className={styles.numberUnit}>{unitPlural}/ano</span>
          </div>
        </div>
      </div>

      <ul className={styles.results} aria-live="polite">
        {results.map((r) => {
          const isBest = r.option.id === best?.option.id;
          return (
            <li key={r.option.id} className={`${styles.result} ${isBest ? styles.resultBest : ''}`}>
              {isBest && (
                <span className={styles.bestBadge}>
                  <Sparkles size={12} strokeWidth={2.5} /> Recomendado para você
                </span>
              )}
              <span className={styles.resultName}>{r.option.name}</span>
              <span className={styles.resultLabel}>{costLabel}</span>
              <span className={styles.resultValue}>{formatMoney(r.value)}</span>
              <span className={styles.resultPerUnit}>
                {r.perUnit === null
                  ? `Informe as ${unitPlural} para ver o custo médio`
                  : `${formatMoney(r.perUnit)} por ${unitSingular} em média`}
              </span>
              {isBest && (
                <button
                  type="button"
                  className={styles.resultCta}
                  onClick={() => onRequestOption(r.option.id)}
                >
                  {ctaLabel}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
