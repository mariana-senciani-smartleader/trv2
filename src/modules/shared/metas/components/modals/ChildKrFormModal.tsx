import { useId, useState } from 'react';
import { Type } from 'lucide-react';
import { Button, Checkbox, Input, Modal, Select } from '@smartleader/ui';
import type { KeyResult, KRType } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import {
  canEditKrFields,
  currentUserName,
  isAllAccessView,
  isKrEditBlockedForViewer,
  personaForViewProfile,
} from '../../logic/visibility';
import { collaboratorSector } from '../../logic/collaborators';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import {
  equalizeSubKrTargets,
  computeSubKrAllocation,
  parseSiblingTargetDrafts,
  pendingSiblingUpdates,
  type SiblingTargetDrafts,
} from '../../logic/subKrAllocation';
import ResponsibleField from '../ResponsibleField';
import SubKrAllocationPanel from '../SubKrAllocationPanel';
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
  const { addKR, updateKR, krs, okrs, krEditRoles } = useMetas();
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

  // A meta do KR de origem é FIXA. A soma das metas dos sub-KRs (irmãos ativos + este)
  // é comparada com a meta do pai (card OKR V2 · Decomposição de KR):
  //  - soma < meta do pai · aviso NÃO bloqueante (decomposição parcial/em progresso);
  //  - soma > meta do pai · BLOQUEIA salvar (não pode ultrapassar a meta do pai).
  // A conta e a lista vivem em `computeSubKrAllocation`, consumida também pelo painel
  // de distribuição · painel e bloqueio do Salvar leem a MESMA fonte.
  const parsedTarget = parseFloat(targetValue);
  const draftTarget =
    targetValue.trim() !== '' && Number.isFinite(parsedTarget) ? parsedTarget : null;
  /* Ajustes das metas dos IRMÃOS feitos no painel · rascunho local (texto cru do
     input). Nada é gravado até o Salvar: o Cancelar cai no ConfirmDiscardModal e
     descarta tudo junto, inclusive estes. */
  const [siblingDrafts, setSiblingDrafts] = useState<SiblingTargetDrafts>({});
  const { values: siblingOverrides, invalidIds: invalidSiblingIds } =
    parseSiblingTargetDrafts(siblingDrafts);
  const allocation = computeSubKrAllocation(
    parentKr,
    krs,
    { id: editing?.id ?? null, title, responsible, target: draftTarget },
    siblingOverrides,
  );
  /* Ultrapassar a meta do pai é permitido ENQUANTO SE EDITA · rebalancear pede passar
     por estados inconsistentes (subir um irmão antes de baixar o outro), e nada disso
     está gravado ainda. O bloqueio é no SALVAR: o consolidado tem que caber na meta do
     KR de origem. Não depende do campo de meta deste sub-KR estar preenchido · o
     estouro pode vir só dos ajustes dos irmãos. */
  const exceedsParent = allocation.status === 'exceeded';
  const hasInvalidSibling = invalidSiblingIds.length > 0;

  /* Equalizar · modo, não ação avulsa: enquanto marcado as metas são partes iguais
     da meta do KR de origem e os campos derivados travam (aqui e no painel), senão
     o usuário editaria um valor com o checkbox ainda dizendo "equalizado".
     Desmarcar mantém os valores calculados, agora editáveis. */
  const [equalized, setEqualized] = useState(false);
  // Rateio só entre quem este perfil pode editar · o rascunho sempre entra (é o
  // próprio form), os irmãos travados mantêm a meta e ficam de fora.
  const editableRowIds = new Set(
    allocation.rows
      .filter(row => {
        if (row.isDraft) return true;
        const sibling = krs.find(k => k.id === row.id);
        return sibling ? canEditKrFields(viewProfile, sibling, okrs, krs, krEditRoles) : false;
      })
      .map(row => row.id),
  );
  const draftRowId = editing?.id ?? 'draft';
  const equalizeDisabled =
    equalizeSubKrTargets(parentKr.targetValue, allocation.rows, editableRowIds) === null;

  const handleEqualizedChange = (next: boolean) => {
    setEqualized(next);
    if (!next) return;
    const shares = equalizeSubKrTargets(parentKr.targetValue, allocation.rows, editableRowIds);
    if (!shares) return;
    setSiblingDrafts(prev => {
      const merged = { ...prev };
      for (const [id, value] of Object.entries(shares)) {
        if (id !== draftRowId) merged[id] = String(value);
      }
      return merged;
    });
    const draftShare = shares[draftRowId];
    if (draftShare !== undefined) setTargetValue(String(draftShare));
  };

  const handleSave = () => {
    if (!isValid || exceedsParent || hasInvalidSibling) return;
    const initial = parseFloat(initialValue);
    const target = parseFloat(targetValue);
    // KR de Redução · a meta tem que ser menor que o ponto de partida.
    if (type === 'reduction' && target >= initial) {
      setError('Para KR de Redução, o Valor final deve ser menor que o Valor inicial');
      return;
    }
    setError(null);
    /* Aplica os ajustes de meta dos irmãos feitos no painel · só os que realmente
       mudaram (`pendingSiblingUpdates`). Este é o único ponto de gravação deles:
       até aqui viviam em `siblingDrafts`, então Cancelar descarta tudo junto.
       Todas as escritas saem no mesmo handler e o React as agrupa · não há render
       intermediário, o estado final é exatamente o que o painel mostrava. */
    for (const update of pendingSiblingUpdates(allocation)) {
      updateKR(update.id, { targetValue: update.targetValue });
    }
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
          /* Equalizado · a meta deste sub-KR é derivada do rateio. Editável de novo
             ao desmarcar Equalizar. */
          disabled={equalized}
          hint={equalized ? 'Definido pela equalização das metas' : undefined}
          onChange={e => setTargetValue(e.target.value)}
          onFocus={selectOnFocus}
        />
      </div>

      {/* Gestão dos sub-KRs · lista dos irmãos, meta de cada, total previsto no KR
          de origem e o consolidado. Substitui os avisos em texto: com a lista à
          vista dá pra decidir DE ONDE tirar o que falta, não só saber que falta. */}
      <SubKrAllocationPanel
        parentKr={parentKr}
        allocation={allocation}
        siblingDrafts={siblingDrafts}
        onSiblingDraftChange={(krId, value) =>
          setSiblingDrafts(prev => ({ ...prev, [krId]: value }))
        }
        invalidSiblingIds={invalidSiblingIds}
        equalized={equalized}
        onEqualizedChange={handleEqualizedChange}
        equalizeDisabled={equalizeDisabled}
      />

      <hr className={krStyles.detailDivider} />

      <div className={formStyles.formGrid2}>
        {/* Linha 1 · os dois "Bloquear" inline: edição à esquerda, check-in
            (admin-only) à direita. Visibilidade restrita cai pra linha seguinte.
            Quando um dos locks não renderiza, o grid reflui. */}
        {novaPresentation && !isKrEditBlockedForViewer(viewProfile, krEditRoles) && (
          <div className={formStyles.checkboxField}>
            <Checkbox size="md" checked={editLocked} onChange={setEditLocked}>
              <span className={formStyles.checkboxLabel}>Bloquear edição</span>
            </Checkbox>
            <span className={formStyles.checkboxHint}>
              {isAllAccessView(viewProfile)
                ? 'Apenas quem marcou e administradores poderão editar este KR'
                : 'Apenas você e administradores poderão editar este KR'}
            </span>
          </div>
        )}

        {novaPresentation && isAllAccessView(viewProfile) && (
          <div className={formStyles.checkboxField}>
            <Checkbox size="md" checked={checkInLocked} onChange={setCheckInLocked}>
              <span className={formStyles.checkboxLabel}>Bloquear check-in</span>
            </Checkbox>
            <span className={formStyles.checkboxHint}>
              Apenas administradores poderão fazer check-in deste KR
            </span>
          </div>
        )}

        <div className={formStyles.checkboxField}>
          <Checkbox size="md" checked={restricted} onChange={setRestricted}>
            <span className={formStyles.checkboxLabel}>Visibilidade restrita</span>
          </Checkbox>
          <span className={formStyles.checkboxHint}>
            Apenas o responsável e gestores podem visualizar
          </span>
        </div>
      </div>

      <div className={isV5 ? formStyles.formActionsRight : formStyles.formActions}>
        <Button variant="secondary" size="md" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          variant="primary"
          size="md"
          disabled={!isValid || exceedsParent || hasInvalidSibling}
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
