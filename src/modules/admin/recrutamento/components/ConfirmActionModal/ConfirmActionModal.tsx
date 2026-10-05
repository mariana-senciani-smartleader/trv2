import { Modal, Button, Icon, type IconName } from '@smartleader/ui';

export interface ConfirmActionModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  icon: IconName;
  confirmLabel: string;
  /** `destructive` · botão vermelho + ícone error. `primary` (default) · botão brand. */
  tone?: 'destructive' | 'primary';
  onCancel: () => void;
  onConfirm: () => void;
}

/* Modal genérico de confirmação (Modal sm + featured icon + Cancelar/Confirmar).
   Espelha o ConfirmDeleteModal · usado pra confirmar desqualificação e mover em
   massa. `baseZIndex` alto pra abrir por cima do drawer de candidato (overlay 100,
   menus 8500) quando a ação parte de lá. */
export function ConfirmActionModal({
  open,
  title,
  subtitle,
  icon,
  confirmLabel,
  tone = 'primary',
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  const destructive = tone === 'destructive';
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      subtitle={subtitle}
      size="sm"
      baseZIndex={9000}
      featuredIcon={<Icon name={icon} size={24} />}
      featuredIconVariant={destructive ? 'error' : 'default'}
      featuredIconShape="circle"
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant={destructive ? 'destructive-primary' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
