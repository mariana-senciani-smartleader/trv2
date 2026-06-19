import { useEffect, useState } from 'react';
import type { Colaborador, Facilitador } from '../../../data/facilitadores-types';
import { EtapasDetailPanel } from './EtapasDetailPanel';
import { SelectedFacilitadoresTable } from './SelectedFacilitadoresTable';
import styles from './FacilitadorPickerModal.module.css';

export interface StageEtapasViewProps {
  facilitadores: Facilitador[];
  getColaborador: (id: string) => Colaborador | undefined;
  /** Pre-selected facilitator id (from "Editar etapas" action) · null=first. */
  preselectId?: string | null;
  /** Save handler · recebe Map<colaboradorId, etapas[]>. */
  onSaveEtapas: (etapasByFacilitator: Map<string, string[]>) => void;
}

const PAGE_SIZE = 10;

/* Stage 2 orchestrator · gerencia 2 modos de seleção:
   · focusedId · row clicada (single) · painel direito mostra single mode
   · selectedIds · checkboxes (bulk) · painel direito mostra bulk mode quando >0

   Quando bulk ativo (selectedIds.size > 0), o focus single é "suspenso" até
   user desclicar todos os checkboxes. Per Figma · stage 2 entry · primeiro
   facilitator é pre-focused.

   Removeção de facilitators NÃO acontece nesse stage · user volta pro stage
   1 (botão "Voltar" no footer) e remove pelo painel direito do picker. */
export function StageEtapasView({
  facilitadores,
  getColaborador,
  preselectId = null,
  onSaveEtapas,
}: StageEtapasViewProps) {
  const [focusedId, setFocusedId] = useState<string | null>(() =>
    preselectId ?? facilitadores[0]?.colaboradorId ?? null,
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);

  /* Se a lista mudar (remoção via stage 1), garante que focusedId continue
     válido. */
  useEffect(() => {
    if (facilitadores.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mantém focusedId/selectedIds válidos quando a lista muda (remoção via stage 1) · clamp de estado contra prop
      setFocusedId(null);
      setSelectedIds(new Set());
      return;
    }
    if (!facilitadores.some((f) => f.colaboradorId === focusedId)) {
      setFocusedId(facilitadores[0].colaboradorId);
    }
  }, [facilitadores, focusedId]);

  /* Lista de facilitators atualmente no painel direito:
     · bulk (selectedIds.size > 0) · todos os selectedIds
     · single (selectedIds.size === 0) · facilitator focado */
  const detailSelected: Facilitador[] = (() => {
    if (selectedIds.size > 0) {
      return facilitadores.filter((f) => selectedIds.has(f.colaboradorId));
    }
    if (focusedId) {
      const f = facilitadores.find((x) => x.colaboradorId === focusedId);
      return f ? [f] : [];
    }
    return [];
  })();

  function handleToggleSelect(id: string, next: boolean) {
    setSelectedIds((prev) => {
      const out = new Set(prev);
      if (next) out.add(id);
      else out.delete(id);
      return out;
    });
  }

  function handleSelectAllInPage(next: boolean) {
    const start = (page - 1) * PAGE_SIZE;
    const pageItems = facilitadores.slice(start, start + PAGE_SIZE);
    setSelectedIds((prev) => {
      const out = new Set(prev);
      for (const f of pageItems) {
        if (next) out.add(f.colaboradorId);
        else out.delete(f.colaboradorId);
      }
      return out;
    });
  }

  function handleFocusRow(id: string) {
    /* Click numa row · sempre switcha pra single mode com aquela row focada.
       Se estava em bulk (selectedIds.size > 0), limpa os checkboxes ·
       comportamento intuitivo · user clicou em alguém específico, ele quer
       editar SÓ aquela pessoa. */
    setSelectedIds(new Set());
    setFocusedId(id);
  }

  function handleSave(etapasByFacilitator: Map<string, string[]>) {
    onSaveEtapas(etapasByFacilitator);
    /* IMPORTANTE · NÃO limpa selection após save · per user feedback · o
       user quer poder togglar várias etapas em sequência sem precisar
       re-selecionar os checkboxes a cada toggle. */
  }

  return (
    <div className={styles.stageEtapasBody}>
      <SelectedFacilitadoresTable
        facilitadores={facilitadores}
        getColaborador={getColaborador}
        focusedId={selectedIds.size === 0 ? focusedId : null}
        onFocusRow={handleFocusRow}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onSelectAllInPage={handleSelectAllInPage}
        page={page}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
      <EtapasDetailPanel
        selected={detailSelected}
        getColaborador={getColaborador}
        onSaveImmediate={handleSave}
      />
    </div>
  );
}
