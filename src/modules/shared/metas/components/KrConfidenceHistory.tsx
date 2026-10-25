import { Icon } from '@smartleader/ui';
import { useState } from 'react';
import type { KrConfidence } from '../types';
import { formatDateBR } from '../logic/format';
import ConfidencePill from './ConfidencePill';
import krStyles from '../styles/kr.module.css';
import styles from '../styles/confidence.module.css';

interface KrConfidenceHistoryProps {
  /** Entradas do log · MAIS RECENTE PRIMEIRO (ordem em que vêm do KR). */
  entries: KrConfidence[];
  /** Quando presente, a pill de cada entrada vira botão de edição daquela entrada.
   *  Ausente = histórico só de leitura (sem permissão ou ciclo bloqueado). */
  onEdit?: (entry: KrConfidence) => void;
}

/**
 * Confiança do KR no detalhe · mostra só a VIGENTE; as anteriores abrem pela pill de
 * contagem ao lado do rótulo (mesmo padrão do "N sub-KRs" da árvore). O detalhe do KR
 * já é uma tela densa e a pergunta do dia a dia é "como está agora" · a trilha é
 * consulta pontual, não leitura padrão.
 *
 * Cada linha tem a anatomia do histórico de check-in (e as mesmas classes de
 * `kr.module.css`), pra os dois blocos lerem como uma coisa só: colapsada mostra
 * chevron · pill do nível · quem declarou · quando; expandida revela a justificativa.
 */
export default function KrConfidenceHistory({ entries, onEdit }: KrConfidenceHistoryProps) {
  const [current, ...previous] = entries;
  const [showPrevious, setShowPrevious] = useState(false);

  if (!current) return null;

  return (
    <div className={styles.detailBlock}>
      <div className={styles.blockHeader}>
        <span className={krStyles.historyFieldLabel}>Nível de confiança</span>
        {/* Pill só com 2+ declarações · com uma só não há o que expandir. */}
        {entries.length > 1 && (
          <button
            type="button"
            className={`${styles.countToggle} ${showPrevious ? styles.countToggleOpen : ''}`.trim()}
            onClick={() => setShowPrevious(prev => !prev)}
            aria-expanded={showPrevious}
            aria-label={
              showPrevious
                ? 'Ocultar níveis de confiança anteriores'
                : 'Ver níveis de confiança anteriores'
            }
          >
            <Icon name="speedometer-01" size={11} strokeWidth={2} aria-hidden="true" />
            {/* Sempre plural · a pill só existe com 2+ declarações. */}
            {entries.length} declarados
            <Icon name="chevron-down"
              size={11}
              strokeWidth={2}
              className={styles.countToggleChevron}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div className={krStyles.historyList}>
        <ConfidenceHistoryItem entry={current} onEdit={onEdit} />
        {showPrevious &&
          previous.map(entry => (
            <ConfidenceHistoryItem key={entry.id} entry={entry} onEdit={onEdit} />
          ))}
      </div>
    </div>
  );
}

function ConfidenceHistoryItem({
  entry,
  onEdit,
}: {
  entry: KrConfidence;
  onEdit?: (entry: KrConfidence) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const toggle = () => setExpanded(prev => !prev);

  return (
    <div
      className={`${krStyles.historyItemRich} ${expanded ? krStyles.historyItemOpen : ''}`.trim()}
    >
      {/* Div com role=button (não `<button>`): a pill de edição é um botão e
          botão dentro de botão é HTML inválido. Mesmo padrão da linha do KR. */}
      <div
        role="button"
        tabIndex={0}
        className={krStyles.historyItemToggle}
        aria-expanded={expanded}
        onClick={toggle}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggle();
          }
        }}
      >
        <Icon name="chevron-down" size={12} className={krStyles.historyItemChevron} aria-hidden="true" />
        <ConfidencePill
          confidence={entry}
          onClick={onEdit ? () => onEdit(entry) : undefined}
        />
        <span className={krStyles.historySource} title={entry.declaredBy}>
          {entry.declaredBy}
        </span>
        <span className={krStyles.historyItemMeta}>
          <span className={krStyles.historyDate}>
            {formatDateBR(entry.declaredAt)}
            {entry.editedAt ? ' · editado' : ''}
          </span>
        </span>
      </div>

      {expanded && (
        <div className={krStyles.historyItemBody}>
          <div className={krStyles.historyField}>
            <span className={krStyles.historyFieldLabel}>Justificativa</span>
            <span
              className={`${krStyles.historyObsText} ${
                entry.justification ? '' : krStyles.historyObsEmpty
              }`.trim()}
            >
              {entry.justification ?? 'Sem justificativa.'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
