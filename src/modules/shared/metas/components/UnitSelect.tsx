import { useId, useMemo, useState } from 'react';
import { Select, type SelectOption } from '@smartleader/ui';
import ConfirmDeleteUnitModal from './modals/ConfirmDeleteUnitModal';
import { KR_UNITS } from '../logic/constants';
import { useMetasCustomUnits } from '../../../../hooks/useMetasCustomUnits';
import { useProfile } from '../../../../hooks/useProfile';

/** Unidade de medida tem no máximo 10 caracteres (limite de exibição na tabela). */
const MAX_UNIT_LENGTH = 10;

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
  placeholder = 'Buscar unidade',
  disabled,
  ariaLabel,
}: UnitSelectProps) {
  const unitSelectId = useId();
  const { customUnits, addCustomUnit, removeCustomUnit } = useMetasCustomUnits();
  const { currentProfile } = useProfile();
  const isAdmin = currentProfile === 'admin' || currentProfile === 'superadmin';
  const [unitToDelete, setUnitToDelete] = useState<string | null>(null);

  const options = useMemo<SelectOption[]>(() => {
    const builtIn: SelectOption[] = KR_UNITS.map(u => ({ value: u, label: u }));
    /* Unidades customizadas (criadas via "Criar") · só o Admin vê o X de excluir.
       Outros perfis ainda podem selecioná-las. */
    const custom: SelectOption[] = customUnits.map(u => ({
      value: u,
      label: u,
      onRemove: isAdmin ? () => setUnitToDelete(u) : undefined,
      removeLabel: `Excluir unidade ${u}`,
    }));
    const base = [...builtIn, ...custom];
    /* Editar KR antigo cuja unidade foi excluída (ou é legada): mantém a unidade
       de origem selecionável · KRs antigos não perdem a unidade. */
    if (value && !base.some(o => o.value === value)) {
      base.unshift({ value, label: value });
    }
    return base;
  }, [customUnits, isAdmin, value]);

  const handleConfirmDelete = () => {
    if (!unitToDelete) return;
    removeCustomUnit(unitToDelete);
    /* Se a unidade excluída estava selecionada neste form, limpa a seleção. */
    if (value === unitToDelete) onChange('');
  };

  /* "Criar «texto»" cria a unidade customizada com o próprio texto buscado e já a
     seleciona · só o Admin pode criar (demais perfis só buscam/selecionam). */
  const handleCreate = (name: string) => {
    addCustomUnit(name);
    onChange(name);
  };

  return (
    <>
      <Select
        id={unitSelectId}
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        ariaLabel={ariaLabel}
        searchable
        maxLength={MAX_UNIT_LENGTH}
        onCreate={isAdmin ? handleCreate : undefined}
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
