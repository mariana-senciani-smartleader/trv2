import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import MetasSelect, { type MetasSelectOption } from './MetasSelect';
import NewUnitModal from './modals/NewUnitModal';
import ConfirmDeleteUnitModal from './modals/ConfirmDeleteUnitModal';
import { KR_UNITS } from '../logic/constants';
import { useMetasCustomUnits } from '../../../../hooks/useMetasCustomUnits';
import { useProfile } from '../../../../hooks/useProfile';

const ADD_NEW_VALUE = '__add_new_unit__';

interface UnitSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export default function UnitSelect({
  value,
  onChange,
  placeholder = 'Selecione',
  disabled,
  ariaLabel,
}: UnitSelectProps) {
  const { customUnits, addCustomUnit, removeCustomUnit } = useMetasCustomUnits();
  const { currentProfile } = useProfile();
  const isAdmin = currentProfile === 'admin' || currentProfile === 'superadmin';
  const [modalOpen, setModalOpen] = useState(false);
  const [unitToDelete, setUnitToDelete] = useState<string | null>(null);

  const options = useMemo<MetasSelectOption[]>(() => {
    const builtIn: MetasSelectOption[] = KR_UNITS.map(u => ({ value: u, label: u }));
    /* Unidades customizadas (criadas pelo Admin via "Outro") · só o Admin vê o X
       de excluir. Outros perfis ainda podem selecioná-las. */
    const custom: MetasSelectOption[] = customUnits.map(u => ({
      value: u,
      label: u,
      onRemove: isAdmin ? () => setUnitToDelete(u) : undefined,
      removeLabel: `Excluir unidade ${u}`,
    }));
    const base = [...builtIn, ...custom];
    /* Editar KR antigo cuja unidade foi excluída (ou é legada): mantém a unidade
       de origem selecionável, sem X · KRs antigos não perdem a unidade. */
    if (value && !base.some(o => o.value === value)) {
      base.unshift({ value, label: value });
    }
    if (isAdmin) {
      base.push({
        value: ADD_NEW_VALUE,
        label: 'Outro',
        separatorBefore: true,
        trailingIcon: <Plus size={16} strokeWidth={2} aria-hidden="true" />,
      });
    }
    return base;
  }, [customUnits, isAdmin, value]);

  const handleConfirmDelete = () => {
    if (!unitToDelete) return;
    removeCustomUnit(unitToDelete);
    /* Se a unidade excluída estava selecionada neste form, limpa a seleção. */
    if (value === unitToDelete) onChange('');
  };

  const handleChange = (v: string) => {
    if (v === ADD_NEW_VALUE) {
      setModalOpen(true);
      return;
    }
    onChange(v);
  };

  const handleSave = (name: string) => {
    addCustomUnit(name);
    onChange(name);
    setModalOpen(false);
  };

  return (
    <>
      <MetasSelect
        value={value}
        onChange={handleChange}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        ariaLabel={ariaLabel}
      />
      <NewUnitModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
      <ConfirmDeleteUnitModal
        open={unitToDelete !== null}
        onClose={() => setUnitToDelete(null)}
        unit={unitToDelete}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
