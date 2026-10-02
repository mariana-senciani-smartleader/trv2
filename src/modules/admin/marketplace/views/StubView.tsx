import { FolderOpen, ShoppingBag, Users, ArrowLeftRight, BarChart3 } from 'lucide-react';
import { EmptyState } from '@smartleader/ui';
import styles from './StubView.module.css';

const ICONS: Record<string, React.ReactNode> = {
  categorias: <FolderOpen />,
  pedidos: <ShoppingBag />,
  colaboradores: <Users />,
  movimentacoes: <ArrowLeftRight />,
  relatorios: <BarChart3 />,
};

interface StubViewProps {
  stubKey: string;
  title: string;
  subtitle: string;
}

export default function StubView({ stubKey, title, subtitle }: StubViewProps) {
  return (
    <div className={styles.wrap}>
      <EmptyState icon={ICONS[stubKey] ?? <FolderOpen />} title={title} subtitle={subtitle} />
    </div>
  );
}
