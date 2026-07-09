import { Icon, Toggle, Tooltip } from '@smartleader/ui';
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
  /** Range fixado a nível de empresa (enforce). Muda a descrição desta seção:
   *  com enforce, os campos visíveis são SOMENTE LEITURA; sem enforce, o
   *  colaborador vê E edita na própria meta (comunicação visão × edição). */
  companyEnforced: boolean;
}

/* Card 86agk3ba8 · "Visibilidade das Configurações de Range".
   Admin escolhe quais modos de range o colaborador enxerga.
   Regras (exclusividade do Desativado + nunca-vazio) vivem em setRangeVisibility. */
export default function RangeVisibilityControl({
  value,
  onChange,
  elasticityRules,
  onElasticityRulesChange,
  companyEnforced,
}: RangeVisibilityControlProps) {
  const modesDisabled = value.disabled;

  // Comunicação dinâmica (alinhamento técnico · Jorge): o texto acompanha o
  // enforce · empresa fixou o range = só visão; sem enforce = visão e edição.
  const description = companyEnforced
    ? 'Escolha quais perfis de range aparecem para o colaborador na criação e edição de suas metas.'
    : 'Escolha quais perfis de range aparecem para o colaborador ver e editar na criação e edição de suas metas.';

  // Título fixo com "e edição": mesmo com range fixado, só o modo Range padrão
  // trava (badge) · intervalos e elasticidade seguem editáveis, então edição
  // sempre vale pra algum modo. A exceção do read-only fica a cargo do badge.
  const title = 'Visibilidade e edição das configurações';

  return (
    <section className={styles.section} aria-label="Visibilidade das Configurações de Range">
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>{title}</h3>
        <p className={styles.sectionDescription}>{description}</p>
      </div>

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
          // Só o modo "Range padrão" fica read-only quando a empresa fixa o range
          // (enforce) · os demais modos seguem editáveis pelo colaborador.
          const isReadOnly = companyEnforced && key === 'standard';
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
                <span className={styles.toggleLabel}>
                  {meta.label}
                  {isReadOnly && (
                    <Tooltip
                      text="Como a empresa fixou o Range padrão, ele fica somente leitura para o colaborador · ele vê os valores na meta, mas não pode editá-los."
                      side="top"
                    >
                      <span className={styles.readonlyBadge}>
                        <Icon name="lock-01" variant="single" size={12} strokeWidth={1.67} />
                        Somente leitura
                      </span>
                    </Tooltip>
                  )}
                </span>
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
