import { useState } from 'react';
import { faviconUrl } from '../../../data/publicacao';
import styles from './Favicon.module.css';

export interface FaviconProps {
  /** Domínio da empresa · ex 'linkedin.com'. */
  domain: string;
  /** Nome · usado no fallback (inicial) quando o favicon não carrega. */
  name: string;
  /** Tamanho em px. */
  size: number;
}

/* Favicon por domínio (DuckDuckGo ip3 · ver `faviconUrl`) com fallback pra
   inicial do nome quando a imagem falha. Compartilhado entre PublicacaoStep
   (plataformas de divulgação) e ComoEncontrouPreview (origem da candidatura). */
export function Favicon({ domain, name, size }: FaviconProps) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <span
        className={styles.fallback}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}
      >
        {name.charAt(0)}
      </span>
    );
  }

  return (
    <img
      className={styles.img}
      src={faviconUrl(domain)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      onError={() => setError(true)}
    />
  );
}
