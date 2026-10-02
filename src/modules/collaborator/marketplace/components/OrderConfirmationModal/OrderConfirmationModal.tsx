import { CheckCircle2, Truck, Package } from 'lucide-react';
import { Modal, Button } from '@smartleader/ui';
import type { Order, PickupUnit } from '../../data/types';
import styles from './OrderConfirmationModal.module.css';

interface OrderConfirmationModalProps {
  open: boolean;
  orders: Order[];
  units: PickupUnit[];
  onClose: () => void;
  onGoToHistory: () => void;
}

export default function OrderConfirmationModal({
  open,
  orders,
  units,
  onClose,
  onGoToHistory,
}: OrderConfirmationModalProps) {
  const orderCount = orders.length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      featuredIcon={<CheckCircle2 size={24} />}
      featuredIconVariant="success"
      title={orderCount === 1 ? 'Pedido gerado com sucesso' : `${orderCount} pedidos gerados com sucesso`}
      subtitle="O estoque dos itens foi reservado. Acompanhe pelo histórico."
      size="lg"
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>Continuar comprando</Button>
          <Button variant="primary" onClick={onGoToHistory}>Ver histórico</Button>
        </>
      }
    >
      <div className={styles.list}>
        {orders.map((order) => {
          const isFrete = order.deliveryMode === 'frete';
          const unit = units.find((u) => u.id === order.pickupUnitId);
          return (
            <div key={order.id} className={styles.order}>
              <div className={styles.orderHead}>
                <span className={styles.modality}>
                  {isFrete ? <Truck size={14} /> : <Package size={14} />}
                  {isFrete ? 'Frete' : 'Retirada'}
                </span>
                <span className={styles.total}>EsquiCoin {order.totalCoins}</span>
              </div>
              <p className={styles.destination}>
                {isFrete && order.address
                  ? `${order.address.street}, ${order.address.number} · ${order.address.city}/${order.address.state}`
                  : `Retirar em: ${unit?.name ?? 'unidade'}`}
              </p>
              <ul className={styles.lines}>
                {order.lines.map((line) => (
                  <li key={line.productId}>
                    {line.quantity}x {line.productName}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
