import { useState } from 'react';
import { Icon, Input, Popover } from '@smartleader/ui';
import styles from '../styles/monthPicker.module.css';

const MONTHS_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];
const MONTHS_LONG = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

/** Ordena mês de anos diferentes com uma conta só · evita comparar Date por partes. */
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

interface MonthPickerProps {
  id: string;
  label: string;
  required?: boolean;
  /** Mês escolhido · `edge` decide se a data commitada é o 1º ou o último dia dele. */
  value: Date | null;
  onChange: (date: Date) => void;
  /** Primeiro mês elegível (inclusive). Os anteriores aparecem, em cinza. */
  minMonth?: Date;
  /** `start` commita o dia 1 do mês; `end`, o último dia. */
  edge: 'start' | 'end';
  placeholder?: string;
}

/**
 * Seletor de MÊS · grade de doze meses com navegação por ano.
 *
 * Existe porque a pergunta do ciclo nunca foi "que dia?", e sim "que mês?": o
 * ciclo cobre meses inteiros (dia 1 ao último), então um calendário de 42 dias
 * oferecia 41 respostas erradas. Aqui o mês é a unidade, e a regra de meses
 * redondos deixa de depender de validação ou de dia desabilitado · ela é
 * estrutural, porque a célula commita a borda certa do mês (`edge`).
 *
 * Os três estados são a leitura inteira do controle, sem legenda:
 * **cinza** = mês já coberto pelo ciclo anterior, **azul claro** = disponível,
 * **azul cheio** = escolhido. Mês bloqueado continua VISÍVEL e navegável de
 * propósito · esconder o passado não explica por que ele não serve.
 *
 * Substituiu o `MetasPeriodPicker` (443 linhas, portal à mão) e depois o
 * `DatePicker` do DS, que resolve data única mas não tem granularidade de mês nem
 * como pintar a faixa. Daqui pro DS só falta embalagem: o painel é o `Popover` do
 * pacote (portal, click-outside, Esc e posicionamento) e o campo é o `Input`,
 * então o que mora aqui é a grade.
 *
 * ⚠️ **É interino.** A capacidade certa é PERÍODO no DS (intervalo + granularidade
 * de mês), proposta em `.sml-ui-pending/2026-10-26-date-range-picker.md`. Houve uma
 * versão local de intervalo num campo só, com faixa entre as bordas · descartada em
 * 26/10/2026 por decisão do PO: melhor um campo simples aqui e o intervalo feito
 * uma vez no pacote do que um range picker próprio que ninguém mais herda.
 */
export default function MonthPicker({
  id,
  label,
  required,
  value,
  onChange,
  minMonth,
  edge,
  placeholder = 'Selecione o mês',
}: MonthPickerProps) {
  const [open, setOpen] = useState(false);
  /* O ano da vista nasce no do valor, ou no do primeiro mês elegível · abrir em
     2026 quando o ciclo só pode começar em 2027 custaria uma navegação à toa. */
  const [year, setYear] = useState(
    () => (value ?? minMonth ?? new Date()).getFullYear(),
  );

  const minIdx = minMonth ? monthIndex(minMonth) : null;

  const commit = (month: number) => {
    onChange(edge === 'start' ? new Date(year, month, 1) : new Date(year, month + 1, 0));
    setOpen(false);
  };

  const texto = value
    ? `${MONTHS_LONG[value.getMonth()]} de ${value.getFullYear()}`
    : '';

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      placement="bottom-start"
      stretchTrigger
      className={styles.panel}
      trigger={
        <Input
          id={id}
          label={label}
          required={required}
          readOnly
          value={texto}
          placeholder={placeholder}
          iconTrailing={<Icon name="calendar" size={16} />}
          style={{ cursor: 'pointer' }}
        />
      }
    >
      <div className={styles.header}>
        <button
          type="button"
          className={styles.navBtn}
          aria-label="Ano anterior"
          onClick={() => setYear(y => y - 1)}
        >
          <Icon name="chevron-left" size={16} />
        </button>
        <span className={styles.year}>{year}</span>
        <button
          type="button"
          className={styles.navBtn}
          aria-label="Próximo ano"
          onClick={() => setYear(y => y + 1)}
        >
          <Icon name="chevron-right" size={16} />
        </button>
      </div>

      <div className={styles.grid} role="group" aria-label={`Meses de ${year}`}>
        {MONTHS_SHORT.map((rotulo, mes) => {
          const idx = year * 12 + mes;
          const bloqueado = minIdx !== null && idx < minIdx;
          const escolhido =
            !!value && value.getFullYear() === year && value.getMonth() === mes;
          const classe = [
            styles.month,
            escolhido ? styles.monthSelected : bloqueado ? styles.monthBlocked : styles.monthEligible,
          ].join(' ');
          return (
            <button
              key={mes}
              type="button"
              className={classe}
              disabled={bloqueado}
              aria-pressed={escolhido}
              aria-label={`${MONTHS_LONG[mes]} de ${year}${bloqueado ? ' · indisponível' : ''}`}
              onClick={() => commit(mes)}
            >
              {rotulo}
            </button>
          );
        })}
      </div>
    </Popover>
  );
}
