import { useMemo } from 'react';
import { Avatar, AvatarGroup, Icon } from '@smartleader/ui';
import { ToggleField } from '../../NovaVaga/fields/ToggleField';
import type { Colaborador, Facilitador } from '../../../data/facilitadores-types';
import { FACILITADOR_ETAPAS } from '../../../data/facilitador-etapas';
import styles from './FacilitadorPickerModal.module.css';

export interface EtapasDetailPanelProps {
  /** Facilitadores selecionados pra editar etapas. 1 = single, ≥2 = bulk. */
  selected: Facilitador[];
  /** Resolver id → Colaborador. */
  getColaborador: (id: string) => Colaborador | undefined;
  /** Aplica etapas em massa · chamado IMEDIATAMENTE a cada toggle (sem
     Salvar/Cancelar) · recebe Map<colaboradorId, etapas[]>. */
  onSaveImmediate: (etapasByFacilitator: Map<string, string[]>) => void;
}

/* Painel direito do stage 2 · 2 modos baseados em `selected.length`.

   Single (1) · avatar + name + role + título singular + toggles refletindo
   estado atual do facilitator. Toggle aplica IMEDIATAMENTE no state global
   (sem botão Salvar).

   Bulk (≥2) · AvatarGroup + count + título plural + toggles com estado
   = união (ON se qualquer um tem). Toggle aplica IMEDIATAMENTE em TODOS
   os selecionados.

   Decisão · sem footer com Remover/Cancelar/Salvar (per user request) ·
   removeção individual via 3-dot menu da tabela · removeção em massa via
   BulkActionPanel quando checkbox múltiplo. Toggle = save direto.

   `dirtySet` pattern removido · agora cada toggle gera onSaveImmediate
   imediato refletindo a mudança em todos os selecionados. */
export function EtapasDetailPanel({
  selected,
  getColaborador,
  onSaveImmediate,
}: EtapasDetailPanelProps) {
  const isBulk = selected.length > 1;
  const isEmpty = selected.length === 0;

  /* Estado dos toggles · derivado dos `selected` em tempo real:
     · single · etapas[] do único facilitator
     · bulk · UNION das etapas (toggle ON se pelo menos 1 tem) */
  const toggleState = useMemo<Set<string>>(() => {
    if (selected.length === 0) return new Set();
    const union = new Set<string>();
    for (const f of selected) for (const e of f.etapas) union.add(e);
    return union;
  }, [selected]);

  if (isEmpty) {
    return (
      <aside className={styles.detailPanel} aria-label="Detalhes do facilitador">
        <div className={styles.detailEmpty}>
          <span className={styles.detailEmptyIcon} aria-hidden="true">
            <Icon name="user-square" size={20} />
          </span>
          <p className={styles.detailEmptyTitle}>Nenhum facilitador selecionado</p>
          <p className={styles.detailEmptySub}>
            Clique numa linha da tabela para configurar as etapas que ele
            participa
          </p>
        </div>
      </aside>
    );
  }

  /* Toggle handler · aplica a etapa em TODOS os selecionados imediatamente.
     Pra cada facilitator, parte do estado atual e adiciona/remove a etapa. */
  function handleToggle(etapaId: string, next: boolean) {
    const result = new Map<string, string[]>();
    for (const f of selected) {
      const currentSet = new Set(f.etapas);
      if (next) currentSet.add(etapaId);
      else currentSet.delete(etapaId);
      result.set(f.colaboradorId, Array.from(currentSet));
    }
    onSaveImmediate(result);
  }

  /* Master toggle · ON ⇒ aplica TODAS as etapas em todos os selecionados ·
     OFF ⇒ limpa todas as etapas em todos. Checked apenas quando o union
     (toggleState) já cobre todas as etapas. */
  const isAllSelected = toggleState.size === FACILITADOR_ETAPAS.length;

  function handleToggleAll(next: boolean) {
    const newEtapas = next ? FACILITADOR_ETAPAS.map((e) => e.id) : [];
    const result = new Map<string, string[]>();
    for (const f of selected) {
      result.set(f.colaboradorId, newEtapas);
    }
    onSaveImmediate(result);
  }

  return (
    <aside className={styles.detailPanel} aria-label="Detalhes do facilitador">
      <header className={styles.detailHeader}>
        {isBulk ? (
          <BulkHeader selected={selected} getColaborador={getColaborador} />
        ) : (
          <SingleHeader facilitador={selected[0]} getColaborador={getColaborador} />
        )}
      </header>

      <div className={styles.detailBody}>
        <div className={styles.detailIntro}>
          <p className={styles.detailIntroTitle}>
            {isBulk
              ? 'Etapas que estes facilitadores participarão'
              : 'Etapa que este facilitador participa'}
          </p>
          {isBulk && (
            <p className={styles.detailIntroSub}>
              Selecione quais etapas os facilitadores selecionados vão participar
            </p>
          )}
        </div>

        <ul className={styles.toggleList} role="list">
          <li className={styles.masterItem}>
            <ToggleField
              label="Todas as etapas"
              checked={isAllSelected}
              onChange={handleToggleAll}
            />
          </li>
          {FACILITADOR_ETAPAS.map((e) => (
            <li key={e.id}>
              <ToggleField
                label={e.label}
                checked={toggleState.has(e.id)}
                onChange={(next) => handleToggle(e.id, next)}
              />
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

/* ─── Single mode header ─────────────────────────────────────── */

interface SingleHeaderProps {
  facilitador: Facilitador;
  getColaborador: (id: string) => Colaborador | undefined;
}

function SingleHeader({ facilitador, getColaborador }: SingleHeaderProps) {
  const c = getColaborador(facilitador.colaboradorId);
  if (!c) return null;
  return (
    <div className={styles.detailSingleHeader}>
      <Avatar size="sm" initials={c.avatarInitials} color={c.avatarColor} />
      <div className={styles.detailSingleInfo}>
        <span className={styles.detailSingleName}>{c.name}</span>
        <span className={styles.detailSingleRole}>{c.role}</span>
      </div>
    </div>
  );
}

/* ─── Bulk mode header ────────────────────────────────────────── */

interface BulkHeaderProps {
  selected: Facilitador[];
  getColaborador: (id: string) => Colaborador | undefined;
}

function BulkHeader({ selected, getColaborador }: BulkHeaderProps) {
  const avatars = selected
    .map((f) => getColaborador(f.colaboradorId))
    .filter((c): c is Colaborador => c != null)
    .slice(0, 3);
  const extra = Math.max(0, selected.length - avatars.length);

  return (
    <div className={styles.detailBulkHeader}>
      <AvatarGroup size="sm">
        {avatars.map((c) => (
          <Avatar
            key={c.id}
            size="sm"
            initials={c.avatarInitials}
            color={c.avatarColor}
          />
        ))}
        {extra > 0 && <Avatar size="sm" initials={`+${extra}`} />}
      </AvatarGroup>
      <span className={styles.detailBulkCount}>
        {selected.length} selecionados
      </span>
    </div>
  );
}
