import { useId } from 'react';
import { Select, Toggle } from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import { WEEKDAY_LABELS, describeWeekConfig } from '../logic/overview';
import styles from '../styles/settings.module.css';

interface SettingsWeekSectionProps {
  isV5: boolean;
}

/* Capitaliza só a primeira letra · os rótulos vivem em minúscula porque também
   aparecem no meio da frase da prévia ("vai de domingo a sábado"). */
const optionLabel = (label: string) => `${label.charAt(0).toUpperCase()}${label.slice(1)}`;

const START_OPTIONS = WEEKDAY_LABELS.map((label, day) => ({
  value: String(day),
  label: optionLabel(label),
}));

/**
 * Config global (Admin · Configurações) de **de quando a quando vai uma semana** no
 * burn-up da Saúde do Ciclo.
 *
 * Antes a semana era um bloco fixo de 7 dias contado do início do ciclo · um ciclo que
 * abria numa quarta produzia "semanas" de quarta a terça, e o eixo dizia S3 para um
 * período que não é semana em lugar nenhum da empresa. Aqui a semana é de calendário, e
 * são estes três controles que dizem qual calendário.
 *
 * Os dois desligáveis são só sábado e domingo · dia de semana no meio não se tira, porque
 * o buraco quebraria a continuidade que a linha Referência mede (ela anda por dia
 * contado). Desligar uma ponta encurta a semana e o denominador da reta ao mesmo tempo.
 *
 * A prévia existe porque a combinação não é óbvia: abrir no domingo com domingo desligado
 * dá uma semana que começa na segunda, e sem a frase de volta a pessoa só descobriria
 * isso olhando o gráfico.
 */
export default function SettingsWeekSection({ isV5 }: SettingsWeekSectionProps) {
  const { weekConfig, setWeekConfig } = useMetas();
  const startId = useId();
  const { fromLabel, toLabel, countedDays } = describeWeekConfig(weekConfig);

  return (
    <section className={isV5 ? styles.sectionRowV5Stack : styles.sectionCard}>
      <div className={styles.masterText}>
        <h3 className={styles.masterTitle}>Semana do ciclo</h3>
        <p className={styles.masterHint}>
          Define de quando a quando vai uma semana na Saúde do Ciclo · vale para o eixo do
          gráfico, para os dias que o zoom da semana abre e para a linha Referência. A
          primeira semana do ciclo começa no primeiro dia dele e vai até o fechamento; a
          última termina no último dia do ciclo.
        </p>
      </div>

      <div className={styles.weekControls}>
        <div className={styles.weekField}>
          <label className={styles.weekFieldLabel} htmlFor={startId}>
            A semana começa em
          </label>
          <Select
            id={startId}
            searchable={false}
            value={String(weekConfig.startsOn)}
            onChange={value => setWeekConfig({ ...weekConfig, startsOn: Number(value) })}
            options={START_OPTIONS}
            triggerText={optionLabel(WEEKDAY_LABELS[weekConfig.startsOn])}
            ariaLabel="Dia em que a semana começa"
          />
        </div>

        <div className={styles.weekToggles}>
          {/* O toggle vai dentro de `.weekToggleControl` · caixa da altura do controle do
              Select, que é o que alinha os dois pelo centro. Ver a nota no CSS. */}
          <div className={styles.weekToggleRow}>
            <span className={styles.weekFieldLabel}>Contar sábado</span>
            <span className={styles.weekToggleControl}>
              <Toggle
                checked={weekConfig.countsSaturday}
                onChange={checked => setWeekConfig({ ...weekConfig, countsSaturday: checked })}
                aria-label="Contar sábado na semana do ciclo"
              />
            </span>
          </div>
          <div className={styles.weekToggleRow}>
            <span className={styles.weekFieldLabel}>Contar domingo</span>
            <span className={styles.weekToggleControl}>
              <Toggle
                checked={weekConfig.countsSunday}
                onChange={checked => setWeekConfig({ ...weekConfig, countsSunday: checked })}
                aria-label="Contar domingo na semana do ciclo"
              />
            </span>
          </div>
        </div>
      </div>

      <p className={styles.weekPreview}>
        A semana vai de <strong>{fromLabel}</strong> a <strong>{toLabel}</strong> ·{' '}
        {countedDays} {countedDays === 1 ? 'dia contado' : 'dias contados'}
      </p>
    </section>
  );
}
