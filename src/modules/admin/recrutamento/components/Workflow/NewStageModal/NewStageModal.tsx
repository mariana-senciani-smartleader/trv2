import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Icon, Input, RadioGroup, Select } from '@smartleader/ui';
import {
  WORKFLOW_STAGE_TYPES,
  createStageFromType,
  type RoteiroTopic,
  type WorkflowStage,
} from '../../../data/workflows';
import {
  addRoteiroTemplate,
  getRoteiroTemplate,
  updateRoteiroTemplate,
} from '../../../data/roteiro-templates';
import { useToast } from '../../../../../../hooks/useToast';
import { RoteiroBuilder } from './RoteiroBuilder';
import { ImportRoteiroModal, type ImportRoteiroResult } from './ImportRoteiroModal';
import styles from './NewStageModal.module.css';

/* Normaliza tópicos pra comparação de "modificado" · ignora ids, considera só
   título + textos de pergunta (com texto). */
function normalizeTopics(topics: RoteiroTopic[]): string {
  return JSON.stringify(
    topics.map((t) => ({
      title: t.title.trim(),
      questions: t.questions.map((q) => q.text.trim()).filter(Boolean),
    })),
  );
}

export interface NewStageModalProps {
  open: boolean;
  onClose: () => void;
  /** Adicionar/salvar etapa · cria (ou atualiza, em edição) a partir do nome +
     tipo + roteiro. */
  onConfirm: (stage: WorkflowStage) => void;
  /** Etapa em edição · quando presente, o modal abre pré-preenchido com o
     título "Editar etapa". */
  editingStage?: WorkflowStage | null;
}

/* Modos do roteiro · 'empty' = a escolha inicial (Criar com SIA / Importar /
   Novo roteiro) · 'manual' = o builder de 2 colunas (Tópicos + Perguntas). */
type RoteiroMode = 'empty' | 'manual';

/* Descobre o typeId pra pré-selecionar no Select da edição · usa o typeId
   salvo, senão tenta casar pelo label (description) ou pelo ícone. */
function deriveTypeId(stage: WorkflowStage): string {
  if (stage.typeId) return stage.typeId;
  const match = WORKFLOW_STAGE_TYPES.find(
    (t) => t.label === stage.description || t.iconName === stage.iconName,
  );
  return match?.id ?? '';
}

/* Modal "Nova etapa" · shell self-contained (Figma 57-9605 empty · 57-9674
   manual). Nome da etapa + Tipo da etapa no topo, roteiro abaixo.

   · empty · featured icon file-02 + 3 CTAs (Criar com SIA / Importar roteiro /
     Novo roteiro). "Novo roteiro" entra no builder manual.
   · manual · campos viram uma barra bg-primary com border-bottom + corpo
     bg-secondary com 2 colunas (Tópicos · empty state com "Novo tópico" /
     Perguntas · empty state). A criação de tópico/pergunta entra numa phase
     futura · aqui só o layout do empty state. */
export function NewStageModal({
  open,
  onClose,
  onConfirm,
  editingStage,
}: NewStageModalProps) {
  const { show: showToast } = useToast();
  const isEditing = editingStage != null;
  const [name, setName] = useState('');
  const [typeId, setTypeId] = useState('');
  const [roteiroMode, setRoteiroMode] = useState<RoteiroMode>('empty');
  const [topics, setTopics] = useState<RoteiroTopic[]>([]);
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [templateName, setTemplateName] = useState('');
  /* Importar roteiro · modal + origem do roteiro importado (null = do zero/edição). */
  const [importOpen, setImportOpen] = useState(false);
  const [roteiroSource, setRoteiroSource] = useState<{ id: string; name: string } | null>(null);
  /* Modal de escolha ao salvar etapa com roteiro importado e modificado. */
  const [saveChoiceOpen, setSaveChoiceOpen] = useState(false);
  const [saveChoiceMode, setSaveChoiceMode] = useState<'replace' | 'new'>('replace');
  const [newRoteiroName, setNewRoteiroName] = useState('');

  /* Init ao abrir · em edição, pré-preenche a partir da etapa (nome, tipo e
     roteiro · se já tem tópicos, abre direto no builder manual). */
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- init/reset do formulário a cada abertura, com pré-preenchimento a partir de editingStage · reação a mudança de prop
    setSaveTemplateOpen(false);
    setTemplateName('');
    setImportOpen(false);
    setRoteiroSource(null);
    setSaveChoiceOpen(false);
    setSaveChoiceMode('replace');
    setNewRoteiroName('');
    if (editingStage) {
      setName(editingStage.title);
      setTypeId(deriveTypeId(editingStage));
      const roteiro = editingStage.roteiro ?? [];
      setTopics(roteiro);
      setRoteiroMode(roteiro.length > 0 ? 'manual' : 'empty');
    } else {
      setName('');
      setTypeId('');
      setTopics([]);
      setRoteiroMode('empty');
    }
  }, [open, editingStage]);

  /* Escape fecha · primeiro o modal de template (se aberto), senão o principal. */
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      if (saveChoiceOpen) setSaveChoiceOpen(false);
      else if (importOpen) setImportOpen(false);
      else if (saveTemplateOpen) setSaveTemplateOpen(false);
      else onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, saveChoiceOpen, importOpen, saveTemplateOpen, onClose]);

  const typeOptions = useMemo(
    () => WORKFLOW_STAGE_TYPES.map((t) => ({ value: t.id, label: t.label })),
    [],
  );

  const canAdd = name.trim().length > 0 && typeId.length > 0;

  /* Roteiro foi importado E modificado · compara com o template de origem. */
  const isRoteiroDirty = useMemo(() => {
    if (!roteiroSource) return false;
    const tpl = getRoteiroTemplate(roteiroSource.id);
    if (!tpl) return false;
    return normalizeTopics(topics) !== normalizeTopics(tpl.topics);
  }, [roteiroSource, topics]);

  function commitStage() {
    const type = WORKFLOW_STAGE_TYPES.find((t) => t.id === typeId);
    if (!type || !name.trim()) return;
    const built = createStageFromType(name, type, topics);
    /* Em edição · preserva o id (e o estado fixed) da etapa original. */
    const stage = editingStage
      ? { ...built, id: editingStage.id, fixed: editingStage.fixed }
      : built;
    onConfirm(stage);
  }

  function handleAdd() {
    /* Roteiro importado e modificado · perguntar substituir vs novo antes de salvar. */
    if (isRoteiroDirty) {
      setSaveChoiceMode('replace');
      setNewRoteiroName('');
      setSaveChoiceOpen(true);
      return;
    }
    commitStage();
  }

  function handleImport(result: ImportRoteiroResult) {
    setTopics(result.topics);
    setRoteiroSource({ id: result.sourceId, name: result.sourceName });
    setRoteiroMode('manual');
    setImportOpen(false);
    showToast({ message: 'Roteiro importado', variant: 'success' });
  }

  function handleSaveChoiceConfirm() {
    if (!roteiroSource) return;
    if (saveChoiceMode === 'replace') {
      updateRoteiroTemplate(roteiroSource.id, topics);
      showToast({ message: 'Roteiro atualizado', variant: 'success' });
    } else {
      if (!newRoteiroName.trim()) return;
      addRoteiroTemplate(newRoteiroName, topics);
      showToast({ message: 'Roteiro salvo', variant: 'success' });
    }
    setSaveChoiceOpen(false);
    commitStage();
  }

  function handleSaveTemplate() {
    if (!templateName.trim()) return;
    /* Mock · a persistência real dos templates entra numa phase futura. */
    showToast({ message: 'Template salvo', variant: 'success' });
    setSaveTemplateOpen(false);
    setTemplateName('');
  }

  if (!open || typeof document === 'undefined') return null;

  const fields = (
    <div className={styles.fields}>
      <div className={styles.field}>
        <Input
          id="new-stage-name"
          label="Nome da etapa"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Bate papo com RH..."
        />
      </div>
      <div className={styles.field}>
        <Select
          id="new-stage-type"
          label="Tipo da etapa"
          required
          value={typeId}
          options={typeOptions}
          onChange={(v) => setTypeId(v)}
          placeholder="Selecione"
        />
      </div>
    </div>
  );

  return createPortal(
    <>
      <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Nova etapa"
      >
        <header className={styles.header}>
          <span className={styles.title}>
            {isEditing ? 'Editar etapa' : 'Nova etapa'}
          </span>
          <span className={styles.subtitle}>Configure a etapa abaixo</span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Fechar"
          >
            <Icon name="x-close" size={24} />
          </button>
        </header>

        <div className={styles.body} data-mode={roteiroMode}>
          {roteiroMode === 'empty' ? (
            <>
              <div className={styles.fieldsPlain}>{fields}</div>

              {/* Roteiro · escolha (visual · só "Novo roteiro" tem ação). */}
              <div className={styles.roteiro}>
                <span className={styles.featuredIcon} aria-hidden="true">
                  <Icon name="file-02" size={24} />
                </span>
                <div className={styles.roteiroText}>
                  <p className={styles.roteiroTitle}>Configure seu roteiro</p>
                  <p className={styles.roteiroSub}>
                    Crie um roteiro do zero, importe um roteiro existente, ou peça
                    para a SIA criar um roteiro para você!
                  </p>
                </div>
                <div className={styles.roteiroActions}>
                  <Button
                    variant="secondary"
                    iconLeading={<Icon name="star-06" size={20} />}
                  >
                    Criar com SIA
                  </Button>
                  <Button
                    variant="secondary"
                    iconLeading={<Icon name="download-01" size={20} />}
                    onClick={() => setImportOpen(true)}
                  >
                    Importar roteiro
                  </Button>
                  <Button
                    variant="primary"
                    iconLeading={<Icon name="plus" size={20} />}
                    onClick={() => {
                      setRoteiroSource(null);
                      setRoteiroMode('manual');
                    }}
                  >
                    Novo roteiro
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className={styles.fieldsBar}>{fields}</div>

              {/* Builder · 2 colunas (Tópicos + Perguntas) · topics controlado
                 pelo modal (footer precisa saber se há tópicos). */}
              <RoteiroBuilder topics={topics} setTopics={setTopics} />
            </>
          )}
        </div>

        <footer className={styles.footer}>
          {roteiroMode === 'manual' && (
            <Button
              variant="secondary"
              iconLeading={<Icon name="save-01" size={20} />}
              disabled={topics.length === 0}
              onClick={() => setSaveTemplateOpen(true)}
            >
              Salvar roteiro como template
            </Button>
          )}
          <div className={styles.footerRight}>
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              iconLeading={<Icon name={isEditing ? 'check' : 'plus'} size={20} />}
              disabled={!canAdd}
              onClick={handleAdd}
            >
              {isEditing ? 'Salvar etapa' : 'Adicionar etapa'}
            </Button>
          </div>
        </footer>
      </div>
      </div>

      {/* Modal "Salvar roteiro como template" · own-overlay acima do principal. */}
      {saveTemplateOpen && (
        <div
          className={styles.templateOverlay}
          onClick={() => setSaveTemplateOpen(false)}
          role="presentation"
        >
          <div
            className={styles.templateModal}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Salvar roteiro como template"
          >
            <div className={styles.templateText}>
              <h3 className={styles.templateTitle}>Salvar roteiro como template</h3>
              <p className={styles.templateSub}>
                Dê um nome ao template para reutilizá-lo em outras etapas.
              </p>
            </div>
            <Input
              id="roteiro-template-name"
              label="Nome do template"
              required
              value={templateName}
              autoFocus
              placeholder="Ex: Roteiro de entrevista cultural..."
              onChange={(e) => setTemplateName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSaveTemplate();
                }
              }}
            />
            <div className={styles.templateActions}>
              <Button variant="secondary" onClick={() => setSaveTemplateOpen(false)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                iconLeading={<Icon name="save-01" size={20} />}
                disabled={!templateName.trim()}
                onClick={handleSaveTemplate}
              >
                Salvar template
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal "Importar roteiro" (Figma 117-16468) · own-overlay acima do principal. */}
      <ImportRoteiroModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
      />

      {/* Modal de escolha · roteiro importado e modificado → substituir vs novo. */}
      {saveChoiceOpen && roteiroSource && (
        <div
          className={styles.templateOverlay}
          onClick={() => setSaveChoiceOpen(false)}
          role="presentation"
        >
          <div
            className={styles.templateModal}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Salvar alterações no roteiro"
          >
            <div className={styles.templateText}>
              <h3 className={styles.templateTitle}>Salvar alterações no roteiro</h3>
              <p className={styles.templateSub}>
                Você modificou o roteiro "{roteiroSource.name}". Como deseja salvar?
              </p>
            </div>
            <RadioGroup
              name="save-roteiro-choice"
              type="card"
              value={saveChoiceMode}
              onChange={(v) => {
                if (v === 'replace' || v === 'new') setSaveChoiceMode(v);
              }}
              options={[
                {
                  value: 'replace',
                  label: `Substituir "${roteiroSource.name}"`,
                  description: 'Atualiza o roteiro importado com as suas mudanças',
                },
                {
                  value: 'new',
                  label: 'Salvar como novo roteiro',
                  description: 'Mantém o original e cria um novo a partir das mudanças',
                },
              ]}
            />
            {saveChoiceMode === 'new' && (
              <Input
                id="new-roteiro-name"
                label="Nome do novo roteiro"
                required
                value={newRoteiroName}
                autoFocus
                placeholder="Ex: Roteiro de entrevista técnica..."
                onChange={(e) => setNewRoteiroName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveChoiceConfirm();
                  }
                }}
              />
            )}
            <div className={styles.templateActions}>
              <Button variant="secondary" onClick={() => setSaveChoiceOpen(false)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                iconLeading={<Icon name="check" size={20} />}
                disabled={saveChoiceMode === 'new' && !newRoteiroName.trim()}
                onClick={handleSaveChoiceConfirm}
              >
                {saveChoiceMode === 'replace' ? 'Substituir roteiro' : 'Salvar roteiro'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
