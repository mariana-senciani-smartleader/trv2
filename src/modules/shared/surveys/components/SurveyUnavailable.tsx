import { ContentContainer, EmptyState, Icon } from '@smartleader/ui';
import styles from './SurveyUnavailable.module.css';

interface SurveyUnavailableProps {
  reason: 'not-found' | 'denied';
  /** `list` = a lista inteira (título no plural). Default `survey`. */
  scope?: 'survey' | 'list';
}

/** Pesquisa que não existe, ou gestão de pesquisas fora do perfil de quem abriu. */
export function SurveyUnavailable({ reason, scope = 'survey' }: SurveyUnavailableProps) {
  const notFound = reason === 'not-found';
  const deniedTitle =
    scope === 'list' ? 'Pesquisas indisponíveis para o seu perfil' : 'Pesquisa indisponível para o seu perfil';
  return (
    <div className={styles.blocked}>
      <ContentContainer>
        <EmptyState
          icon={<Icon name={notFound ? 'file-search-02' : 'lock-01'} size={24} />}
          title={notFound ? 'Pesquisa não encontrada' : deniedTitle}
          subtitle={
            notFound
              ? 'Confira o endereço ou volte para a lista de pesquisas.'
              : 'A gestão de pesquisas fica disponível para administradores e gestores.'
          }
        />
      </ContentContainer>
    </div>
  );
}
