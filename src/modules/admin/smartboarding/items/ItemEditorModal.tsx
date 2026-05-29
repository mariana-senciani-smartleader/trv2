import { useState, useMemo } from 'react';
import { Modal, Button } from '@smartleader/ui';
import type { ItemDraft } from '../SmartboardingContext';
import { useSmartboarding } from '../useSmartboarding';
import type {
  ItemGroup,
  ItemKind,
  ItemConfig,
} from '../../../shared/onboarding/types';
import {
  KIND_OPTIONS,
  GROUP_LABELS,
  KIND_LABELS,
  defaultConfigFor,
  kindUsesMedia,
  TITLE_MAX_CHARS,
  BODY_MAX_CHARS,
  NAME_MAX_CHARS,
} from '../data';
import { MediaPickerField } from '../shared/MediaPickerField';
import { ItemPreview } from '../shared/ItemPreview';
import { ChecklistConfigEditor } from './configs/ChecklistConfigEditor';
import { TrainingConfigEditor } from './configs/TrainingConfigEditor';
import { DocumentConfigEditor } from './configs/DocumentConfigEditor';
import { PersonalFieldsConfigEditor } from './configs/PersonalFieldsConfigEditor';
import styles from './ItemEditorModal.module.css';

interface ItemEditorModalProps {
  /* 'new' = criar novo item; string = editar existente; null = fechado */
  itemId: string | 'new' | null;
  onClose: () => void;
}

interface FormState {
  kind: ItemKind;
  group: ItemGroup;
  name: string;
  title: string;
  body: string;
  mediaUrl: string;
  config?: ItemConfig;
}

/* Wrapper · controla open/close. Body remonta via key={itemId} quando o
   admin troca de item editado · evita setState em useEffect (state inicial
   usa lazy init com o id atual). */
export function ItemEditorModal({ itemId, onClose }: ItemEditorModalProps) {
  if (itemId === null) {
    return (
      <Modal open={false} onClose={onClose} title="">
        <span />
      </Modal>
    );
  }
  return <ItemEditorModalBody key={itemId} itemId={itemId} onClose={onClose} />;
}

interface BodyProps {
  itemId: string | 'new';
  onClose: () => void;
}

function ItemEditorModalBody({ itemId, onClose }: BodyProps) {
  const { getItem, createItem, updateItem } = useSmartboarding();
  const isNew = itemId === 'new';
  const existing = !isNew ? getItem(itemId) : undefined;
  const isOfficial = existing?.isOfficial ?? false;

  const [form, setForm] = useState<FormState>(() => {
    if (existing) {
      return {
        kind: existing.kind,
        group: existing.group,
        name: existing.name,
        title: existing.title,
        body: existing.body ?? '',
        mediaUrl: existing.mediaUrl ?? '',
        config: existing.config,
      };
    }
    return {
      kind: 'document-upload',
      group: 'admissao-digital',
      name: '',
      title: '',
      body: '',
      mediaUrl: '',
      config: defaultConfigFor('document-upload'),
    };
  });

  const titleOver = form.title.length > TITLE_MAX_CHARS;
  const bodyOver = form.body.length > BODY_MAX_CHARS;
  const nameOver = form.name.length > NAME_MAX_CHARS;
  const nameEmpty = form.name.trim() === '';
  const titleEmpty = form.title.trim() === '';

  const canSave =
    !titleOver && !bodyOver && !nameOver && !nameEmpty && !titleEmpty;

  function handleKindChange(kind: ItemKind) {
    const opt = KIND_OPTIONS.find((o) => o.kind === kind);
    setForm((prev) => ({
      ...prev,
      kind,
      group: opt?.group ?? prev.group,
      config: defaultConfigFor(kind),
    }));
  }

  function handleSave() {
    if (!canSave) return;
    const payload: ItemDraft = {
      kind: form.kind,
      group: form.group,
      name: form.name.trim(),
      title: form.title.trim(),
      body: form.body.trim() || undefined,
      /* Só persiste mediaUrl pros kinds que renderizam vídeo · evita dado
         órfão em items que não usam mídia. */
      mediaUrl: kindUsesMedia(form.kind)
        ? form.mediaUrl.trim() || undefined
        : undefined,
      config: form.config,
    };
    if (isNew) {
      createItem(payload);
    } else {
      updateItem(itemId, payload);
    }
    onClose();
  }

  /* Lista de kinds disponíveis no select. Pra items oficiais, apenas o
     kind atual aparece (admin não pode trocar tipo de item oficial). */
  const kindChoices = useMemo(() => {
    if (isOfficial) {
      return [{ kind: form.kind, group: form.group }];
    }
    return KIND_OPTIONS;
  }, [isOfficial, form.kind, form.group]);

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? 'Novo item' : existing?.name ?? 'Editar item'}
      subtitle={
        isOfficial
          ? 'Item oficial · grupo e tipo são fixos · texto e mídia podem ser editados.'
          : 'Defina grupo, tipo e conteúdo · admin combina items em processos.'
      }
      size="xl"
      maxHeight="85vh"
      className={styles.wideModal}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            disabled={!canSave}
            onClick={handleSave}
          >
            {isNew ? 'Criar item' : 'Salvar item'}
          </Button>
        </>
      }
    >
      <div className={styles.layout}>
      <div className={styles.form}>
        <fieldset className={styles.row}>
          <legend className={styles.label}>Grupo</legend>
          <div className={styles.radioRow}>
            {(['admissao-digital', 'onboarding'] as ItemGroup[]).map((g) => (
              <label key={g} className={styles.radioPill}>
                <input
                  type="radio"
                  name="item-group"
                  value={g}
                  checked={form.group === g}
                  disabled={isOfficial}
                  onChange={() => setForm((p) => ({ ...p, group: g }))}
                />
                <span>{GROUP_LABELS[g]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className={styles.row}>
          <span className={styles.label}>Tipo</span>
          <select
            className={styles.input}
            value={form.kind}
            disabled={isOfficial}
            onChange={(e) => handleKindChange(e.target.value as ItemKind)}
          >
            {kindChoices.map((opt) => (
              <option key={opt.kind} value={opt.kind}>
                {KIND_LABELS[opt.kind] ?? opt.kind}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.row}>
          <span className={styles.label}>
            Nome interno (admin)
            <span className={styles.counter} data-over={nameOver}>
              {form.name.length}/{NAME_MAX_CHARS}
            </span>
          </span>
          <input
            type="text"
            className={styles.input}
            value={form.name}
            placeholder="Ex · CPF, Termo LGPD, Tour de TI"
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
        </label>

        <label className={styles.row}>
          <span className={styles.label}>
            Título (colaborador)
            <span className={styles.counter} data-over={titleOver}>
              {form.title.length}/{TITLE_MAX_CHARS}
            </span>
          </span>
          <input
            type="text"
            className={styles.input}
            value={form.title}
            placeholder="Ex · Envie seu *CPF*"
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          />
          <span className={styles.hint}>
            Use *palavra* pra destacar com gradient · ex · &quot;Envie seu *CPF*&quot;.
          </span>
        </label>

        <label className={styles.row}>
          <span className={styles.label}>
            Instrução ao Colaborador
            <span className={styles.counter} data-over={bodyOver}>
              {form.body.length}/{BODY_MAX_CHARS}
            </span>
          </span>
          <textarea
            className={styles.textarea}
            value={form.body}
            rows={4}
            placeholder="Tire foto frente e verso · use boa iluminação"
            onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
          />
        </label>

        {kindUsesMedia(form.kind) && (
          <div className={styles.row}>
            <span className={styles.label}>Vídeo do step</span>
            <MediaPickerField
              value={form.mediaUrl}
              onChange={(v) => setForm((p) => ({ ...p, mediaUrl: v }))}
            />
            <span className={styles.hint}>
              Cole link de YouTube, Vimeo ou MP4 · ou envie um arquivo do
              computador (vale só nesta sessão até conectarmos servidor de mídia).
            </span>
          </div>
        )}

        {form.kind === 'document-upload' && (
          <DocumentConfigEditor
            config={form.config}
            onChange={(c) => setForm((p) => ({ ...p, config: c }))}
          />
        )}
        {form.kind === 'checklist' && (
          <ChecklistConfigEditor
            config={form.config}
            onChange={(c) => setForm((p) => ({ ...p, config: c }))}
          />
        )}
        {form.kind === 'training' && (
          <TrainingConfigEditor
            config={form.config}
            onChange={(c) => setForm((p) => ({ ...p, config: c }))}
          />
        )}
        {form.kind === 'personal-fields' && (
          <PersonalFieldsConfigEditor
            config={form.config}
            onChange={(c) => setForm((p) => ({ ...p, config: c }))}
          />
        )}
      </div>

      <div className={styles.previewCol}>
        <ItemPreview
          kindLabel={KIND_LABELS[form.kind] ?? form.kind}
          title={form.title}
          body={form.body}
          mediaUrl={form.mediaUrl}
          showMedia={kindUsesMedia(form.kind)}
        />
      </div>
      </div>
    </Modal>
  );
}
