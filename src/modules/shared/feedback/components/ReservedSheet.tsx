import { EmptyState, Icon, Sheet } from '@smartleader/ui';

interface ReservedSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
}

/**
 * Gaveta do cabeçalho que ainda não tem tela · o botão já abre e fecha, e quem
 * construir a gaveta de verdade troca este componente por ela, com o mesmo
 * `open`/`onClose`.
 */
export function ReservedSheet({ open, onClose, title }: ReservedSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={title} side="right" size="md">
      <EmptyState
        icon={<Icon name="tool-02" size={24} />}
        title={`${title} ainda não está no Nutshell`}
        subtitle="Esta parte ainda não foi construída neste protótipo."
      />
    </Sheet>
  );
}
