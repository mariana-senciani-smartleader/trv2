import { useState, useMemo } from 'react';
import { Modal, Button, Icon } from '@smartleader/ui';
import { ArrowUp, ArrowDown, Plus, Settings2, X } from 'lucide-react';
import type { ProcessDraft } from '../SmartboardingContext';
import type { ItemConfig } from '../../../shared/onboarding/types';
import { useSmartboarding } from '../useSmartboarding';
import { ProcessItemPicker } from './ProcessItemPicker';
import { ItemEditorModal } from '../items/ItemEditorModal';
import { SignatureConfigEditor } from '../items/configs/SignatureConfigEditor';
import {
  MultiSelectField,
  type MultiSelectOption,
} from '../shared/MultiSelectField';
import {
  CONTRACT_TYPE_IDS,
  CONTRACT_TYPE_LABELS,
  iconOf,
  isContractType,
  seedSignatureConfig,
} from '../data';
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
        assignedContractTypes: existing.assignedContractTypes
          ? [...existing.assignedContractTypes]
          : [],
        itemIds: [...existing.itemIds],
        itemConfigs: existing.itemConfigs ? { ...existing.itemConfigs } : undefined,
        enabled: existing.enabled,
      };
    }
    return {
      name: '',
      description: '',
      assignedRoles: [],
      assignedContractTypes: [],
      itemIds: [],
      itemConfigs: undefined,
      enabled: true,
    };
  });
  const [pickerOpen, setPickerOpen] = useState(false);
  /* itemId do item de assinatura sendo configurado (sub-modal) · null = fechado. */
  const [signItemId, setSignItemId] = useState<string | null>(null);
  /* itemId em edição inline pelo ItemEditorModal · null = fechado. */
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const nameEmpty = form.name.trim() === '';
  const canSave = !nameEmpty;

  /* Opções derivadas pros MultiSelectFields · roles (free-list expandida com
     '*' como "todos") e tipos de contrato (lista canônica com labels DS). */
  const roleOptions = useMemo<MultiSelectOption[]>(
    () => [
      ...SUGGESTED_ROLES.map((r) => ({ value: r, label: r })),
      { value: '*', label: 'todos' },
    ],
    [],
  );
  const contractTypeOptions = useMemo<MultiSelectOption[]>(
    () =>
      CONTRACT_TYPE_IDS.map((ct) => ({
        value: ct,
        label: CONTRACT_TYPE_LABELS[ct],
      })),
    [],
  );

  const orderedItems = useMemo(() => {
    return form.itemIds
      .map((id) => state.items.find((i) => i.id === id))
      .filter((i): i is NonNullable<typeof i> => Boolean(i));
  }, [form.itemIds, state.items]);

  const signItem =
    signItemId !== null
      ? state.items.find((i) => i.id === signItemId)
      : undefined;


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
    setForm((prev) => {
      /* Prune config órfão ao remover o item do processo. */
      const itemConfigs = prev.itemConfigs
        ? Object.fromEntries(
            Object.entries(prev.itemConfigs).filter(([key]) => key !== id),
          )
        : undefined;
      return {
        ...prev,
        itemIds: prev.itemIds.filter((iid) => iid !== id),
        itemConfigs,
      };
    });
  }

  function handleAddItems(ids: string[]) {
    setForm((prev) => {
      /* Append apenas ids ainda não presentes (evita duplicata). */
      const additions = ids.filter((id) => !prev.itemIds.includes(id));
      return { ...prev, itemIds: [...prev.itemIds, ...additions] };
    });
    setPickerOpen(false);
  }

  /* Abre o sub-modal de config de assinatura · semeia o envelope default na
     1ª vez (o item é só o tipo; o envelope vive no processo). */
  function openSignConfig(itemId: string) {
    setForm((prev) => {
      if (prev.itemConfigs?.[itemId]) return prev;
      return {
        ...prev,
        itemConfigs: { ...prev.itemConfigs, [itemId]: seedSignatureConfig() },
      };
    });
    setSignItemId(itemId);
  }

  function patchSignConfig(itemId: string, config: ItemConfig) {
    setForm((prev) => ({
      ...prev,
      itemConfigs: { ...prev.itemConfigs, [itemId]: config },
    }));
  }

  function handleSave() {
    if (!canSave) return;
    const payload: ProcessDraft = {
      name: form.name.trim(),
      description: form.description?.trim() || undefined,
      assignedRoles: form.assignedRoles,
      assignedContractTypes: form.assignedContractTypes,
      itemIds: form.itemIds,
      itemConfigs: form.itemConfigs,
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
        open
        onClose={onClose}
        title={isNew ? 'Novo processo' : existing?.name ?? 'Editar processo'}
        subtitle="Defina nome, cargos atendidos e a sequência de itens do fluxo"
        size="xl"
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
        <div className={styles.processForm}>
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

          <div
            className={styles.scopeGroup}
            role="group"
            aria-labelledby="scope-group-title"
          >
            <div className={styles.scopeHeader}>
              <span id="scope-group-title" className={styles.scopeTitle}>
                Quem recebe este processo
              </span>
              <span className={styles.scopeHint}>
                Filtre por cargo e/ou tipo de contrato. Deixando um item
                vazio, ele vira universal. Exemplo: marcando &ldquo;Diretor&rdquo;
                e &ldquo;CLT&rdquo;, só diretores CLT entram neste processo.
              </span>
            </div>

            <MultiSelectField
              id="process-roles"
              label="Cargos"
              options={roleOptions}
              value={form.assignedRoles}
              onChange={(next) =>
                setForm((p) => ({ ...p, assignedRoles: next }))
              }
              placeholder="Selecione um ou mais cargos"
            />

            <MultiSelectField
              id="process-contract-types"
              label="Tipos de contrato"
              options={contractTypeOptions}
              value={form.assignedContractTypes ?? []}
              onChange={(next) =>
                setForm((p) => ({
                  ...p,
                  assignedContractTypes: next.filter(isContractType),
                }))
              }
              placeholder="Selecione um ou mais tipos de vínculo"
            />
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
                    <button
                      type="button"
                      className={styles.itemEditTrigger}
                      onClick={() => setEditingItemId(item.id)}
                      aria-label={`Editar ${item.name}`}
                    >
                      <span className={styles.itemIndex}>{idx + 1}</span>
                      <span className={styles.itemIcon} aria-hidden="true">
                        <Icon name={iconOf(item.kind)} variant="duo" size={16} />
                      </span>
                      <span className={styles.itemName}>{item.name}</span>
                    </button>
                    <span className={styles.itemActions}>
                      {item.kind === 'digital-signature' && (
                        <button
                          type="button"
                          className={`${styles.itemConfigBtn} ${
                            form.itemConfigs?.[item.id] ? styles.itemConfigBtnSet : ''
                          }`}
                          onClick={() => openSignConfig(item.id)}
                          aria-label={`Configurar assinatura · ${item.name}`}
                          title="Configurar envelope de assinatura"
                        >
                          <Settings2 size={13} strokeWidth={2.2} />
                        </button>
                      )}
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
                    </span>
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

        </div>
      </Modal>

      <ProcessItemPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onConfirm={handleAddItems}
        excludedIds={form.itemIds}
      />

      {signItemId !== null && (
        <Modal
          open
          onClose={() => setSignItemId(null)}
          title="Configurar assinatura"
          subtitle={
            signItem
              ? `Envelope deste processo · ${signItem.name}`
              : 'Documentos e signatários deste processo'
          }
          size="xl"
          maxHeight="85vh"
          actions={
            <Button variant="primary" onClick={() => setSignItemId(null)}>
              Concluir
            </Button>
          }
        >
          <SignatureConfigEditor
            config={form.itemConfigs?.[signItemId]}
            onChange={(c) => patchSignConfig(signItemId, c)}
          />
        </Modal>
      )}

      <ItemEditorModal
        itemId={editingItemId}
        onClose={() => setEditingItemId(null)}
      />
    </>
  );
}
