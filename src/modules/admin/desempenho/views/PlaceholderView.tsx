import { ContentContainer, EmptyState, Icon } from '@smartleader/ui';

interface PlaceholderViewProps {
  title: string;
}

/**
 * Folha do Desempenho ainda sem tela · mantém URL, deep link e item ativo no
 * menu funcionando enquanto o conteúdo não existe.
 */
export default function PlaceholderView({ title }: PlaceholderViewProps) {
  return (
    <ContentContainer>
      <EmptyState
        icon={<Icon name="bar-chart-04" variant="single" size={24} strokeWidth={1.75} />}
        title={`${title} em construção`}
        subtitle="Esta tela ainda não foi migrada pro Nutshell."
      />
    </ContentContainer>
  );
}
