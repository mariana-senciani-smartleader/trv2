import { useState } from 'react';
import { Type } from 'lucide-react';
import { Button, Input, Modal } from '@smartleader/ui';
import type { KeyResult, KRType } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { currentUserName, isAllAccessView } from '../../logic/visibility';
import { collaboratorSector } from '../../logic/collaborators';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import MetasSelect from '../MetasSelect';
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
}

const TYPE_OPTIONS = [
  { value: 'growth', label: 'Crescimento' },
  { value: 'reduction', label: 'Redução' },
] as const;

function KrFormBody({
  okrId,
  editing,
  onSaved,
  onClose,
  onCancel,
}: {
  okrId: string;
  editing: KeyResult | null;
  onSaved?: () => void;
  onClose: () => void;
  /** Cancelar · abre a confirmação de descarte (não fecha direto). */
  onCancel: () => void;
}) {
  const { addKR, updateKR, krs } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  // KR pai desdobrado (tem filhos ativos) · métrica/valores/tipo/unidade passam a
  // ser calculados a partir dos filhos e ficam TRAVADOS para edição direta
  // (card OKR V2 · Decomposição de KR · PRD §11 "edição direta do pai é bloqueada").
  const isDecomposedParent =
    editing != null && krs.some(k => k.active && k.parentKrId === editing.id);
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
  const [error, setError] = useState<string | null>(null);

  // Valor inicial obrigatório, mas aceita 0 · valida preenchimento (string não
  // vazia), não falsy. Setor não é campo: herda do responsável ao salvar.
  const isValid =
    title.trim() && responsible.trim() && initialValue.trim() && targetValue.trim();

  const handleSave = () => {
    if (!isValid) return;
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
    };
    if (editing) {
      updateKR(editing.id, data);
    } else {
      addKR({ okrId, ...data });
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

      {isDecomposedParent && (
        <div className={formStyles.formInfoBanner} role="status">
          Este KR foi desdobrado em KRs filhos · o tipo, a unidade e os valores são
          calculados automaticamente a partir dos filhos e não podem ser editados aqui.
          O check-in também passa a ocorrer nos filhos.
        </div>
      )}

      <div className={formStyles.formGrid2}>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>
            Tipo <span className={formStyles.requiredMark}>*</span>
          </span>
          <MetasSelect
            value={type}
            onChange={v => setType(v as KRType)}
            options={TYPE_OPTIONS.map(o => ({ value: o.value, label: o.label }))}
            disabled={isDecomposedParent}
          />
        </div>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>
            Unidade de medida <span className={formStyles.requiredMark}>*</span>
          </span>
          <UnitSelect value={unit} onChange={setUnit} disabled={isDecomposedParent} />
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
          disabled={isDecomposedParent}
        />
        <Input
          label="Valor final"
          required
          {...unitInputAddons(unit)}
          type="number"
          value={targetValue}
          onChange={e => setTargetValue(e.target.value)}
          onFocus={selectOnFocus}
          disabled={isDecomposedParent}
        />
      </div>

      <div className={isV5 ? formStyles.formActionsSpread : formStyles.formActions}>
        <Button variant="secondary" size="md" onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="primary" size="md" disabled={!isValid} onClick={handleSave}>
          Salvar
        </Button>
      </div>
    </div>
  );
}

export default function KrFormModal({
  open,
  onClose,
  okrId,
  editing,
  onSaved,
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
