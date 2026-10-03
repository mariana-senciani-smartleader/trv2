import { Button, Checkbox, Input } from '@smartleader/ui';
import { useState, type FormEvent } from 'react';
import { useLanguage } from '../../../../hooks/useLanguage';
import { LOGIN_COPY, resolveLoginLocale } from '../login-copy';
import {
  OAuthProviderButtons,
  type OAuthProvider,
} from './OAuthProviderButtons';
import { PasswordInput } from './PasswordInput';
import styles from './LoginForm.module.css';

export interface LoginFormValues {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  pending?: boolean;
  formError?: string | null;
  onSubmit: (values: LoginFormValues) => void | Promise<void>;
  onForgotPassword?: () => void;
  onOAuth?: (provider: OAuthProvider) => void;
}

export function LoginForm({
  pending = false,
  formError = null,
  onSubmit,
  onForgotPassword,
  onOAuth,
}: LoginFormProps) {
  const { language } = useLanguage();
  const copy = LOGIN_COPY[resolveLoginLocale(language)];
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { identifier?: string; password?: string } = {};

    if (!identifier.trim()) {
      nextErrors.identifier = copy.identifierRequired;
    }

    if (!password) {
      nextErrors.password = copy.passwordRequired;
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit({
      identifier: identifier.trim(),
      password,
      rememberMe,
    });
  };

  return (
    <div className={styles.root}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Input
          id="login-identifier"
          label={copy.identifierLabel}
          type="text"
          autoComplete="username"
          placeholder={copy.identifierPlaceholder}
          required
          value={identifier}
          disabled={pending}
          error={fieldErrors.identifier}
          onChange={(event) => {
            setIdentifier(event.target.value);
            if (fieldErrors.identifier) {
              setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
            }
          }}
        />

        <PasswordInput
          id="login-password"
          label={copy.passwordLabel}
          autoComplete="current-password"
          placeholder={copy.passwordPlaceholder}
          required
          value={password}
          disabled={pending}
          error={fieldErrors.password}
          showLabel={copy.showPassword}
          hideLabel={copy.hidePassword}
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
        />

        <div className={styles.optionsRow}>
          <Checkbox
            checked={rememberMe}
            disabled={pending}
            onChange={setRememberMe}
          >
            {copy.rememberMe}
          </Checkbox>
          <Button
            type="button"
            variant="link-color"
            size="sm"
            underline="hover"
            disabled={pending}
            onClick={onForgotPassword}
          >
            {copy.forgotPassword}
          </Button>
        </div>

        {formError ? (
          <div className={styles.errorBanner} role="alert" aria-live="polite" data-testid="login-error">
            {formError}
          </div>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={pending}
          disabled={pending}
          className={styles.submit}
        >
          {pending ? copy.submitting : copy.submit}
        </Button>

        <OAuthProviderButtons
          className={styles.oauth}
          layout="row"
          dividerLabel={copy.oauthDivider}
          disabled={pending}
          googleLabel={copy.google}
          microsoftLabel={copy.microsoft}
          onProviderClick={(provider) => onOAuth?.(provider)}
        />
      </form>
    </div>
  );
}

export function LoginSignupPrompt() {
  const { language } = useLanguage();
  const copy = LOGIN_COPY[resolveLoginLocale(language)];

  return (
    <div className={styles.footerBlock}>
      <p className={styles.signupPrompt}>
        {copy.signupPrompt}{' '}
        <a href="/home" className={styles.signupLink}>
          {copy.signupCta}
        </a>
      </p>
      <a href="/home" className={styles.termsLink}>
        {copy.terms}
      </a>
    </div>
  );
}
