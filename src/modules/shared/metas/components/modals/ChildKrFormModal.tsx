import { useId, useState } from 'react';
import { Type } from 'lucide-react';
import { Button, Input, Modal, Select } from '@smartleader/ui';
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

interface ChildKrFormModalProps {
  open: boolean;
  onClose: () => void;
  parentKr: KeyResult;
  editing?: KeyResult | null;
  /** V7 quick-add · chamado quando o Save persiste (antes do onClose). */
  onSaved?: () => void;
  /** Apresentação "Nova" (A/B) ativa · revela o controle Bloquear edição
   *  (só existe no experimento B). */
  novaPresentation?: boolean;
}

const TYPE_OPTIONS = [
  { value: 'growth', label: 'Crescimento' },
  { value: 'reduction', label: 'Redução' },
] as const;

function ChildKrFormBody({
  parentKr,
  editing,
  onSaved,
  onClose,
  onCancel,
  novaPresentation,
}: {
  parentKr: KeyResult;
  editing: KeyResult | null;
  onSaved?: () => void;
  onClose: () => void;
  /** Cancelar · abre a confirmação de descarte (não fecha direto). */
  onCancel: () => void;
  novaPresentation?: boolean;
}) {
  const { addKR, updateKR, krs, krEditRoles } = useMetas();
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
  // sub-KR SEMPRE segue o perfil (crescimento/redução) e a unidade de medida
  // do KR de origem · campos travados (read-only) no form. A soma das metas dos sub-KRs
  // é comparada na unidade do pai, então divergir não faria sentido.
  const [unit, setUnit] = useState(parentKr.unit ?? '');
  const [type, setType] = useState<KRType>(parentKr.type);
  const [restricted, setRestricted] = useState(editing?.restricted ?? false);
  const [editLocked, setEditLocked] = useState(editing?.editLocked ?? false);
  const [checkInLocked, setCheckInLocked] = useState(editing?.checkInLocked ?? false);
  const [error, setError] = useState<string | null>(null);

  // Valor inicial obrigatório, mas aceita 0 · valida preenchimento, não falsy.
  const isValid =
    title.trim() && responsible.trim() && initialValue.trim() && targetValue.trim();

  // A meta do KR de origem é FIXA. Comparação da soma das metas dos sub-KRs (irmãos ativos
  // + este) contra a meta do pai (card OKR V2 · Decomposição de KR):
  //  - soma < meta do pai · aviso NÃO bloqueante (decomposição parcial/em progresso);
  //  - soma > meta do pai · BLOQUEIA salvar (não pode ultrapassar a meta do pai).
  const parsedTarget = parseFloat(targetValue);
  const siblingsTarget = krs
    .filter(k => k.active && k.parentKrId === parentKr.id && k.id !== editing?.id)
    .reduce((acc, k) => acc + k.targetValue, 0);
  const plannedSum = siblingsTarget + (Number.isFinite(parsedTarget) ? parsedTarget : 0);
  const remaining = parentKr.targetValue - plannedSum;
  const parentUnit = parentKr.unit ?? '';
  const exceedsParent = targetValue.trim() !== '' && remaining < 0;
  const sumShortWarning =
    targetValue.trim() !== '' && remaining > 0
      ? `A soma das metas dos filhos (${plannedSum} ${parentUnit}) ainda não completa a meta do KR de origem (${parentKr.targetValue} ${parentUnit}). Faltam ${remaining} ${parentUnit}. Você pode salvar assim mesmo.`
      : null;
  const sumExceedError = exceedsParent
    ? `A soma das metas dos filhos (${plannedSum} ${parentUnit}) excede a meta do KR de origem (${parentKr.targetValue} ${parentUnit}) em ${Math.abs(remaining)} ${parentUnit}. Ajuste os valores para não ultrapassar a meta do KR de origem.`
    : null;

  const handleSave = () => {
    if (!isValid || exceedsParent) return;
    const initial = parseFloat(initialValue);
    const target = parseFloat(targetValue);
    // KR de Redução · a meta tem que ser menor que o ponto de partida.
    if (type === 'reduction' && target >= initial) {
      setError('Para KR de Redução, o Valor final deve ser menor que o Valor inicial');
      return;
    }
    setError(null);
    const data = {
      title: title.trim(),
      responsible: responsible.trim(),
      // Setor do KR é sempre o do responsável (não é configurável no form).
      sector: collaboratorSector(responsible),
      initialValue: initial,
      targetValue: target,
      unit: unit || 'Unidades',
      type,
      restricted,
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
      updateKR(editing.id, data);
    } else {
      // createdBy só na criação · persona de quem cria (undefined pra Admin).
      addKR({
        okrId: parentKr.okrId,
        parentKrId: parentKr.id,
        ...data,
        createdBy: personaForViewProfile(viewProfile) ?? undefined,
      });
    }
    onSaved?.();
    onClose();
  };

  return (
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
            disabled
          />
        </div>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>
            Unidade de medida <span className={formStyles.requiredMark}>*</span>
          </span>
          <UnitSelect value={unit} onChange={setUnit} disabled />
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

      {sumExceedError && (
        <div className={formStyles.formErrorBanner} role="alert">
          {sumExceedError}
        </div>
      )}
      {sumShortWarning && (
        <div className={formStyles.formWarningBanner} role="status">
          {sumShortWarning}
        </div>
      )}

      <hr className={krStyles.detailDivider} />

      <div className={formStyles.formGrid2}>
        {/* Linha 1 · os dois "Bloquear" inline: edição à esquerda, check-in
            (admin-only) à direita. Visibilidade restrita cai pra linha seguinte.
            Quando um dos locks não renderiza, o grid reflui. */}
        {novaPresentation && !isKrEditBlockedForViewer(viewProfile, krEditRoles) && (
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
        )}

        {novaPresentation && isAllAccessView(viewProfile) && (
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

        <label className={formStyles.checkboxRow}>
          <input
            type="checkbox"
            checked={restricted}
            onChange={e => setRestricted(e.target.checked)}
          />
          <span className={formStyles.checkboxText}>
            <span className={formStyles.checkboxTitle}>Visibilidade restrita</span>
            <span className={formStyles.checkboxHint}>
              Apenas o responsável e gestores podem visualizar
            </span>
          </span>
        </label>
      </div>

      <div className={isV5 ? formStyles.formActionsRight : formStyles.formActions}>
        <Button variant="secondary" size="md" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          variant="primary"
          size="md"
          disabled={!isValid || exceedsParent}
          onClick={handleSave}
        >
          Salvar
        </Button>
      </div>
    </div>
  );
}

export default function ChildKrFormModal({
  open,
  onClose,
  parentKr,
  editing,
  onSaved,
  novaPresentation,
}: ChildKrFormModalProps) {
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
        title={editing ? 'Editar sub-KR' : 'Criar sub-KR'}
        size={isV5 ? 'xl' : 'md'}
        maxHeight="viewport"
        className={isV5 ? krStyles.modalLargeV5 : undefined}
      >
        {open && (
          <ChildKrFormBody
            key={editing?.id ?? `new-${parentKr.id}`}
            parentKr={parentKr}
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
