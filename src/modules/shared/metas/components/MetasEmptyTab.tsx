import { type ReactNode } from 'react';
import { ContentContainer, EmptyState } from '@smartleader/ui';

interface MetasEmptyTabProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
}

export default function MetasEmptyTab({ icon, title, subtitle }: MetasEmptyTabProps) {
  return (
    <ContentContainer>
      <EmptyState icon={icon} title={title} subtitle={subtitle} />
    </ContentContainer>
  );
}
