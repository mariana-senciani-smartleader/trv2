import { useState } from 'react';
import styles from './sections.module.css';

export interface ExpandableTextProps {
  text: string;
  /** Limite de caracteres no estado colapsado · default 150. */
  limit?: number;
}

/* Texto com "ver mais"/"ver menos" inline (Figma trunca com "...ver mais"). */
export function ExpandableText({ text, limit = 150 }: ExpandableTextProps) {
  const [open, setOpen] = useState(false);
  const needsClamp = text.length > limit;
  const shown = open || !needsClamp ? text : `${text.slice(0, limit).trimEnd()}… `;
  return (
    <p className={styles.aboutText}>
      {shown}
      {needsClamp && (
        <button type="button" className={styles.moreBtn} onClick={() => setOpen((o) => !o)}>
          {open ? 'ver menos' : 'ver mais'}
        </button>
      )}
    </p>
  );
}
