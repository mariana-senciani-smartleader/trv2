import { Outlet, useMatch } from 'react-router';
import { SetupMenu } from './components/SetupMenu';
import styles from './SetupLayout.module.css';

/** Casca do Setup · menu lateral fixo à esquerda e a tela aberta à direita. */
export default function SetupLayout() {
  /* O slug é do filho (`/setup/:slug`) · o layout lê da URL, não de `useParams`. */
  const activeSlug = useMatch('/setup/:slug/*')?.params.slug;

  return (
    <div className={styles.layout}>
      <SetupMenu activeSlug={activeSlug} />
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  );
}
