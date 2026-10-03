import { createContext } from 'react';
import type {
  Address,
  CartItem,
  CheckoutResult,
  NewAddressDraft,
  Order,
  PickupUnit,
  Product,
} from './data/types';

/* Cart state + business rules for the delivery-per-product flow. Cart-only state
   (items, favorites, stock) is local; addresses/units/orders come from the shared
   marketplace store. Split obrigatório Context.ts + Provider.tsx + hook. */

export interface CartContextValue {
  /** Live products (stock mutates on checkout/cancel). */
  products: Product[];
  items: CartItem[];
  /** Saved + session addresses available for assignment (shared store). */
  addresses: Address[];
  /** All units · used to resolve names in history/confirmation. */
  units: PickupUnit[];
  /** Only active units · shown in the cart pickup selector. */
  activeUnits: PickupUnit[];
  orders: Order[];
  balanceCoins: number;
  favorites: string[];

  getProduct: (productId: string) => Product | undefined;

  addToCart: (productId: string) => void;
  removeItem: (itemId: string) => void;
  setItemSelected: (itemId: string, selected: boolean) => void;
  setItemQuantity: (itemId: string, quantity: number) => void;

  /** Assigns (and moves) a `frete` item to an existing address group. */
  assignAddress: (itemId: string, addressId: string) => void;
  /** Assigns a `retirada` item to a pickup unit. */
  assignUnit: (itemId: string, unitId: string) => void;
  /** Creates a new address in the shared store and returns it. */
  addAddress: (draft: NewAddressDraft) => Address;

  /** Finalizes the selected items · one order per modality + address/unit group. */
  checkoutSelected: () => CheckoutResult;
  /** Cancels an order · reverts the stock reservation. */
  cancelOrder: (orderId: string) => void;

  toggleFavorite: (productId: string) => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export type { NewAddressDraft, Order } from './data/types';
