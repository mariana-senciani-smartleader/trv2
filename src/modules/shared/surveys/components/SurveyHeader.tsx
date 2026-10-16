import type { ReactNode } from 'react';
import { Badge, Button, Icon, Tabs } from '@smartleader/ui';
import styles from './SurveyHeader.module.css';

export interface SurveyHeaderTab {
  label: string;
  badge?: number;
}

interface SurveyHeaderProps {
  title: string;
  /** Selo do tipo ao lado do título (ex. "Pulse/Sentimentos"). */
  typeLabel: string;
  onBack: () => void;
  /** Botões à direita do título. */
  actions: ReactNode;
  /** Itens da linha de metadados · `SurveyMetaItem`. */
  meta: ReactNode;
  tabs: SurveyHeaderTab[];
  /** Rótulo da aba ativa. */
  activeTab: string;
  onTabChange: (label: string) => void;
}

/**
 * Cabeçalho da pesquisa · hero branco com voltar, título, selo do tipo, ações e
 * metadados, mais o cartão de abas. Serve a pesquisa ativa (Resultados) e a em
 * construção (construtor). Ver o comentário do CSS sobre por que não é o
 * `ModuleHeader` do DS direto.
 */
export function SurveyHeader({
  title,
  typeLabel,
  onBack,
  actions,
  meta,
  tabs,
  activeTab,
  onTabChange,
}: SurveyHeaderProps) {
  return (
    <>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.leading}>
            <Button
              variant="link-gray"
              size="sm"
              underline="hover"
              iconLeading={<Icon name="chevron-left" size={16} />}
              onClick={onBack}
            >
              Voltar para a lista de Pesquisas
            </Button>
          </div>

          <div className={styles.titleRow}>
            <h1 className={styles.title}>{title}</h1>
            <Badge type="pill-color" color="gray-blue" size="sm">
              {typeLabel}
            </Badge>
            <div className={styles.actions}>{actions}</div>
          </div>

          <dl className={styles.meta}>{meta}</dl>
        </div>
      </div>

      <div className={styles.tabsCard}>
        <div className={styles.tabsCardInner}>
          <Tabs items={tabs} value={activeTab} onChange={onTabChange} aria-label="Seções da pesquisa" />
        </div>
      </div>
    </>
  );
}

/** Um metadado rotulado da linha abaixo do título (Status, Cadência, Pulsos…). */
export function SurveyMetaItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.metaItem}>
      <dt className={styles.metaLabel}>{label}</dt>
      <dd className={styles.metaValue}>{children}</dd>
    </div>
  );
}

export interface SurveyTagMenuOption {
  id: string;
  label: string;
}

interface SurveyTagMenuProps {
  options: SurveyTagMenuOption[];
  selectedIds: readonly string[];
  onSelect: (id: string) => void;
}

/** Conteúdo dos dropdowns dos `Tag` da linha de metadados (pulsos, perguntas). */
export function SurveyTagMenu({ options, selectedIds, onSelect }: SurveyTagMenuProps) {
  return (
    <div className={styles.menu}>
      {options.map((option) => {
        const selected = selectedIds.includes(option.id);
        return (
          <button
            key={option.id}
            type="button"
            role="option"
            aria-selected={selected}
            className={styles.menuOption}
            onClick={() => onSelect(option.id)}
          >
            {option.label}
            {selected && (
              <span className={styles.menuCheck} aria-hidden="true">
                <Icon name="check" size={16} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
