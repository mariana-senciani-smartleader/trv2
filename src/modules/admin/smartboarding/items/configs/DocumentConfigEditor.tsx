import type { ItemConfig } from '../../../../shared/onboarding/types';
import styles from '../ItemEditorModal.module.css';

interface DocumentConfigEditorProps {
  config: ItemConfig | undefined;
  onChange: (config: ItemConfig) => void;
}

const DOCUMENT_TYPES = [
  { value: '', label: '— qualquer documento —' },
  { value: 'CPF', label: 'CPF' },
  { value: 'RG', label: 'RG · documento de identidade' },
  { value: 'CNH', label: 'CNH · carteira de habilitação' },
  { value: 'comprovante-residencia', label: 'Comprovante de residência' },
  { value: 'titulo-eleitor', label: 'Título de eleitor' },
  { value: 'carteira-trabalho', label: 'Carteira de trabalho' },
  { value: 'pis', label: 'PIS / PASEP / NIS' },
  { value: 'foto', label: 'Foto de identificação' },
  { value: 'outro', label: 'Outro · descrever no subtítulo' },
];

export function DocumentConfigEditor({
  config,
  onChange,
}: DocumentConfigEditorProps) {
  const currentType =
    config && config.kind === 'document-upload'
      ? (config as { documentType: string }).documentType
      : '';

  return (
    <label className={styles.row}>
      <span className={styles.label}>Tipo de documento aceito</span>
      <select
        className={styles.input}
        value={currentType}
        onChange={(e) =>
          onChange({ kind: 'document-upload', documentType: e.target.value })
        }
      >
        {DOCUMENT_TYPES.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <span className={styles.hint}>
        Filtra o tipo esperado · validação de OCR é fase futura.
      </span>
    </label>
  );
}
