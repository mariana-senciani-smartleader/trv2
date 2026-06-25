import { Coins } from 'lucide-react';
import { Button, Alert } from '@smartleader/ui';
import styles from './CheckoutBar.module.css';

interface CheckoutBarProps {
  selectedCount: number;
  totalCoins: number;
  /** Red blocking message · modality conflict, missing address/unit, etc. */
  error: string | null;
  onCheckout: () => void;
}

export default function CheckoutBar({
  selectedCount,
  totalCoins,
  error,
  onCheckout,
}: CheckoutBarProps) {
  return (
    <div className={styles.wrap}>
      {error && (
        <Alert color="error" size="full-width" role="alert" title={error} />
      )}
      <div className={styles.bar}>
        <div className={styles.summary}>
          <span className={styles.count}>
            {selectedCount} {selectedCount === 1 ? 'item selecionado' : 'itens selecionados'}
          </span>
          <span className={styles.total}>
            <Coins size={16} aria-hidden="true" />
            Total: <strong>EsquiCoin {totalCoins}</strong>
          </span>
        </div>
        <Button variant="primary" size="lg" onClick={onCheckout} disabled={selectedCount === 0}>
          Finalizar seleção
        </Button>
      </div>
    </div>
  );
}
