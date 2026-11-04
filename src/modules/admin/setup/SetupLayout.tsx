import { Outlet } from 'react-router';
import { SetupMenu } from './components/SetupMenu';
import { SetupToastProvider } from './toast/SetupToastProvider';
import styles from './SetupLayout.module.css';

/**
 * Casca do Setup · menu lateral fixo à esquerda, a tela aberta à direita e o
 * aviso único (`useSetupToast`) de todas as telas do módulo.
 */
export default function SetupLayout() {
  return (
    <SetupToastProvider>
      <div className={styles.layout}>
        <SetupMenu />
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </SetupToastProvider>
  );
}
