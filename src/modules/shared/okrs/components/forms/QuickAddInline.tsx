import { useState } from 'react';
import { Button } from '@smartleader/ui';
import formStyles from '../../styles/forms.module.css';

interface QuickAddInlineProps {
  placeholder: string;
  onSave: (title: string) => void;
  onCancel: () => void;
  /** `plain` · fundo branco (bg-primary) em vez do cinza padrão. Usado na
   *  apresentação "Nova" da árvore. */
  surface?: 'default' | 'plain';
  /** Remove a margem horizontal/vertical do row · pro input preencher o
   *  container edge-to-edge (ex: dentro do wrap de card de OKR de Time). */
  flush?: boolean;
}

export default function QuickAddInline({
  placeholder,
  onSave,
  onCancel,
  surface = 'default',
  flush = false,
}: QuickAddInlineProps) {
  const [title, setTitle] = useState('');
  const trimmed = title.trim();
  const canSave = trimmed.length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave(trimmed);
  };

  return (
    <div
      className={`${formStyles.quickAddRow} ${surface === 'plain' ? formStyles.quickAddRowPlain : ''} ${flush ? formStyles.quickAddRowFlush : ''}`
        .trim()
        .replace(/\s+/g, ' ')}
    >
      <input
        autoFocus
        type="text"
        className={formStyles.quickAddInput}
        value={title}
        placeholder={placeholder}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleSave();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            onCancel();
          }
        }}
      />
      <div className={formStyles.quickAddActions}>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="primary" size="sm" disabled={!canSave} onClick={handleSave}>
          Salvar
        </Button>
      </div>
    </div>
  );
}
