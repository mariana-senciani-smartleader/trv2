import { useState } from 'react';
import { Modal, Input, Button, Checkbox } from '@smartleader/ui';
import CepAddressFields from '../../../../shared/marketplace/components/CepAddressFields/CepAddressFields';
import {
  EMPTY_ADDRESS_FIELDS,
  type AddressFieldsValue,
} from '../../../../shared/marketplace/components/CepAddressFields/addressFields';
import { onlyDigits, type CepStatus } from '../../../../shared/marketplace/hooks/useCepLookup';
import type { Address, NewAddressDraft } from '../../data/types';
import styles from './AddressFormModal.module.css';

interface AddressFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (draft: NewAddressDraft) => void;
  /** "cart" shows the save-for-future toggle; "profile" persists + default toggle. */
  mode?: 'cart' | 'profile';
  /** When set, the modal edits this address (remount via key to reseed). */
  initialValue?: Address | null;
}

function toFields(address: Address | null | undefined): AddressFieldsValue {
  if (!address) return { ...EMPTY_ADDRESS_FIELDS };
  return {
    cep: address.cep,
    street: address.street,
    number: address.number,
    complement: address.complement ?? '',
    district: address.district,
    city: address.city,
    state: address.state,
  };
}

export default function AddressFormModal({
  open,
  onClose,
  onSave,
  mode = 'cart',
  initialValue = null,
}: AddressFormModalProps) {
  const isProfile = mode === 'profile';
  const isEdit = Boolean(initialValue);

  const [fields, setFields] = useState<AddressFieldsValue>(() => toFields(initialValue));
  const [label, setLabel] = useState(initialValue?.label ?? '');
  const [saveForFuture, setSaveForFuture] = useState(false);
  const [isDefault, setIsDefault] = useState(initialValue?.isDefault ?? false);
  const [cepStatus, setCepStatus] = useState<CepStatus | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const requiredMissing =
    onlyDigits(fields.cep).length !== 8 ||
    !fields.street.trim() ||
    !fields.number.trim() ||
    !fields.district.trim() ||
    !fields.city.trim() ||
    !fields.state.trim();

  /* Block save on a CEP that failed format/lookup (tarefa 1 · Cenário 3).
     A null status (untouched edit) or success/unavailable (manual) is allowed. */
  const cepBlocked = cepStatus === 'invalid-format' || cepStatus === 'not-found';

  function handleSubmit() {
    setSubmitted(true);
    if (requiredMissing || cepBlocked) return;
    onSave({
      label: label.trim() || `${fields.street}, ${fields.number}`,
      cep: fields.cep,
      street: fields.street.trim(),
      number: fields.number.trim(),
      complement: fields.complement.trim() || undefined,
      district: fields.district.trim(),
      city: fields.city.trim(),
      state: fields.state.trim().toUpperCase(),
      saved: isProfile ? true : saveForFuture,
      isDefault: isProfile ? isDefault : false,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Editar endereço' : 'Adicionar endereço de entrega'}
      subtitle="Informe o CEP para preenchimento automático ou digite manualmente."
      size="lg"
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleSubmit}>
            {isEdit ? 'Salvar alterações' : 'Salvar endereço'}
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <CepAddressFields
          value={fields}
          onChange={setFields}
          onCepStatusChange={setCepStatus}
          showErrors={submitted}
        />

        <Input
          label="Identificação (opcional)"
          placeholder="Ex: Casa, Trabalho"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />

        {isProfile ? (
          <Checkbox checked={isDefault} onChange={setIsDefault}>
            Definir como endereço padrão
          </Checkbox>
        ) : (
          <>
            <Checkbox checked={saveForFuture} onChange={setSaveForFuture}>
              Salvar este endereço para uso futuro
            </Checkbox>
            {!saveForFuture && (
              <p className={styles.sessionNote}>
                O endereço será usado apenas neste pedido e não ficará salvo.
              </p>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
