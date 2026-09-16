import { useId } from 'react';
import { Select } from '@smartleader/ui';
import { WEEKDAY_LABELS, describeWeekConfig } from '../logic/overview';
import type { WeekConfig } from '../logic/overview';
import styles from '../styles/settings.module.css';

interface SettingsWeekSectionProps {
  isV5: boolean;
  /** Rascunho · a aba só grava no contexto quando o rodapé Salvar é acionado. */
  value: WeekConfig;
  onChange: (next: WeekConfig) => void;
  /** Semana do GRÁFICO é da conta · o Administrador comum lê, não edita. */
  readOnly?: boolean;
}

/* Capitaliza só a primeira letra · os rótulos vivem em minúscula porque também
   aparecem no meio da frase da prévia ("vai de domingo a sábado"). */
const optionLabel = (label: string) => `${label.charAt(0).toUpperCase()}${label.slice(1)}`;

const START_OPTIONS = WEEKDAY_LABELS.map((label, day) => ({
  value: String(day),
  label: optionLabel(label),
}));

/**
 * Config global (Admin · Configurações) do **dia que abre a semana**.
 *
 * Antes a semana era um bloco fixo de 7 dias contado do início do ciclo · um ciclo que
 * abria numa quarta produzia "semanas" de quarta a terça, e o eixo dizia S3 para um
 * período que não é semana em lugar nenhum da empresa. Aqui a semana é de calendário, e
 * é este seletor que diz qual calendário.
 *
 * ⚠️ **Um controle só, e a semana tem sempre os sete dias.** Houve uma versão com
 * sábado e domingo desligáveis (19/08 a 15/09/2026): saiu porque semana de cinco dias
 * fazia o eixo do burn-up e o denominador da linha Referência medirem um calendário
 * diferente do que a empresa usa, e o ganho não pagava a confusão.
 *
 * ⚠️ **É configuração da CONTA, não da unidade** (15/09/2026). O eixo da Saúde do Ciclo
 * mede a média de OKRs organizacionais e é um só · com semanas diferentes por unidade, o
 * mesmo "S7" apontaria períodos diferentes conforme quem olha.
 *
 * ⚠️ **Este seletor também define o dia da cobrança do check-in** (decisão do PO,
 * 15/09/2026). Houve por algumas horas um segundo seletor só para a cobrança: saiu porque
 * as duas perguntas eram a mesma pergunta em roupas diferentes · a semana começa no dia em
 * que se cobra o que a semana anterior entregou. O padrão é segunda-feira: cobrar num
 * domingo não faz sentido para ninguém.
 *
 * Para o Administrador comum a seção vem em `readOnly` · ele precisa saber qual semana
 * está valendo (ela explica o gráfico que ele lê) sem poder mudá-la para a conta toda.
 */
export default function SettingsWeekSection({
  isV5,
  value,
  onChange,
  readOnly = false,
}: SettingsWeekSectionProps) {
  const weekConfig = value;
  const setWeekConfig = onChange;
  const startId = useId();
  const { fromLabel, toLabel } = describeWeekConfig(weekConfig);

  return (
    <section className={isV5 ? styles.settingRowStack : styles.sectionCard}>
      <div className={styles.masterText}>
        <h3 className={styles.masterTitle}>Semana do ciclo</h3>
        <p className={styles.masterHint}>
          Define em que dia a semana abre · vale para o eixo da Saúde do Ciclo, para os
          dias que o zoom da semana abre, para a linha Referência e para o dia em que a
          cobrança do check-in é enviada. A primeira semana do ciclo começa no primeiro dia
          dele e vai até o fechamento; a última termina no último dia do ciclo.
          {readOnly && ' Definido pelo Administrador da conta · o gráfico é um só para toda a organização.'}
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
            disabled={readOnly}
            onChange={day => setWeekConfig({ ...weekConfig, startsOn: Number(day) })}
            options={START_OPTIONS}
            triggerText={optionLabel(WEEKDAY_LABELS[weekConfig.startsOn])}
            ariaLabel="Dia em que a semana começa"
          />
        </div>
      </div>

      {/* A cobrança aparece aqui, e não numa seção própria, porque não é outra decisão ·
          é a consequência desta. Dizê-la junto evita que alguém procure um seletor que
          deliberadamente não existe. */}
      <p className={styles.weekPreview}>
        A semana vai de <strong>{fromLabel}</strong> a <strong>{toLabel}</strong> · a cobrança
        do check-in sai no primeiro dia dela (<strong>{fromLabel}</strong>)
      </p>
    </section>
  );
}
