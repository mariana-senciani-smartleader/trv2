import { useId } from 'react'
import styles from './StudioSiaMark.module.css'

interface StudioSiaMarkProps {
  size?: number
  breathing?: boolean
  glow?: boolean
  ariaLabel?: string
}

/** Marca da SIA espelhada do componente canônico apresentado no Nutbook. */
export function StudioSiaMark({ size = 24, breathing = false, glow = false, ariaLabel }: StudioSiaMarkProps) {
  const gradientId = useId()
  const className = [styles.root, breathing ? styles.breathing : '', glow ? styles.glow : ''].filter(Boolean).join(' ')

  return <span className={className} style={{ width: size, height: size }} role={ariaLabel ? 'img' : undefined} aria-label={ariaLabel} aria-hidden={ariaLabel ? undefined : true}>
    <svg width={size} height={size} viewBox="0 0 24 24" fill={`url(#${gradientId})`}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--sl-sia-accent-primary)" />
          <stop offset="100%" stopColor="var(--sl-sia-accent-secondary)" />
        </linearGradient>
      </defs>
      <path className={styles.core} d="M12 2 L13.6 9.2 L20.8 10.8 L13.6 12.4 L12 19.6 L10.4 12.4 L3.2 10.8 L10.4 9.2 Z" />
      <path className={styles.satelliteA} d="M19 3 L19.6 5 L21.6 5.6 L19.6 6.2 L19 8.2 L18.4 6.2 L16.4 5.6 L18.4 5 Z" />
      <path className={styles.satelliteB} d="M5.2 16 L5.6 17.4 L7 17.8 L5.6 18.2 L5.2 19.6 L4.8 18.2 L3.4 17.8 L4.8 17.4 Z" />
    </svg>
  </span>
}
