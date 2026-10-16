import type { Product } from '../../../shared/marketplace/types';

export type AdminProductStatus = 'active' | 'inactive';

export interface AdminProduct extends Product {
  status: AdminProductStatus;
  updatedAt: number;
  variations: number;
}
