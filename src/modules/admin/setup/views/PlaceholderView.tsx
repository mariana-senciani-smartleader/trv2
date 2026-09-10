import { ContentContainer, EmptyState, Icon, ModuleHeader } from '@smartleader/ui';

interface PlaceholderViewProps {
  title: string;
}

/**
 * Folha do Setup ainda sem tela · mantém URL, deep link e item ativo no menu
 * funcionando enquanto o conteúdo não existe.
 */
export default function PlaceholderView({ title }: PlaceholderViewProps) {
  return (
    <div>
      <ModuleHeader title={title} />
      <ContentContainer>
        <EmptyState
          icon={<Icon name="settings-01" variant="single" size={24} strokeWidth={1.75} />}
          title="Em construção"
          subtitle="Esta configuração ainda não foi migrada pro Nutshell."
        />
      </ContentContainer>
    </div>
  );
}
