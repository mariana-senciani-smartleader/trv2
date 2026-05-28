import { useMemo, useState } from 'react';
import MetasSelect, { type MetasSelectOption } from './MetasSelect';
import NewUnitModal from './modals/NewUnitModal';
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
  const { customUnits, addCustomUnit } = useMetasCustomUnits();
  const { currentProfile } = useProfile();
  const isAdmin = currentProfile === 'admin' || currentProfile === 'superadmin';
  const [modalOpen, setModalOpen] = useState(false);

  const options = useMemo<MetasSelectOption[]>(() => {
    const base: MetasSelectOption[] = [...KR_UNITS, ...customUnits].map(u => ({
      value: u,
      label: u,
    }));
    if (isAdmin) {
      base.push({ value: ADD_NEW_VALUE, label: 'Outro', separatorBefore: true });
    }
    return base;
  }, [customUnits, isAdmin]);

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
    </>
  );
}
