import { Icon, Toggle, Tooltip } from '@smartleader/ui';
import {
  ELASTICITY_RULES_KEYS,
  ELASTICITY_RULES_META,
  type ElasticityRules,
} from '../../logic/rangeConfig';
import styles from './cycleConfig.module.css';

interface ElasticityRulesControlProps {
  value: ElasticityRules;
  onChange: (next: ElasticityRules) => void;
}

/* Card 86agk3ba8 · regras da "Elasticidade do range" · aparece aninhada logo
   abaixo do toggle "Elasticidade do range". O admin define o padrão de "Objetivo
   fixo" e "Valor elástico como base" e, com "Visível para o colaborador", se
   esses dois campos aparecem pro colaborador (quando ocultos, o padrão é aplicado
   mesmo assim). */
export default function ElasticityRulesControl({ value, onChange }: ElasticityRulesControlProps) {
  return (
    <div className={styles.nestedGroup}>
      <ul className={styles.toggleList}>
        {ELASTICITY_RULES_KEYS.map(key => {
          const meta = ELASTICITY_RULES_META[key];
          return (
            <li key={key} className={styles.toggleRow}>
              <Toggle
                size="sm"
                checked={value[key]}
                onChange={checked => onChange({ ...value, [key]: checked })}
                aria-label={meta.label}
              />
              <div className={styles.toggleText}>
                <span className={styles.toggleLabel}>
                  {meta.label}
                  {meta.tooltip && (
                    <Tooltip
                      text={meta.tooltip.text}
                      supportingText={meta.tooltip.supportingText}
                      side="left"
                    >
                      <Icon name="help-circle" variant="single" size={14} strokeWidth={1.67} />
                    </Tooltip>
                  )}
                </span>
                {meta.description && (
                  <span className={styles.toggleDescription}>{meta.description}</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
