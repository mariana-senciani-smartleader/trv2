import { useState, useMemo } from 'react';
import { Modal, Button, Icon } from '@smartleader/ui';
import { X, ArrowUp, ArrowDown, Plus } from 'lucide-react';
import type { ProcessDraft } from '../SmartboardingContext';
import { useSmartboarding } from '../useSmartboarding';
import { ProcessItemPicker } from './ProcessItemPicker';
import { iconOf } from '../data';
import styles from './ProcessEditorModal.module.css';
import editorStyles from '../items/ItemEditorModal.module.css';

interface ProcessEditorModalProps {
  processId: string | 'new' | null;
  onClose: () => void;
}

const SUGGESTED_ROLES = [
  'vendedor',
  'sdr',
  'gerente',
  'coordenador',
  'analista',
  'estagiario',
  'aprendiz',
  'lider',
];

/* Wrapper · remonta o body via key={processId} quando admin troca de
   processo editado · evita setState em useEffect (state usa lazy init). */
export function ProcessEditorModal({
  processId,
  onClose,
}: ProcessEditorModalProps) {
  if (processId === null) return null;
  return (
    <ProcessEditorModalBody
      key={processId}
      processId={processId}
      onClose={onClose}
    />
  );
}

interface BodyProps {
  processId: string | 'new';
  onClose: () => void;
}

function ProcessEditorModalBody({ processId, onClose }: BodyProps) {
  const { draft: state, getProcess, createProcess, updateProcess } = useSmartboarding();
  const isNew = processId === 'new';
  const existing = !isNew ? getProcess(processId) : undefined;

  const [form, setForm] = useState<ProcessDraft>(() => {
    if (existing) {
      return {
        name: existing.name,
        description: existing.description ?? '',
        assignedRoles: [...existing.assignedRoles],
        itemIds: [...existing.itemIds],
        enabled: existing.enabled,
      };
    }
    return {
      name: '',
      description: '',
      assignedRoles: [],
      itemIds: [],
      enabled: true,
    };
  });
  const [roleInput, setRoleInput] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  const nameEmpty = form.name.trim() === '';
  const canSave = !nameEmpty;

  const orderedItems = useMemo(() => {
    return form.itemIds
      .map((id) => state.items.find((i) => i.id === id))
      .filter((i): i is NonNullable<typeof i> => Boolean(i));
  }, [form.itemIds, state.items]);

  function addRole(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (form.assignedRoles.includes(trimmed)) return;
    setForm((prev) => ({
      ...prev,
      assignedRoles: [...prev.assignedRoles, trimmed],
    }));
    setRoleInput('');
  }

  function removeRole(role: string) {
    setForm((prev) => ({
      ...prev,
      assignedRoles: prev.assignedRoles.filter((r) => r !== role),
    }));
  }

  function moveItem(idx: number, dir: -1 | 1) {
    setForm((prev) => {
      const next = [...prev.itemIds];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, itemIds: next };
    });
  }

  function removeItem(id: string) {
    setForm((prev) => ({
      ...prev,
      itemIds: prev.itemIds.filter((iid) => iid !== id),
    }));
  }

  function handleAddItems(ids: string[]) {
    setForm((prev) => {
      /* Append apenas ids ainda não presentes (evita duplicata). */
      const additions = ids.filter((id) => !prev.itemIds.includes(id));
      return { ...prev, itemIds: [...prev.itemIds, ...additions] };
    });
    setPickerOpen(false);
  }

  function handleSave() {
    if (!canSave) return;
    const payload: ProcessDraft = {
      name: form.name.trim(),
      description: form.description?.trim() || undefined,
      assignedRoles: form.assignedRoles,
      itemIds: form.itemIds,
      enabled: form.enabled,
    };
    if (isNew) {
      createProcess(payload);
    } else {
      updateProcess(processId, payload);
    }
    onClose();
  }

  return (
    <>
      <Modal
        open={!pickerOpen}
        onClose={onClose}
        title={isNew ? 'Novo processo' : existing?.name ?? 'Editar processo'}
        subtitle="Defina nome, cargos atendidos e a sequência de itens do fluxo"
        size="lg"
        maxHeight="85vh"
        actions={
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" disabled={!canSave} onClick={handleSave}>
              {isNew ? 'Criar processo' : 'Salvar processo'}
            </Button>
          </>
        }
      >
        <div className={editorStyles.form}>
          <label className={editorStyles.row}>
            <span className={editorStyles.label}>Nome</span>
            <input
              type="text"
              className={editorStyles.input}
              value={form.name}
              placeholder="Ex · Vendedores Inside Sales"
              onChange={(e) =>
                setForm((p) => ({ ...p, name: e.target.value }))
              }
            />
          </label>

          <label className={editorStyles.row}>
            <span className={editorStyles.label}>Descrição</span>
            <input
              type="text"
              className={editorStyles.input}
              value={form.description ?? ''}
              placeholder="Onboarding com sales academy + ICP"
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </label>

          <div className={editorStyles.row}>
            <span className={editorStyles.label}>
              Roles que recebem este processo
            </span>
            <div className={styles.roleEditor}>
              <div className={styles.roleChips}>
                {form.assignedRoles.length === 0 && (
                  <span className={styles.roleHint}>
                    Sem roles · adicione ou use &quot;*&quot; pra universal.
                  </span>
                )}
                {form.assignedRoles.map((role) => (
                  <span key={role} className={styles.roleChip}>
                    {role === '*' ? 'todos' : role}
                    <button
                      type="button"
                      onClick={() => removeRole(role)}
                      aria-label={`Remover ${role}`}
                    >
                      <X size={12} strokeWidth={2.6} />
                    </button>
                  </span>
                ))}
              </div>
              <div className={styles.roleInputRow}>
                <input
                  type="text"
                  className={editorStyles.input}
                  list="role-suggestions"
                  value={roleInput}
                  placeholder="Digite um role · vendedor, gerente, * ..."
                  onChange={(e) => setRoleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addRole(roleInput);
                    }
                  }}
                />
                <datalist id="role-suggestions">
                  {SUGGESTED_ROLES.map((r) => (
                    <option key={r} value={r} />
                  ))}
                </datalist>
                <Button
                  variant="secondary"
                  size="sm"
                  iconLeading={<Plus size={14} strokeWidth={2.4} />}
                  onClick={() => addRole(roleInput)}
                >
                  Adicionar
                </Button>
              </div>
            </div>
          </div>

          <div className={editorStyles.row}>
            <span className={editorStyles.label}>
              Itens do processo
              <span className={styles.itemCount}>
                {form.itemIds.length} {form.itemIds.length === 1 ? 'item' : 'items'}
              </span>
            </span>
            {orderedItems.length === 0 ? (
              <div className={styles.itemsEmpty}>
                Nenhum item adicionado ainda · use &quot;Adicionar item&quot; pra montar a sequência.
              </div>
            ) : (
              <ul className={styles.itemList}>
                {orderedItems.map((item, idx) => (
                  <li key={item.id} className={styles.itemRow}>
                    <span className={styles.itemIndex}>{idx + 1}</span>
                    <span className={styles.itemIcon} aria-hidden="true">
                      <Icon name={iconOf(item.kind)} variant="duo" size={16} />
                    </span>
                    <span className={styles.itemName}>{item.name}</span>
                    <span className={styles.itemOrderBtns}>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Subir item"
                      >
                        <ArrowUp size={12} strokeWidth={2.4} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === orderedItems.length - 1}
                        aria-label="Descer item"
                      >
                        <ArrowDown size={12} strokeWidth={2.4} />
                      </button>
                    </span>
                    <button
                      type="button"
                      className={styles.itemRemove}
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remover ${item.name}`}
                    >
                      <X size={14} strokeWidth={2.4} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className={styles.addItemBtn}
              onClick={() => setPickerOpen(true)}
            >
              <Plus size={14} strokeWidth={2.4} />
              Adicionar item do catálogo
            </button>
          </div>

          <label className={styles.enabledRow}>
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) =>
                setForm((p) => ({ ...p, enabled: e.target.checked }))
              }
            />
            <span>Habilitado</span>
            <span className={styles.enabledHint}>
              Desativado · o processo não é aplicado a novos colaboradores.
            </span>
          </label>
        </div>
      </Modal>

      <ProcessItemPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onConfirm={handleAddItems}
        excludedIds={form.itemIds}
      />
    </>
  );
}
