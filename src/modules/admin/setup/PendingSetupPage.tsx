import { ContentContainer, EmptyState, ModuleHeader } from '@smartleader/ui';
import styles from './PendingSetupPage.module.css';

interface PendingSetupPageProps {
  /** Rótulo do item no menu do Setup. */
  title: string;
}

/**
 * Item do menu do Setup cuja tela ainda não foi migrada · tem URL própria e
 * acende no menu, mas avisa que a configuração segue no Smartleader atual.
 */
export default function PendingSetupPage({ title }: PendingSetupPageProps) {
  return (
    <>
      <ModuleHeader title={title} />
      <div className={styles.body}>
        <ContentContainer>
          <EmptyState
            iconName="tool-02"
            title="Tela ainda não migrada"
            subtitle="Esta configuração do Setup continua no Smartleader atual e ainda não está no Nutshell."
          />
        </ContentContainer>
      </div>
    </>
  );
}
