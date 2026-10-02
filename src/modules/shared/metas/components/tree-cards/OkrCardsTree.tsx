import { Globe } from 'lucide-react';
import type { KeyResult, OKR } from '../../types';
import TreeOkrCard from './TreeOkrCard';
import TreeKrRow from './TreeKrRow';
import styles from './tree-cards.module.css';

interface OkrCardsTreeProps {
  orgOkrs: OKR[];
  /** V7 · busca · KRs que casaram mas cujo OKR não virou card · achatados no topo. */
  searchFlatKrs: KeyResult[];
  cycleOkrs: OKR[];
  cycleKrs: KeyResult[];
  selectedKrIds: Set<string>;
  toggleKrSelection: (id: string) => void;
  isOkrVisible: (okr: OKR) => boolean;
  isKrVisible: (kr: KeyResult) => boolean;
  /** B (Nova) · KR preservado-removido que sai da árvore (fora da janela de 5s e
   *  sem o toggle "Mostrar encerrados"). Esconde só no RENDER · segue no cálculo. */
  isKrHidden?: (kr: KeyResult) => boolean;
  /** B (Nova) · KR preservado-removido na janela de saída · aplica fade antes de sumir. */
  isKrFading?: (krId: string) => boolean;
  /** B (Nova) · OKR que sai da árvore (excluído/encerrado) · esconde no RENDER fora da graça/toggle. */
  isOkrHidden?: (okr: OKR) => boolean;
  /** B (Nova) · OKR na janela de saída · aplica fade antes de sumir. */
  isOkrFading?: (okrId: string) => boolean;
  hasActiveSearch: boolean;
  onEditOkr: (okr: OKR) => void;
  onDeleteOkr: (okr: OKR) => void;
  onCloseOkr?: (okr: OKR) => void;
  onEditKr: (kr: KeyResult) => void;
  onDeleteKr: (kr: KeyResult) => void;
  onCloseKr?: (kr: KeyResult) => void;
  onEditChildKr: (kr: KeyResult) => void;
  onDeleteChildKr: (kr: KeyResult) => void;
  onCloseChildKr?: (kr: KeyResult) => void;
  onCreateKrFromInline?: (okrId: string, title: string) => void;
  onCreateChildKrFromInline?: (parentKrId: string, okrId: string, title: string) => void;
  onCreateTeamOkrFromInline?: (parentOkrId: string, cycleId: string, title: string) => void;
  onOpenKrDetail?: (kr: KeyResult) => void;
  onOpenOkrDetail?: (okr: OKR) => void;
  disabled?: boolean;
  onBlockedWrite?: () => void;
}

/**
 * Apresentação "Nova" (A/B) da árvore de OKR/KR · entry point. Consome os mesmos
 * dados/callbacks da árvore atual (V7) e renderiza no layout de cards do modelo
 * do PO. Só a apresentação muda · toolbar/modais/lógica permanecem na tab.
 */
export default function OkrCardsTree({
  orgOkrs,
  searchFlatKrs,
  cycleOkrs,
  cycleKrs,
  selectedKrIds,
  toggleKrSelection,
  isOkrVisible,
  isKrVisible,
  hasActiveSearch,
  onOpenKrDetail,
  ...rest
}: OkrCardsTreeProps) {
  const cardProps = {
    cycleOkrs,
    cycleKrs,
    selectedKrIds,
    toggleKrSelection,
    isOkrVisible,
    isKrVisible,
    onOpenKrDetail,
    ...rest,
  };

  // Esconde do RENDER os OKRs de Org que saíram (excluídos/encerrados) fora da
  // janela de graça e do toggle · seguem disponíveis pra graça/reveal.
  const visibleOrgOkrs = orgOkrs.filter(okr => !(rest.isOkrHidden?.(okr) ?? false));

  return (
    <div className={styles.tree}>
      <div className={styles.sectionTag}>
        <Globe size={15} strokeWidth={2} aria-hidden="true" />
        OKRs da Organização
        <span className={styles.sectionCount}>{visibleOrgOkrs.length}</span>
      </div>

      {visibleOrgOkrs.length === 0 && searchFlatKrs.length === 0 ? (
        <p className={styles.empty}>
          {hasActiveSearch
            ? 'Nenhum OKR encontrado para essa busca'
            : 'Nenhum OKR de organização neste ciclo'}
        </p>
      ) : (
        <>
          {visibleOrgOkrs.map(okr => (
            <TreeOkrCard key={okr.id} okr={okr} {...cardProps} />
          ))}
          {searchFlatKrs.map(kr => (
            <TreeKrRow
              key={kr.id}
              kr={kr}
              okrs={cycleOkrs}
              krs={cycleKrs}
              variant="kr"
              selectedKrIds={selectedKrIds}
              toggleKrSelection={toggleKrSelection}
              onEditKr={rest.onEditKr}
              onEditChildKr={rest.onEditChildKr}
              onDeleteKr={rest.onDeleteKr}
              onDeleteChildKr={rest.onDeleteChildKr}
              onCloseKr={rest.onCloseKr}
              onCloseChildKr={rest.onCloseChildKr}
              onCreateChildKrFromInline={rest.onCreateChildKrFromInline}
              onOpenKrDetail={onOpenKrDetail}
              isKrVisible={isKrVisible}
              isKrHidden={rest.isKrHidden}
              isKrFading={rest.isKrFading}
              disabled={rest.disabled}
              onBlockedWrite={rest.onBlockedWrite}
            />
          ))}
        </>
      )}
    </div>
  );
}
