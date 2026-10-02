import { PRODUCTS } from '../../../collaborator/marketplace/data/products';
import type { AdminProduct } from './types';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

const VARIATION_MAP: Record<string, number> = {
  'p-camiseta-preta': 3,
  'p-camiseta-branca': 3,
  'p-camisa-quarteto': 3,
  'p-jogo': 1,
};

const INACTIVE_IDS = new Set(['p-camiseta-branca', 'p-fone']);

export const ADMIN_PRODUCTS: AdminProduct[] = PRODUCTS.map((p, i) => ({
  ...p,
  status: INACTIVE_IDS.has(p.id) ? 'inactive' as const : 'active' as const,
  updatedAt: now - (i * 5 + 2) * DAY,
  variations: VARIATION_MAP[p.id] ?? 0,
}));
