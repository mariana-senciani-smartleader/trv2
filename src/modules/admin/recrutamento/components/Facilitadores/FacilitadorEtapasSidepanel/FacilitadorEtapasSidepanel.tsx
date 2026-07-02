import { useEffect, useMemo, useState } from 'react';
import { Avatar, AvatarGroup, Button, Icon } from '@smartleader/ui';
import { ToggleField } from '../../NovaVaga/fields/ToggleField';
import type { Colaborador, Facilitador } from '../../../data/facilitadores-types';
import { FACILITADOR_ETAPAS } from '../../../data/facilitador-etapas';
import styles from './FacilitadorEtapasSidepanel.module.css';

export interface FacilitadorEtapasSidepanelProps {
  /** Facilitadores selecionados (1 = single, ≥2 = bulk). Vazio = sidepanel fecha. */
  selected: Facilitador[];
  getColaborador: (id: string) => Colaborador | undefined;
  /** Save · aplica etapas pra cada facilitator selecionado. */
  onSave: (etapas: string[]) => void;
  /** Cancel · descarta pending changes + fecha. */
  onCancel: () => void;
  /** Remove · destrutivo · remove selecionados. */
  onRemove: () => void;
  /** Notifica o parent quando o pending state está dirty (pra unsaved guard). */
  onDirtyChange: (isDirty: boolean) => void;
}

/* Sidepanel da Step 4 view (post-Concluir) · edição inline de etapas:
   · Single mode (1 selecionado) · avatar+name+role + 6 toggles
   · Bulk mode (≥2 selecionados) · AvatarGroup + "+N" + count + plural

   Toggle EDITS local pending state · só ao `Salvar` os changes são
   propagados pro state global via onSave. `Cancelar` descarta · `Remover`
   destrutivo (com confirmação no parent se necessário).

   Pending state é re-sincronizado quando `selected` muda (user troca row
   ou bulk selection) · isDirty volta false. */
export function FacilitadorEtapasSidepanel({
  selected,
  getColaborador,
  onSave,
  onCancel,
  onRemove,
  onDirtyChange,
}: FacilitadorEtapasSidepanelProps) {
  const isBulk = selected.length > 1;

  /* Estado inicial · union das etapas dos selecionados (matches EtapasDetailPanel
     do modal · privilegia "ver tudo"). */
  const initialEtapas = useMemo(() => {
    const out = new Set<string>();
    for (const f of selected) for (const e of f.etapas) out.add(e);
    return out;
  }, [selected]);

  const [pendingEtapas, setPendingEtapas] = useState<Set<string>>(initialEtapas);
  const [isDirty, setIsDirty] = useState(false);

  /* Re-sync quando selected muda · troca de row ou bulk selection altera
     o subject do sidepanel · pending volta pra union dos novos. */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-sync ao trocar o subject (initialEtapas muda em troca de row/bulk) · reset de estado por mudança de prop
    setPendingEtapas(initialEtapas);
    setIsDirty(false);
  }, [initialEtapas]);

  /* Notifica parent sobre dirty state · pra unsaved changes guard. */
  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  function handleToggle(etapaId: string, next: boolean) {
    setPendingEtapas((prev) => {
      const out = new Set(prev);
      if (next) out.add(etapaId);
      else out.delete(etapaId);
      return out;
    });
    setIsDirty(true);
  }

  /* Master toggle · "Todas as etapas". ON ⇒ todas as etapas no pending.
     OFF ⇒ pending vazio. Visualmente checked apenas quando TODAS estão
     marcadas (partial = OFF · matches comportamento intuitivo do user). */
  const isAllSelected = pendingEtapas.size === FACILITADOR_ETAPAS.length;

  function handleToggleAll(next: boolean) {
    setPendingEtapas(
      next ? new Set(FACILITADOR_ETAPAS.map((e) => e.id)) : new Set(),
    );
    setIsDirty(true);
  }

  function handleSaveClick() {
    onSave(Array.from(pendingEtapas));
    setIsDirty(false);
  }

  return (
    <aside className={styles.sidepanel} aria-label="Editar etapas do facilitador">
      <header className={styles.header}>
        {isBulk ? (
          <BulkHeader selected={selected} getColaborador={getColaborador} />
        ) : (
          <SingleHeader facilitador={selected[0]} getColaborador={getColaborador} />
        )}
      </header>

      <div className={styles.body}>
        <div className={styles.intro}>
          <p className={styles.introTitle}>
            {isBulk
              ? 'Etapas que estes facilitadores participarão'
              : 'Etapa que este facilitador participa'}
          </p>
          {isBulk && (
            <p className={styles.introSub}>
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
                checked={pendingEtapas.has(e.id)}
                onChange={(next) => handleToggle(e.id, next)}
              />
            </li>
          ))}
        </ul>
      </div>

      <footer className={styles.footer}>
        <Button
          variant="destructive-secondary"
          size="md"
          iconLeading={<Icon name="trash-01" size={20} />}
          onClick={onRemove}
        >
          Remover
        </Button>
        <div className={styles.footerRight}>
          <Button variant="secondary" size="md" onClick={onCancel}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="md"
            iconLeading={<Icon name="save-01" size={20} />}
            onClick={handleSaveClick}
            disabled={!isDirty}
          >
            Salvar
          </Button>
        </div>
      </footer>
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
    <div className={styles.singleHeader}>
      <Avatar size="sm" initials={c.avatarInitials} color={c.avatarColor} />
      <div className={styles.singleInfo}>
        <span className={styles.singleName}>{c.name}</span>
        <span className={styles.singleRole}>{c.role}</span>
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
    <div className={styles.bulkHeader}>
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
      <span className={styles.bulkCount}>{selected.length} selecionados</span>
    </div>
  );
}
