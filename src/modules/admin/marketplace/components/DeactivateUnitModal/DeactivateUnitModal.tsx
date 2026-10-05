import { useState } from 'react';
import { Ban } from 'lucide-react';
import { Modal, Button, Select } from '@smartleader/ui';
import { PRODUCTS } from '../../../../collaborator/marketplace/data/products';
import type { Order, PickupUnit } from '../../../../shared/marketplace/types';
import styles from './DeactivateUnitModal.module.css';

function productImage(productId: string): string {
  return PRODUCTS.find((p) => p.id === productId)?.imageUrl
    ?? `https://picsum.photos/seed/${productId}/80/80`;
}

interface DeactivateUnitModalProps {
  open: boolean;
  unit: PickupUnit | null;
  pendingOrders: Order[];
  /** Active units available as redirect destination (excludes the one being deactivated). */
  destinations: PickupUnit[];
  onClose: () => void;
  /** Confirms redirect + deactivation in a single action. */
  onConfirm: (destinationUnitId: string) => void;
}

export default function DeactivateUnitModal({
  open,
  unit,
  pendingOrders,
  destinations,
  onClose,
  onConfirm,
}: DeactivateUnitModalProps) {
  const [destinationId, setDestinationId] = useState('');

  const destinationOptions = destinations.map((u) => ({ value: u.id, label: u.name }));
  const canConfirm = destinationId !== '';

  function handleConfirm() {
    if (!canConfirm) return;
    onConfirm(destinationId);
    setDestinationId('');
  }

  function handleClose() {
    setDestinationId('');
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      featuredIcon={<Ban size={24} />}
      featuredIconVariant="error"
      title="Não é possível desativar agora"
      subtitle={
        unit
          ? `A unidade "${unit.name}" tem pedidos pendentes de retirada. Redirecione-os para concluir a desativação.`
          : undefined
      }
      size="lg"
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={handleClose}>Cancelar</Button>
          <Button variant="destructive-primary" onClick={handleConfirm} disabled={!canConfirm}>
            Redirecionar e desativar
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <div className={styles.alertBanner} role="alert">
          {pendingOrders.length} pedido(s) impedem a desativação
        </div>

        <ul className={styles.orders}>
          {pendingOrders.map((order) => (
            <li key={order.id} className={styles.order}>
              <div className={styles.orderThumbs}>
                {order.lines.map((l) => (
                  <img
                    key={l.productId}
                    className={styles.orderThumb}
                    src={productImage(l.productId)}
                    alt={l.productName}
                  />
                ))}
              </div>
              <div className={styles.orderInfo}>
                <span className={styles.orderId}>{order.id}</span>
                <span className={styles.orderItems}>
                  {order.lines.map((l) => `${l.quantity}x ${l.productName}`).join(', ')}
                </span>
              </div>
            </li>
          ))}
        </ul>

        {destinationOptions.length > 0 ? (
          <Select
            id="redirect-destination"
            label="Redirecionar pedidos para"
            placeholder="Selecione a unidade de destino"
            options={destinationOptions}
            value={destinationId || undefined}
            onChange={setDestinationId}
          />
        ) : (
          <div className={styles.alertBannerWarning} role="alert">
            Não há outra unidade ativa para redirecionar os pedidos.
          </div>
        )}
      </div>
    </Modal>
  );
}
