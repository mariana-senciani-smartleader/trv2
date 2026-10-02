import { Button } from '@smartleader/ui';
import { GoogleIcon, MicrosoftIcon } from './BrandIcons';
import styles from './OAuthProviderButtons.module.css';

export type OAuthProvider = 'google' | 'microsoft';

interface OAuthProviderButtonsProps {
  /** Espaçamento externo fica com quem compõe · o bloco não assume margem própria. */
  className?: string;
  dividerLabel: string;
  disabled?: boolean;
  googleLabel: string;
  microsoftLabel: string;
  showDivider?: boolean;
  layout?: 'stack' | 'row';
  onProviderClick: (provider: OAuthProvider) => void;
}

export function OAuthProviderButtons({
  className,
  dividerLabel,
  disabled = false,
  googleLabel,
  microsoftLabel,
  showDivider = true,
  layout = 'row',
  onProviderClick,
}: OAuthProviderButtonsProps) {
  return (
    <div className={className ? `${styles.root} ${className}` : styles.root}>
      {showDivider ? (
        <p className={styles.dividerText}>{dividerLabel}</p>
      ) : null}

      <div className={layout === 'row' ? styles.buttonsRow : styles.buttonsStack}>
        <Button
          type="button"
          variant="secondary"
          disabled={disabled}
          className={styles.providerBtn}
          iconLeading={<MicrosoftIcon />}
          onClick={() => onProviderClick('microsoft')}
        >
          {microsoftLabel}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={disabled}
          className={styles.providerBtn}
          iconLeading={<GoogleIcon />}
          onClick={() => onProviderClick('google')}
        >
          {googleLabel}
        </Button>
      </div>
    </div>
  );
}
