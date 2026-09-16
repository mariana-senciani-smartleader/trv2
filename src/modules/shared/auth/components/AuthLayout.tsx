import type { ReactNode } from 'react';
import { AuthAside } from './AuthAside';
import { LanguageSwitcher } from './LanguageSwitcher';
import styles from './AuthLayout.module.css';

interface AuthLayoutProps {
  title?: string;
  description: string;
  children?: ReactNode;
  footer?: ReactNode;
  variant?: 'centered' | 'split';
}

function AuthCopy({
  title,
  description,
  className,
}: {
  title?: string;
  description: string;
  className?: string;
}) {
  return (
    <header className={className}>
      {title ? <h1 className={styles.title}>{title}</h1> : null}
      <p className={styles.description}>{description}</p>
    </header>
  );
}

function BrandMark() {
  return (
    <div className={styles.logo} aria-label="Smartleader">
      <img
        className={styles.logoMark}
        src="/assets/logos/smartleader-squirrel.svg"
        alt=""
      />
      <img
        className={styles.logoWordmark}
        src="/assets/logos/smartleader-wordmark.svg"
        alt="Smartleader"
      />
    </div>
  );
}

export function AuthLayout({
  title,
  description,
  children,
  footer,
  variant = 'centered',
}: AuthLayoutProps) {
  if (variant === 'split') {
    return (
      <main className={styles.split}>
        <AuthAside />
        <section className={styles.panel}>
          <div className={styles.panelToolbar}>
            <LanguageSwitcher />
          </div>
          <div className={styles.panelInner}>
            <div className={styles.stack}>
              <BrandMark />
              <AuthCopy title={title} description={description} className={styles.copy} />
              {children}
              {footer ? <div className={styles.footerSlot}>{footer}</div> : null}
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.centered}>
      <div className={styles.centeredToolbar}>
        <LanguageSwitcher />
      </div>
      <div className={styles.centeredInner}>
        <div className={styles.centeredHeader}>
          <BrandMark />
          <AuthCopy title={title} description={description} className={styles.copy} />
        </div>
        {children != null ? <div className={styles.card}>{children}</div> : null}
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </div>
    </main>
  );
}
