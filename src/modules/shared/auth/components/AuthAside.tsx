import { useLanguage } from '../../../../hooks/useLanguage';
import { LOGIN_COPY, resolveLoginLocale } from '../login-copy';
import styles from './AuthAside.module.css';

export function AuthAside() {
  const { language } = useLanguage();
  const copy = LOGIN_COPY[resolveLoginLocale(language)];

  return (
    <aside className={styles.aside}>
      <img
        src="/images/login/aside-art.jpg"
        alt=""
        className={styles.art}
      />
      <div className={styles.scrim} aria-hidden />
      <section className={styles.testimonial} aria-label={copy.asideLabel}>
        <div className={styles.quoteBlock}>
          <h2 className={styles.quote}>{copy.asideQuote}</h2>
          <p className={styles.body}>{copy.asideBody}</p>
        </div>
        <div className={styles.metaRow}>
          <div className={styles.authorBlock}>
            <p className={styles.metaLabel}>{copy.asideAuthorLabel}</p>
            <div className={styles.author}>
              <img
                className={styles.avatar}
                src="/assets/avatars/anita-cruz.jpg"
                alt=""
              />
              <div className={styles.authorText}>
                <p className={styles.authorName}>{copy.asideAuthorName}</p>
                <p className={styles.authorRole}>{copy.asideAuthorRole}</p>
              </div>
            </div>
          </div>
          <div className={styles.tagsBlock}>
            <p className={styles.metaLabel}>{copy.asideTagsLabel}</p>
            <ul className={styles.tags}>
              {copy.asideTags.map((tag) => (
                <li key={tag} className={styles.tag}>
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </aside>
  );
}
