import { useState } from 'react';
import { Modal, Input, Button, Alert } from '@smartleader/ui';
import CepAddressFields from '../../../../shared/marketplace/components/CepAddressFields/CepAddressFields';
import {
  EMPTY_ADDRESS_FIELDS,
  type AddressFieldsValue,
} from '../../../../shared/marketplace/components/CepAddressFields/addressFields';
import { onlyDigits, type CepStatus } from '../../../../shared/marketplace/hooks/useCepLookup';
import { useMarketplaceStore } from '../../../../shared/marketplace/hooks/useMarketplaceStore';
import type { NewUnitDraft, PickupUnit } from '../../../../shared/marketplace/types';
import styles from './UnitFormModal.module.css';

interface UnitFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (draft: NewUnitDraft) => void;
  /** When set, edits this unit (remount via key to reseed). */
  initialValue?: PickupUnit | null;
}

function toFields(unit: PickupUnit | null | undefined): AddressFieldsValue {
  if (!unit) return { ...EMPTY_ADDRESS_FIELDS };
  return {
    cep: unit.cep ?? '',
    street: unit.street ?? '',
    number: unit.number ?? '',
    complement: '',
    district: unit.district ?? '',
    city: unit.city ?? '',
    state: unit.state ?? '',
  };
}

export default function UnitFormModal({
  open,
  onClose,
  onSave,
  initialValue = null,
}: UnitFormModalProps) {
  const { inactiveUnitByCep } = useMarketplaceStore();
  const isEdit = Boolean(initialValue);

  const [name, setName] = useState(initialValue?.name ?? '');
  const [description, setDescription] = useState(initialValue?.description ?? '');
  const [fields, setFields] = useState<AddressFieldsValue>(() => toFields(initialValue));
  const [cepStatus, setCepStatus] = useState<CepStatus | null>(null);
  const [versionNote, setVersionNote] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  /* Versioning · when the CEP matches an inactive unit, auto-fill the address
     from the bank and warn that saving creates a NEW record (new id). */
  function handleCepResolved(cep: string) {
    const legacy = inactiveUnitByCep(cep);
    if (legacy) {
      setFields((prev) => ({
        ...prev,
        cep,
        street: legacy.street ?? prev.street,
        number: legacy.number ?? prev.number,
        district: legacy.district ?? prev.district,
        city: legacy.city ?? prev.city,
        state: legacy.state ?? prev.state,
      }));
      setVersionNote(
        `Há uma unidade desativada neste CEP ("${legacy.name}"). Os dados foram reaproveitados; ao salvar, um novo registro será criado e o anterior preservado para auditoria.`,
      );
    } else {
      setVersionNote(null);
    }
  }

  const nameMissing = !name.trim();
  const hasCep = onlyDigits(fields.cep).length > 0;
  const cepBlocked = hasCep && (cepStatus === 'invalid-format' || cepStatus === 'not-found');

  function handleSubmit() {
    setSubmitted(true);
    if (nameMissing || cepBlocked) return;
    onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      cep: fields.cep || undefined,
      street: fields.street.trim() || undefined,
      number: fields.number.trim() || undefined,
      district: fields.district.trim() || undefined,
      city: fields.city.trim() || undefined,
      state: fields.state.trim().toUpperCase() || undefined,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Editar unidade de retirada' : 'Nova unidade de retirada'}
      subtitle="O endereço é opcional. Informe o CEP para preenchimento automático."
      size="lg"
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleSubmit}>
            {isEdit ? 'Salvar alterações' : 'Criar unidade'}
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <Input
          label="Nome da unidade"
          required
          placeholder="Ex: Matriz · São Paulo"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={submitted && nameMissing ? 'O nome é obrigatório' : undefined}
        />
        <Input
          label="Descrição do local (opcional)"
          placeholder="Ex: Recepção do 2º andar"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {versionNote && <Alert color="warning" size="full-width" title={versionNote} />}

        <CepAddressFields
          value={fields}
          onChange={setFields}
          onCepStatusChange={setCepStatus}
          onCepResolved={handleCepResolved}
          numberRequired={false}
          showErrors={false}
        />
      </div>
    </Modal>
  );
}
