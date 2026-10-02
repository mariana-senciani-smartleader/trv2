import { Receipt, Truck, Package } from 'lucide-react';
import { EmptyState, Badge, Button } from '@smartleader/ui';
import { useCart } from '../hooks/useCart';
import { useMarketplaceNav } from '../hooks/useMarketplaceNav';
import styles from './OrderHistoryView.module.css';

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OrderHistoryView() {
  const { orders, units, cancelOrder } = useCart();
  const { setActiveTab } = useMarketplaceNav();

  if (orders.length === 0) {
    return (
      <div className={styles.emptyWrap}>
        <EmptyState
          icon={<Receipt />}
          title="Nenhum pedido ainda"
          subtitle="Os pedidos finalizados aparecem aqui."
          action={{ label: 'Explorar catálogo', onClick: () => setActiveTab('catalog') }}
        />
      </div>
    );
  }

  return (
    <div className={styles.view}>
      {orders.map((order) => {
        const isFrete = order.deliveryMode === 'frete';
        const unit = units.find((u) => u.id === order.pickupUnitId);
        const cancelled = order.status === 'cancelled';
        return (
          <div key={order.id} className={`${styles.order} ${cancelled ? styles.cancelled : ''}`}>
            <div className={styles.head}>
              <div className={styles.headLeft}>
                <span className={styles.modality}>
                  {isFrete ? <Truck size={14} /> : <Package size={14} />}
                  {isFrete ? 'Frete' : 'Retirada'}
                </span>
                <span className={styles.date}>{formatDate(order.createdAt)}</span>
              </div>
              <Badge
                type="pill-color"
                color={cancelled ? 'error' : 'success'}
              >
                {cancelled ? 'Cancelado' : 'Confirmado'}
              </Badge>
            </div>

            <p className={styles.destination}>
              {isFrete && order.address
                ? `Entrega: ${order.address.street}, ${order.address.number} · ${order.address.district} · ${order.address.city}/${order.address.state}`
                : `Retirada em: ${unit?.name ?? 'unidade'} · ${unit?.location ?? ''}`}
            </p>

            <ul className={styles.lines}>
              {order.lines.map((line) => (
                <li key={line.productId} className={styles.line}>
                  <span>{line.quantity}x {line.productName}</span>
                  <span>EsquiCoin {line.priceCoins * line.quantity}</span>
                </li>
              ))}
            </ul>

            <div className={styles.footer}>
              <span className={styles.total}>Total: <strong>EsquiCoin {order.totalCoins}</strong></span>
              {!cancelled && (
                <Button variant="destructive-secondary" size="sm" onClick={() => cancelOrder(order.id)}>
                  Cancelar pedido
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
