import { Minus, Plus, Trash2, Coins, MapPin, Store } from 'lucide-react';
import { Checkbox, Select } from '@smartleader/ui';
import type { Address, CartItem, PickupUnit, Product } from '../../data/types';
import styles from './CartItemRow.module.css';

interface CartItemRowProps {
  item: CartItem;
  product: Product;
  addresses: Address[];
  units: PickupUnit[];
  onSelect: (selected: boolean) => void;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
  onAssignAddress: (addressId: string) => void;
  onAssignUnit: (unitId: string) => void;
  onAddAddress: () => void;
}

export default function CartItemRow({
  item,
  product,
  addresses,
  units,
  onSelect,
  onQuantity,
  onRemove,
  onAssignAddress,
  onAssignUnit,
  onAddAddress,
}: CartItemRowProps) {
  const isFrete = product.deliveryMode === 'frete';
  const maxQty = Math.max(1, product.stock);

  const ADD_NEW_VALUE = '__add_new__';
  const addressOptions = [
    ...addresses.map((a) => ({
      value: a.id,
      label: `${a.label} · ${a.city}/${a.state}${a.saved ? '' : ' (este pedido)'}`,
    })),
    { value: ADD_NEW_VALUE, label: '+ Adicionar endereço' },
  ];

  const unitOptions = units.map((u) => ({ value: u.id, label: u.name }));

  return (
    <div className={styles.row}>
      <div className={styles.selectCol}>
        <Checkbox
          checked={item.selected}
          onChange={onSelect}
          aria-label={`Selecionar ${product.name}`}
        />
      </div>

      <img className={styles.image} src={product.imageUrl} alt={product.name} loading="lazy" />

      <div className={styles.main}>
        <div className={styles.info}>
          <h4 className={styles.name}>{product.name}</h4>
          <span className={styles.price}>
            <Coins size={14} aria-hidden="true" />
            EsquiCoin {product.priceCoins}
          </span>
        </div>

        <div className={styles.delivery}>
          {isFrete ? (
            <>
              <span className={styles.deliveryLabel}>
                <MapPin size={14} aria-hidden="true" />
                Endereço de entrega
              </span>
              <div className={styles.deliveryControl}>
                <div className={styles.addressSelect}>
                  <Select
                    id={`address-${item.id}`}
                    options={addressOptions}
                    value={item.addressId ?? undefined}
                    placeholder="Selecione um endereço"
                    onChange={(value) => {
                      if (value === ADD_NEW_VALUE) { onAddAddress(); return; }
                      onAssignAddress(value);
                    }}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <span className={styles.deliveryLabel}>
                <Store size={14} aria-hidden="true" />
                Unidade de retirada
              </span>
              <div className={styles.deliveryControl}>
                <div className={styles.addressSelect}>
                  <Select
                    id={`unit-${item.id}`}
                    options={unitOptions}
                    value={item.unitId ?? undefined}
                    placeholder="Selecione uma unidade"
                    onChange={onAssignUnit}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <div className={styles.stepper}>
          <button
            type="button"
            className={styles.stepBtn}
            onClick={() => onQuantity(item.quantity - 1)}
            disabled={item.quantity <= 1}
            aria-label="Diminuir quantidade"
          >
            <Minus size={14} />
          </button>
          <span className={styles.qty}>{item.quantity}</span>
          <button
            type="button"
            className={styles.stepBtn}
            onClick={() => onQuantity(item.quantity + 1)}
            disabled={item.quantity >= maxQty}
            aria-label="Aumentar quantidade"
          >
            <Plus size={14} />
          </button>
        </div>
        <button
          type="button"
          className={styles.remove}
          onClick={onRemove}
          aria-label={`Remover ${product.name} do carrinho`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
