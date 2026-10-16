import { useCallback, useState } from 'react';
import { Input, Button, Alert } from '@smartleader/ui';
import { useCepLookup, onlyDigits, maskCep, type CepStatus } from '../../hooks/useCepLookup';
import type { AddressFieldsValue } from './addressFields';
import styles from './CepAddressFields.module.css';

interface CepAddressFieldsProps {
  value: AddressFieldsValue;
  onChange: (value: AddressFieldsValue) => void;
  /** Reports CEP validation status to the parent for save gating. */
  onCepStatusChange?: (status: CepStatus | null) => void;
  /** Show required-field errors (parent sets after a submit attempt). */
  showErrors?: boolean;
  /** Whether the number field is required. Default true. */
  numberRequired?: boolean;
  /** Hook for callers (e.g. admin units) to react to a resolved CEP. */
  onCepResolved?: (cep: string, status: CepStatus) => void;
}

/* Shared CEP-driven address block · used by the cart, the collaborator profile
   and the admin unit form. Auto-runs the lookup when the CEP reaches 8 digits;
   locks UF on success; releases all fields on total unavailability (fallback). */
export default function CepAddressFields({
  value,
  onChange,
  onCepStatusChange,
  showErrors = false,
  numberRequired = true,
  onCepResolved,
}: CepAddressFieldsProps) {
  const { lookup, loading } = useCepLookup();
  const [cepStatus, setCepStatus] = useState<CepStatus | null>(null);
  const [cepMessage, setCepMessage] = useState<string | null>(null);
  /* manualMode releases the UF field for manual entry when CEP sources fail. */
  const [manualMode, setManualMode] = useState(false);

  const setStatus = useCallback(
    (status: CepStatus | null, message: string | null) => {
      setCepStatus(status);
      setCepMessage(message);
      onCepStatusChange?.(status);
    },
    [onCepStatusChange],
  );

  const runLookup = useCallback(
    async (rawCep: string) => {
      const result = await lookup(rawCep);
      setStatus(result.status, result.message ?? null);
      onCepResolved?.(rawCep, result.status);

      if (result.status === 'success' && result.address) {
        setManualMode(false);
        onChange({
          ...value,
          cep: rawCep,
          street: result.address.street,
          district: result.address.district,
          city: result.address.city,
          state: result.address.state,
        });
      } else if (result.status === 'unavailable') {
        setManualMode(true);
      } else if (result.status === 'not-found') {
        setManualMode(false);
        onChange({ ...value, cep: rawCep, street: '', district: '', city: '', state: '' });
      }
    },
    [lookup, onChange, value, setStatus, onCepResolved],
  );

  function handleCepChange(raw: string) {
    const masked = maskCep(raw);
    onChange({ ...value, cep: masked });
    const digits = onlyDigits(masked);
    if (digits.length === 8) {
      void runLookup(masked);
    } else if (cepStatus !== null) {
      setStatus(null, null);
      setManualMode(false);
    }
  }

  function set(key: keyof AddressFieldsValue, fieldValue: string) {
    onChange({ ...value, [key]: fieldValue });
  }

  const cepInlineError =
    cepStatus === 'invalid-format' || cepStatus === 'not-found' ? cepMessage ?? undefined : undefined;
  /* UF is read-only once auto-filled by a successful lookup; editable in manual mode. */
  const ufDisabled = !manualMode;

  return (
    <div className={styles.fields}>
      <div className={styles.cepRow}>
        <Input
          label="CEP"
          required
          placeholder="00000-000"
          value={value.cep}
          onChange={(e) => handleCepChange(e.target.value)}
          error={cepInlineError}
          maxLength={9}
          inputMode="numeric"
        />
        <Button variant="secondary" onClick={() => runLookup(value.cep)} loading={loading}>
          Buscar CEP
        </Button>
      </div>

      {cepStatus === 'unavailable' && cepMessage && (
        <Alert color="warning" size="full-width" title={cepMessage} />
      )}

      <div className={styles.grid}>
        <div className={styles.streetField}>
          <Input
            label="Logradouro"
            required
            value={value.street}
            onChange={(e) => set('street', e.target.value)}
            error={showErrors && !value.street.trim() ? 'Obrigatório' : undefined}
          />
        </div>
        <Input
          label="Número"
          required={numberRequired}
          value={value.number}
          onChange={(e) => set('number', e.target.value)}
          error={showErrors && numberRequired && !value.number.trim() ? 'Obrigatório' : undefined}
        />
        <Input
          label="Complemento"
          value={value.complement}
          onChange={(e) => set('complement', e.target.value)}
        />
        <Input
          label="Bairro"
          required
          value={value.district}
          onChange={(e) => set('district', e.target.value)}
          error={showErrors && !value.district.trim() ? 'Obrigatório' : undefined}
        />
        <Input
          label="Cidade"
          required
          value={value.city}
          onChange={(e) => set('city', e.target.value)}
          error={showErrors && !value.city.trim() ? 'Obrigatório' : undefined}
        />
        <Input
          label="UF"
          required
          value={value.state}
          onChange={(e) => set('state', e.target.value)}
          disabled={ufDisabled}
          maxLength={2}
          hint={ufDisabled ? 'Preenchido pelo CEP' : undefined}
          error={showErrors && !value.state.trim() ? 'Obrigatório' : undefined}
        />
      </div>
    </div>
  );
}
