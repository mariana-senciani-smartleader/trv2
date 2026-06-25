import { useState } from 'react';
import { Type } from 'lucide-react';
import { Button, Input, Modal } from '@smartleader/ui';
import type { KeyResult, KRType } from '../../types';
import { SECTORS } from '../../logic/constants';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { currentUserName, currentUserSector } from '../../logic/visibility';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import MetasSelect from '../MetasSelect';
import ResponsibleSelect from '../ResponsibleSelect';
import UnitSelect from '../UnitSelect';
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
}: {
  okrId: string;
  editing: KeyResult | null;
  onSaved?: () => void;
  onClose: () => void;
}) {
  const { addKR, updateKR, okrs, krs } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const [title, setTitle] = useState(editing?.title ?? '');
  const [responsible, setResponsible] = useState(
    editing?.responsible ?? currentUserName(viewProfile),
  );
  // Setor/Área pré-preenchido com o setor do usuário que faz a ação (editável).
  const [sector, setSector] = useState(
    editing?.sector ?? currentUserSector(viewProfile, okrs, krs),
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
  // vazia), não falsy. Setor obrigatório (este modal nunca cria KR filho).
  const isValid =
    title.trim() && responsible.trim() && sector.trim() && initialValue.trim() && targetValue.trim();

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
      sector: sector || undefined,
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
      <ResponsibleSelect value={responsible} onChange={setResponsible} required />

      <div className={formStyles.formField}>
        <span className={formStyles.formLabel}>
          Setor / Área <span className={formStyles.requiredMark}>*</span>
        </span>
        <MetasSelect
          value={sector}
          onChange={setSector}
          options={SECTORS.map(s => ({ value: s, label: s }))}
          placeholder="Selecione o setor"
        />
      </div>

      {isV5 && <hr className={krStyles.detailDivider} />}

      <p className={formStyles.metricLabel}>Definição de métrica</p>

      <div className={formStyles.formGrid2}>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>
            Tipo <span className={formStyles.requiredMark}>*</span>
          </span>
          <MetasSelect
            value={type}
            onChange={v => setType(v as KRType)}
            options={TYPE_OPTIONS.map(o => ({ value: o.value, label: o.label }))}
          />
        </div>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>
            Unidade de medida <span className={formStyles.requiredMark}>*</span>
          </span>
          <UnitSelect value={unit} onChange={setUnit} />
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

      <div className={isV5 ? formStyles.formActionsSpread : formStyles.formActions}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Voltar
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
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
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
        />
      )}
    </Modal>
  );
}
