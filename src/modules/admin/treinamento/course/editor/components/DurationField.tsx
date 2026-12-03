import { useState } from 'react';
import { Button, Input } from '@smartleader/ui';
import { DURATION_PRESETS, normalizeDuration } from '../../rules/duration';
import styles from './DurationField.module.css';

export interface DurationFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * Duração num campo só (`HH:MM:SS`) · substitui os três campos de horas,
 * minutos e segundos, guardando o mesmo valor. Atalhos preenchem o campo.
 */
export function DurationField({ id, value, onChange }: DurationFieldProps) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | undefined>(undefined);

  const commit = (text: string) => {
    const normalized = normalizeDuration(text);
    if (normalized === null) {
      setError('Use o formato HH:MM:SS, por exemplo 00:45:00.');
      return;
    }
    setError(undefined);
    setDraft(normalized);
    onChange(normalized);
  };

  return (
    <div className={styles.field}>
      <div className={styles.input}>
        <Input
          id={id}
          label="Duração"
          hint={error ? undefined : 'Horas, minutos e segundos'}
          error={error}
          inputMode="numeric"
          placeholder="00:00:00"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => commit(event.target.value)}
        />
      </div>
      <div className={styles.presets} role="group" aria-label="Atalhos de duração">
        {DURATION_PRESETS.map((preset) => (
          <Button key={preset.value} type="button" variant="secondary" size="sm" onClick={() => commit(preset.value)}>
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
