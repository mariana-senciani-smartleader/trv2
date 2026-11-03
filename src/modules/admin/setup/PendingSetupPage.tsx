import { Navigate, useParams } from 'react-router';
import { ContentContainer, EmptyState, Icon, ModuleHeader } from '@smartleader/ui';
import { DEFAULT_SETUP_SLUG, findSetupItem } from './menu';
import styles from './PendingSetupPage.module.css';

/**
 * Item do menu do Setup cuja tela ainda não foi migrada · tem URL própria e
 * acende no menu, mas avisa que a configuração segue no Smartleader atual.
 * Slug fora do menu volta para a tela padrão.
 */
export default function PendingSetupPage() {
  const { slug } = useParams();
  const item = findSetupItem(slug);
  if (!item) return <Navigate to={`/setup/${DEFAULT_SETUP_SLUG}`} replace />;

  return (
    <>
      <ModuleHeader title={item.label} />
      <div className={styles.body}>
        <ContentContainer>
          <EmptyState
            icon={<Icon name="tool-02" size={24} />}
            title="Tela ainda não migrada"
            subtitle="Esta configuração do Setup continua no Smartleader atual e ainda não está no Nutshell."
          />
        </ContentContainer>
      </div>
    </>
  );
}
