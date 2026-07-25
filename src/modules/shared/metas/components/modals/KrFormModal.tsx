import { useId, useState } from 'react';
import { HelpCircle, Type } from 'lucide-react';
import { Button, Input, Modal, Select, Tooltip } from '@smartleader/ui';
import type { KeyResult, KRType } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import {
  currentUserName,
  isAllAccessView,
  isKrEditBlockedForViewer,
  personaForViewProfile,
} from '../../logic/visibility';
import { collaboratorSector } from '../../logic/collaborators';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import ResponsibleField from '../ResponsibleField';
import UnitSelect from '../UnitSelect';
import ConfirmDiscardModal from './ConfirmDiscardModal';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';



interface KrFormModalProps {
  open: boolean;
  onClose: () => void;
  okrId: string;
  editing?: KeyResult | null;
  /** V7 quick-add · chamado quando o Save persiste (antes do onClose). */
  onSaved?: () => void;
  /** Apresentação "Nova" (A/B) ativa · revela os controles Visibilidade restrita
   *  e Bloquear edição (só existem no experimento B). */
  novaPresentation?: boolean;
}

const TYPE_OPTIONS = [
  { value: 'growth', label: 'Crescimento' },
  { value: 'reduction', label: 'Redução' },
] as const;

/** Hint de campo travado (unidade/tipo) · label + tooltip explicando o porquê. */
function FieldLockHint({ label, tooltip }: { label: string; tooltip: string }) {
  return (
    <span
      className={formStyles.fieldHint}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--sl-spacing-xxs)',
      }}
    >
      {label}
      <Tooltip text={tooltip} side="top">
        <HelpCircle
          size={13}
          aria-label="Por que este campo está travado"
          style={{ cursor: 'help', flexShrink: 0 }}
        />
      </Tooltip>
    </span>
  );
}

function KrFormBody({
  okrId,
  editing,
  onSaved,
  onClose,
  onCancel,
  novaPresentation,
}: {
  okrId: string;
  editing: KeyResult | null;
  onSaved?: () => void;
  onClose: () => void;
  /** Cancelar · abre a confirmação de descarte (não fecha direto). */
  onCancel: () => void;
  novaPresentation?: boolean;
}) {
  const { addKR, updateKR, deleteKR, krs, krEditRoles } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const typeId = useId();
  const [title, setTitle] = useState(editing?.title ?? '');
  // Admin abre sem responsável (precisa atribuir); demais perfis pré-preenchem
  // com quem executa a ação. Em edição/stub, o valor existente prevalece.
  const [responsible, setResponsible] = useState(
    editing?.responsible ?? (isAllAccessView(viewProfile) ? '' : currentUserName(viewProfile)),
  );
  const [initialValue, setInitialValue] = useState(
    editing ? String(editing.initialValue) : '',
  );
  const [targetValue, setTargetValue] = useState(
    editing ? String(editing.targetValue) : '',
  );
  const [unit, setUnit] = useState(editing?.unit ?? '');
  const [type, setType] = useState<KRType>(editing?.type ?? 'growth');
  const [editLocked, setEditLocked] = useState(editing?.editLocked ?? false);
  const [checkInLocked, setCheckInLocked] = useState(editing?.checkInLocked ?? false);
  const [error, setError] = useState<string | null>(null);
  const [confirmingTypeChange, setConfirmingTypeChange] = useState(false);

  // KR de origem desdobrado · tem sub-KRs ativos. Diferente da 1ª versão do card, o KR de origem
  // continua EDITÁVEL (ajuste de tipo/unidade/meta pra corrigir a decomposição).
  // Só o valor atual e o check-in seguem derivados dos sub-KRs (card OKR V2 ·
  // Decomposição de KR · edição do KR de origem).
  const children = editing ? krs.filter(k => k.active && k.parentKrId === editing.id) : [];
  const isDecomposedParent = children.length > 0;
  const childrenTargetSum = children.reduce((acc, c) => acc + c.targetValue, 0);
  // Mudar a unidade de medida depois que já existe check-in num sub-KR distorce os
  // valores já registrados (ex.: "5 unidades" viraria "5 reais") · card 86ahbgzaa /
  // alinhamento técnico. Um sub-KR com `lastCheckinDate` preenchido já recebeu check-in ·
  // basta um pra travar a unidade da decomposição.
  const decompositionHasCheckin = children.some(c => c.lastCheckinDate != null);
  // Um KR comum (sem sub-KRs) que já recebeu check-in direto corre o mesmo risco:
  // trocar a unidade OU o tipo (crescimento ↔ redução) depois distorce os valores
  // já registrados nos check-ins (ex.: "vendi 5 unidades" viraria "vendi 5 reais").
  // Trava ambos nesse caso · card 86ahbgzaa / alinhamento técnico.
  const ownHasCheckin = !isDecomposedParent && editing?.lastCheckinDate != null;
  const unitLocked = decompositionHasCheckin || ownHasCheckin;
  const typeLocked = ownHasCheckin;
  // Trocar o tipo (perfil) com sub-KRs existentes é destrutivo: os sub-KRs foram
  // criados sob outro perfil, então serão apagados (confirmação antes de salvar).
  const typeChanged = isDecomposedParent && editing != null && type !== editing.type;
  // Meta (valor final) do KR de origem é o teto da soma das metas dos sub-KRs · não pode
  // ficar abaixo dela. Não se aplica quando o tipo muda (os sub-KRs serão apagados).
  const parsedTarget = parseFloat(targetValue);
  const metaBelowChildren =
    isDecomposedParent &&
    !typeChanged &&
    targetValue.trim() !== '' &&
    Number.isFinite(parsedTarget) &&
    parsedTarget < childrenTargetSum;
  const unitSuffix = unit ? ` ${unit}` : '';
  const metaBelowChildrenError = metaBelowChildren
    ? `A meta (${parsedTarget}${unitSuffix}) está abaixo da soma das metas dos sub-KRs (${childrenTargetSum}${unitSuffix}). Ajuste os sub-KRs antes de reduzir a meta do KR de origem.`
    : null;

  // Valor inicial obrigatório, mas aceita 0 · valida preenchimento (string não
  // vazia), não falsy. Setor não é campo: herda do responsável ao salvar.
  const isValid =
    title.trim() && responsible.trim() && initialValue.trim() && targetValue.trim();

  const commitSave = () => {
    const initial = parseFloat(initialValue);
    const target = parseFloat(targetValue);
    const data = {
      title: title.trim(),
      responsible: responsible.trim(),
      // Setor do KR é sempre o do responsável (não é configurável no form).
      sector: collaboratorSector(responsible),
      initialValue: initial,
      targetValue: target,
      unit: unit || 'Unidades',
      type,
      editLocked,
      // "Quem marcou edita" · carimba a persona ao ATIVAR o bloqueio; se já estava
      // travado mantém o marcador original; ao desmarcar limpa. Admin → undefined (só-Admin).
      editLockedBy: editLocked
        ? editing?.editLocked
          ? editing.editLockedBy
          : personaForViewProfile(viewProfile) ?? undefined
        : undefined,
      // "Bloquear check-in" · controle admin-only · só o Admin faz check-in do KR.
      checkInLocked,
    };
    if (editing) {
      if (typeChanged) {
        // Perfil incompatível · apaga os sub-KRs e o KR de origem volta a ser KR independente
        // (sem histórico de check-in próprio · valor atual reseta pro inicial).
        children.forEach(c => deleteKR(c.id));
        updateKR(editing.id, { ...data, currentValue: initial, lastCheckinDate: undefined });
      } else {
        updateKR(editing.id, data);
        // Unidade do KR de origem propaga pros sub-KRs (eles ficam travados na unidade do KR de origem).
        if (isDecomposedParent && unit !== (editing.unit ?? '')) {
          children.forEach(c => updateKR(c.id, { unit: data.unit }));
        }
      }
    } else {
      // createdBy só na criação · persona de quem cria (undefined pra Admin).
      addKR({ okrId, ...data, createdBy: personaForViewProfile(viewProfile) ?? undefined });
    }
    onSaved?.();
    onClose();
  };

  const handleSave = () => {
    if (!isValid || metaBelowChildren) return;
    const initial = parseFloat(initialValue);
    const target = parseFloat(targetValue);
    // KR de Redução · a meta tem que ser menor que o ponto de partida.
    if (type === 'reduction' && target >= initial) {
      setError('Para KR de Redução, o Valor final deve ser menor que o Valor inicial');
      return;
    }
    setError(null);
    // Troca de tipo com sub-KRs · confirma o apagamento antes de persistir.
    if (typeChanged) {
      setConfirmingTypeChange(true);
      return;
    }
    commitSave();
  };

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
        {error && (
          <div className={formStyles.formErrorBanner} role="alert">
            {error}
          </div>
        )}
        <Input
          label="Nome"
          required
          iconLeading={<Type size={16} />}
          value={title}
          maxLength={200}
          onChange={e => setTitle(e.target.value)}
        />
        <ResponsibleField
          value={responsible}
          onChange={setResponsible}
          required
          alwaysVisible={isAllAccessView(viewProfile)}
        />

        {isV5 && <hr className={krStyles.detailDivider} />}

        <p className={formStyles.metricLabel}>Definição de métrica</p>

        {isDecomposedParent && (
          <div className={formStyles.formInfoBanner} role="status">
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--sl-spacing-xs)',
              }}
            >
              Este KR foi desdobrado em sub-KRs ·
              <Tooltip
                text="A soma dos sub-KRs deve ser igual à meta desse KR e o check-in ocorre nos sub-KRs."
                supportingText="Alterar o tipo remove os sub-KRs (perfil incompatível) e a meta não pode ficar abaixo da soma das metas dos sub-KRs."
                side="top"
              >
                <HelpCircle
                  size={14}
                  aria-label="Mais informações sobre a decomposição em sub-KRs"
                  style={{ cursor: 'help', flexShrink: 0 }}
                />
              </Tooltip>
            </span>
          </div>
        )}

        <div className={formStyles.formGrid2}>
          <div className={formStyles.formField}>
            <span className={formStyles.formLabel}>
              Tipo <span className={formStyles.requiredMark}>*</span>
            </span>
            <Select
              id={typeId}
              searchable={false}
              value={type}
              onChange={v => setType(v as KRType)}
              options={TYPE_OPTIONS.map(o => ({ value: o.value, label: o.label }))}
              disabled={typeLocked}
            />
            {typeLocked && (
              <FieldLockHint
                label="Tipo travado · já existe check-in registrado"
                tooltip="Alterar o tipo agora distorceria os valores já registrados nos check-ins."
              />
            )}
          </div>
          <div className={formStyles.formField}>
            <span className={formStyles.formLabel}>
              Unidade de medida <span className={formStyles.requiredMark}>*</span>
            </span>
            <UnitSelect value={unit} onChange={setUnit} disabled={unitLocked} />
            {unitLocked && (
              <FieldLockHint
                label="Unidade travada · já existe check-in registrado"
                tooltip="Alterar a unidade agora distorceria os valores já registrados nos check-ins."
              />
            )}
          </div>
        </div>

        <div className={formStyles.formGrid2}>
          <Input
            label="Valor inicial"
            required
            {...unitInputAddons(unit)}
            type="number"
            value={initialValue}
            onChange={e => setInitialValue(e.target.value)}
            onFocus={selectOnFocus}
          />
          <Input
            label="Valor final"
            required
            {...unitInputAddons(unit)}
            type="number"
            value={targetValue}
            onChange={e => setTargetValue(e.target.value)}
            onFocus={selectOnFocus}
          />
        </div>

        {metaBelowChildrenError && (
          <div className={formStyles.formErrorBanner} role="alert">
            {metaBelowChildrenError}
          </div>
        )}

        {/* Config global "Quem pode editar KR" · se o papel do viewer não pode
            editar, o checkbox não faz sentido pra ele · esconde. */}
        {novaPresentation && !isKrEditBlockedForViewer(viewProfile, krEditRoles) && (
          <>
            <hr className={krStyles.detailDivider} />
            {/* Bloquear edição à esquerda · Bloquear check-in (admin-only) à
                direita · inline no grid de 2 colunas. */}
            <div className={formStyles.formGrid2}>
              <label className={formStyles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={editLocked}
                  onChange={e => setEditLocked(e.target.checked)}
                />
                <span className={formStyles.checkboxText}>
                  <span className={formStyles.checkboxTitle}>Bloquear edição</span>
                  <span className={formStyles.checkboxHint}>
                    {isAllAccessView(viewProfile)
                      ? 'Apenas quem marcou e administradores poderão editar este KR'
                      : 'Apenas você e administradores poderão editar este KR'}
                  </span>
                </span>
              </label>
              {isAllAccessView(viewProfile) && (
                <label className={formStyles.checkboxRow}>
                  <input
                    type="checkbox"
                    checked={checkInLocked}
                    onChange={e => setCheckInLocked(e.target.checked)}
                  />
                  <span className={formStyles.checkboxText}>
                    <span className={formStyles.checkboxTitle}>Bloquear check-in</span>
                    <span className={formStyles.checkboxHint}>
                      Apenas administradores poderão fazer check-in deste KR
                    </span>
                  </span>
                </label>
              )}
            </div>
          </>
        )}

        <div className={isV5 ? formStyles.formActionsRight : formStyles.formActions}>
          <Button variant="secondary" size="md" onClick={onCancel}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={!isValid || metaBelowChildren}
            onClick={handleSave}
          >
            Salvar
          </Button>
        </div>
      </div>

      <Modal
        open={confirmingTypeChange}
        onClose={() => setConfirmingTypeChange(false)}
        dismissible={false}
        title="Alterar o tipo do KR?"
        size="sm"
        actions={
          <>
            <Button variant="secondary" size="md" onClick={() => setConfirmingTypeChange(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive-primary"
              size="md"
              onClick={() => {
                setConfirmingTypeChange(false);
                commitSave();
              }}
            >
              Alterar e apagar sub-KRs
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
          {children.length === 1
            ? 'O sub-KR será apagado porque tem perfil diferente do novo tipo.'
            : `Os ${children.length} sub-KRs serão apagados porque têm perfil diferente do novo tipo.`}{' '}
          Essa ação não pode ser desfeita.
        </p>
      </Modal>
    </>
  );
}

export default function KrFormModal({
  open,
  onClose,
  okrId,
  editing,
  onSaved,
  novaPresentation,
}: KrFormModalProps) {
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);

  const handleClose = () => {
    setConfirmingDiscard(false);
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        dismissible={false}
        closeButton={false}
        title={editing ? 'Editar KR' : 'Criar KR'}
        size={isV5 ? 'xl' : 'md'}
        maxHeight="viewport"
        className={isV5 ? krStyles.modalLargeV5 : undefined}
      >
        {open && (
          <KrFormBody
            key={editing?.id ?? `new-${okrId}`}
            okrId={okrId}
            editing={editing ?? null}
            onSaved={onSaved}
            onClose={onClose}
            onCancel={() => setConfirmingDiscard(true)}
            novaPresentation={novaPresentation}
          />
        )}
      </Modal>
      <ConfirmDiscardModal
        open={confirmingDiscard}
        onClose={() => setConfirmingDiscard(false)}
        onConfirm={handleClose}
      />
    </>
  );
}
