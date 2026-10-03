/* Shared marketplace domain · consumed by the collaborator cart/profile and the
   admin units management. Units, addresses and orders live in a shared in-memory
   store so admin changes reflect live in the collaborator cart (prototype). */

export type DeliveryMode = 'frete' | 'retirada';

export interface Product {
  id: string;
  name: string;
  description: string;
  priceCoins: number;
  imageUrl: string;
  /** Available stock · decremented at checkout (reserve), reverted on cancel. */
  stock: number;
  /** Binary delivery modality defined by the admin · immutable for the collaborator. */
  deliveryMode: DeliveryMode;
  featured?: boolean;
  category: string;
}

export type UnitStatus = 'active' | 'inactive';

export interface PickupUnit {
  id: string;
  name: string;
  description?: string;
  cep?: string;
  street?: string;
  number?: string;
  district?: string;
  city?: string;
  state?: string;
  /** Optional human-readable summary used in collaborator-facing labels. */
  location?: string;
  status: UnitStatus;
  createdAt: number;
}

export interface Address {
  id: string;
  label: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  /** UF · two-letter state code. Not editable when filled by CEP lookup. */
  state: string;
  /** Whether the collaborator chose to persist this address for future orders. */
  saved: boolean;
  /** Only one address can be the default at a time. */
  isDefault: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  /** Partial-checkout selection state. */
  selected: boolean;
  /** Assigned delivery address · only for `frete` items. */
  addressId: string | null;
  /** Assigned pickup unit · only for `retirada` items. */
  unitId: string | null;
}

export type OrderStatus = 'confirmed' | 'cancelled';

export interface OrderLine {
  productId: string;
  productName: string;
  quantity: number;
  priceCoins: number;
}

export interface Order {
  id: string;
  createdAt: number;
  deliveryMode: DeliveryMode;
  /** Delivery address snapshot · only for `frete`. */
  address: Address | null;
  /** Pickup unit identifier · only for `retirada`. Distinct from `address`. */
  pickupUnitId: string | null;
  lines: OrderLine[];
  totalCoins: number;
  status: OrderStatus;
}

export type CheckoutResult =
  | { ok: true; orders: Order[] }
  | { ok: false; error: string };

/** Draft used when creating a new address (store assigns the id). */
export type NewAddressDraft = Omit<Address, 'id'>;

/** Draft used when creating a new unit (store assigns id/createdAt/status). */
export type NewUnitDraft = Omit<PickupUnit, 'id' | 'createdAt' | 'status'> & {
  status?: UnitStatus;
};
