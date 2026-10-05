import type { Order } from '../types';
import { SEED_ADDRESSES } from './addresses';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

const casa = SEED_ADDRESSES.find((a) => a.id === 'addr-casa') ?? null;

/* Seed orders · pre-populates active (confirmed) orders so dependency scenarios
   are demonstrable without a manual checkout:
   - 1 frete order linked to addr-casa  → address "in use" on removal (tarefa 1, Cenário 7)
   - 3 retirada orders on unit-matriz   → blocks unit deactivation (tarefa 2, Cenário 5) */
export const SEED_ORDERS: Order[] = [
  {
    id: 'order-seed-frete-1',
    createdAt: now - 5 * DAY,
    deliveryMode: 'frete',
    address: casa,
    pickupUnitId: null,
    lines: [{ productId: 'p-tablet', productName: 'Tablet Preto 128GB', quantity: 1, priceCoins: 350 }],
    totalCoins: 350,
    status: 'confirmed',
  },
  {
    id: 'order-seed-retirada-1',
    createdAt: now - 4 * DAY,
    deliveryMode: 'retirada',
    address: null,
    pickupUnitId: 'unit-matriz',
    lines: [{ productId: 'p-caneca', productName: 'Caneca Smartleader', quantity: 2, priceCoins: 25 }],
    totalCoins: 50,
    status: 'confirmed',
  },
  {
    id: 'order-seed-retirada-2',
    createdAt: now - 3 * DAY,
    deliveryMode: 'retirada',
    address: null,
    pickupUnitId: 'unit-matriz',
    lines: [{ productId: 'p-camiseta-preta', productName: 'Camiseta', quantity: 1, priceCoins: 18 }],
    totalCoins: 18,
    status: 'confirmed',
  },
  {
    id: 'order-seed-retirada-3',
    createdAt: now - 2 * DAY,
    deliveryMode: 'retirada',
    address: null,
    pickupUnitId: 'unit-matriz',
    lines: [{ productId: 'p-curso', productName: 'Curso de oratória online', quantity: 1, priceCoins: 120 }],
    totalCoins: 120,
    status: 'confirmed',
  },
];
