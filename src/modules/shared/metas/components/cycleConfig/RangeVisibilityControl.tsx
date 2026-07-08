import { Toggle } from '@smartleader/ui';
import {
  RANGE_DISABLED_META,
  RANGE_MODE_KEYS,
  RANGE_MODE_META,
  setRangeVisibility,
  type ElasticityRules,
  type RangeVisibility,
} from '../../logic/rangeConfig';
import ElasticityRulesControl from './ElasticityRulesControl';
import styles from './cycleConfig.module.css';

interface RangeVisibilityControlProps {
  value: RangeVisibility;
  onChange: (next: RangeVisibility) => void;
  elasticityRules: ElasticityRules;
  onElasticityRulesChange: (next: ElasticityRules) => void;
}

/* Card 86agk3ba8 · "Visibilidade das Configurações de Range".
   Admin escolhe quais modos de range o colaborador enxerga.
   Regras (exclusividade do Desativado + nunca-vazio) vivem em setRangeVisibility. */
export default function RangeVisibilityControl({
  value,
  onChange,
  elasticityRules,
  onElasticityRulesChange,
}: RangeVisibilityControlProps) {
  const modesDisabled = value.disabled;

  return (
    <section className={styles.section} aria-label="Visibilidade das Configurações de Range">
      <h3 className={styles.sectionTitle}>Visibilidade das Configurações</h3>

      <ul className={styles.toggleList}>
        <li className={styles.toggleRow}>
          <Toggle
            size="sm"
            checked={value.disabled}
            onChange={checked => onChange(setRangeVisibility(value, 'disabled', checked))}
            aria-label={RANGE_DISABLED_META.label}
          />
          <div className={styles.toggleText}>
            <span className={styles.toggleLabel}>{RANGE_DISABLED_META.label}</span>
            <span className={styles.toggleDescription}>{RANGE_DISABLED_META.description}</span>
          </div>
        </li>

        {RANGE_MODE_KEYS.map(key => {
          const meta = RANGE_MODE_META[key];
          return (
            <li
              key={key}
              className={`${styles.toggleRow} ${modesDisabled ? styles.toggleRowMuted : ''}`.trim()}
            >
              <Toggle
                size="sm"
                checked={value[key]}
                disabled={modesDisabled}
                onChange={checked => onChange(setRangeVisibility(value, key, checked))}
                aria-label={meta.label}
              />
              <div className={styles.toggleText}>
                <span className={styles.toggleLabel}>{meta.label}</span>
                <span className={styles.toggleDescription}>{meta.description}</span>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Regras da Elasticidade · aninhadas abaixo do toggle "Elasticidade do
          range", só quando o modo elástico está visível. */}
      {value.elasticity && (
        <ElasticityRulesControl value={elasticityRules} onChange={onElasticityRulesChange} />
      )}
    </section>
  );
}
