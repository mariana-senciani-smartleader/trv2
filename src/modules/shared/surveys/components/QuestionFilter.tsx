import { useState } from 'react';
import { Checkbox, Icon, Popover, Tag } from '@smartleader/ui';
import styles from './QuestionFilter.module.css';

export interface QuestionFilterOption {
  value: string;
  label: string;
}

/** A badge do campo mostra a contagem, nunca o texto da pergunta (que estoura o campo). */
function selectionSummary(count: number): string {
  return count === 1 ? '1 selecionado' : `${count} selecionados`;
}

interface QuestionFilterProps {
  id: string;
  options: QuestionFilterOption[];
  value: string[];
  onChange: (values: string[]) => void;
  /** Texto do campo vazio · padrão "Todas as perguntas". */
  placeholder?: string;
  /** Nome do filtro pro leitor de tela · padrão "Filtrar por pergunta". */
  filterLabel?: string;
  /** Nome do grupo de opções · padrão "Perguntas". */
  groupLabel?: string;
  /** Rótulo do marcar todos · padrão "Selecionar todas". */
  selectAllLabel?: string;
}

/**
 * Filtro de perguntas do relatório (e de responsáveis no plano de ação, com os
 * rótulos trocados por props) · campo com UMA badge de contagem ("1 selecionado",
 * "2 selecionados") e painel com checkboxes que fica aberto pra marcar várias.
 *
 * Não é o `MultiSelect` do DS: ele desenha um chip por item com o texto inteiro da
 * opção, e com pergunta longa o chip estoura o campo. Composto com `Popover`,
 * `Checkbox` e `Tag` do DS · proposta do modo de contagem no pacote em
 * `.sml-ui-pending/2026-10-06-multiselect-count-summary.md`.
 */
export function QuestionFilter({
  id,
  options,
  value,
  onChange,
  placeholder = 'Todas as perguntas',
  filterLabel = 'Filtrar por pergunta',
  groupLabel = 'Perguntas',
  selectAllLabel = 'Selecionar todas',
}: QuestionFilterProps) {
  const [open, setOpen] = useState(false);
  const count = value.length;
  const allSelected = options.length > 0 && count === options.length;

  const toggle = (optionValue: string) =>
    onChange(value.includes(optionValue) ? value.filter((item) => item !== optionValue) : [...value, optionValue]);
  const toggleAll = () => onChange(allSelected ? [] : options.map((option) => option.value));

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      placement="bottom-start"
      stretchTrigger
      maxWidth={360}
      trigger={
        <button
          id={id}
          type="button"
          className={styles.trigger}
          data-open={open || undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={count > 0 ? `${filterLabel}, ${selectionSummary(count)}` : filterLabel}
        >
          {count > 0 ? (
            <Tag size="sm" color="brand">
              {selectionSummary(count)}
            </Tag>
          ) : (
            <span className={styles.placeholder}>{placeholder}</span>
          )}
          <span className={styles.chevron} aria-hidden="true">
            <Icon name="chevron-down" size={16} />
          </span>
        </button>
      }
    >
      <div className={styles.menu} role="group" aria-label={groupLabel}>
        <Checkbox
          size="md"
          checked={allSelected}
          indeterminate={count > 0 && !allSelected}
          onChange={toggleAll}
        >
          {selectAllLabel}
        </Checkbox>
        <div className={styles.divider} aria-hidden="true" />
        {options.map((option) => (
          <Checkbox
            key={option.value}
            size="md"
            checked={value.includes(option.value)}
            onChange={() => toggle(option.value)}
          >
            {option.label}
          </Checkbox>
        ))}
      </div>
    </Popover>
  );
}
