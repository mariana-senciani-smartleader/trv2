import { useMemo, useState } from 'react';
import { Button, Icon } from '@smartleader/ui';
import {
  getColaboradorById,
  getFilterDomains,
  MOCK_COLABORADORES,
} from '../data/mockColaboradores';
import type { Facilitador } from '../data/facilitadores-types';
import {
  FacilitadorPickerModal,
  type FilterCategory,
} from '../components/Facilitadores/FacilitadorPickerModal/FacilitadorPickerModal';
import { FacilitadoresTable } from '../components/Facilitadores/FacilitadoresTable/FacilitadoresTable';
import styles from './FacilitadoresStep.module.css';

export interface FacilitadoresStepProps {
  facilitadores: Facilitador[];
  onAdd: (ids: string[]) => void;
  onRemove: (ids: string[]) => void;
  /** Desfazer remoção · re-insere os removidos com etapas/posição. */
  onRestore: (items: { facilitador: Facilitador; index: number }[]) => void;
  onUpdateEtapas: (colaboradorId: string, etapas: string[]) => void;
}

/* Step 4 · Facilitadores · 2 estados:
   · empty (facilitadores.length === 0) · Featured icon + CTA pra abrir modal
   · populated (≥1) · FacilitadoresTable substituindo o empty state

   Desde Phase J · o modal só abre em stage 'picker' (via "+Adicionar
   facilitador"). Edição de etapas acontece via sidepanel inline na tabela
   (FacilitadorEtapasSidepanel) · não há mais entry direto pro stage 'etapas'
   do modal a partir do step. */
export function FacilitadoresStep({
  facilitadores,
  onAdd,
  onRemove,
  onRestore,
  onUpdateEtapas,
}: FacilitadoresStepProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const filterCategories = useMemo<FilterCategory[]>(() => {
    const domains = getFilterDomains();
    return [
      { id: 'hierarquia', label: 'Hierarquia', singular: 'hierarquia', options: domains.hierarquia },
      { id: 'lider', label: 'Líderes', singular: 'líder', options: domains.lider },
      { id: 'cargo', label: 'Cargos', singular: 'cargo', options: domains.cargo },
      { id: 'nivelCargo', label: 'Nível de cargo', singular: 'nível', options: domains.nivelCargo },
      { id: 'area', label: 'Áreas', singular: 'área', options: domains.area },
      { id: 'unidade', label: 'Unidades', singular: 'unidade', options: domains.unidade },
      { id: 'regional', label: 'Regionais', singular: 'regional', options: domains.regional },
      { id: 'diretoria', label: 'Diretorias', singular: 'diretoria', options: domains.diretoria },
      { id: 'celula', label: 'Células', singular: 'célula', options: domains.celula },
      { id: 'turno', label: 'Turnos', singular: 'turno', options: domains.turno },
      { id: 'tempoCasa', label: 'Tempo de casa', singular: 'tempo de casa', options: domains.tempoCasa },
      { id: 'tempoCargo', label: 'Tempo de cargo', singular: 'tempo de cargo', options: domains.tempoCargo },
    ];
  }, []);

  function openPicker() {
    setModalOpen(true);
  }

  const isEmpty = facilitadores.length === 0;

  return (
    <div className={styles.wrap}>
      {isEmpty ? (
        <section className={styles.emptyState} aria-labelledby="facilitadores-empty-title">
          <span className={styles.emptyIcon} aria-hidden="true">
            <Icon name="user-plus-01" size={24} />
          </span>
          <div className={styles.emptyText}>
            <h2 id="facilitadores-empty-title" className={styles.emptyTitle}>
              Selecione membros do seu time para te ajudar no recrutamento
            </h2>
            <p className={styles.emptySub}>
              Adicione colaboradores que você quer que te auxiliem no processo
              seletivo da vaga
            </p>
          </div>
          <Button
            variant="primary"
            iconLeading={<Icon name="plus" size={16} />}
            onClick={openPicker}
          >
            Adicionar facilitador
          </Button>
        </section>
      ) : (
        <FacilitadoresTable
          facilitadores={facilitadores}
          getColaborador={getColaboradorById}
          onAddFacilitador={openPicker}
          onUpdateEtapas={onUpdateEtapas}
          onRemove={onRemove}
          onRestore={onRestore}
        />
      )}

      <FacilitadorPickerModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        colaboradores={MOCK_COLABORADORES}
        filterCategories={filterCategories}
        facilitadores={facilitadores}
        getColaborador={getColaboradorById}
        onAdd={onAdd}
        onRemove={onRemove}
        onUpdateEtapas={onUpdateEtapas}
        initialStage="picker"
      />
    </div>
  );
}
