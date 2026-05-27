export type CycleStatus = 'active' | 'closed';
export type KRType = 'growth' | 'reduction';
export type UpdateStatus = 'updated' | 'pending' | 'late';
export type OwnerType = 'organization' | 'team';

export interface Cycle {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: CycleStatus;
  createdAt: string;
}

export interface OKR {
  id: string;
  cycleId: string;
  title: string;
  description?: string;
  owner: string;
  ownerType: OwnerType;
  responsible?: string;
  sector?: string;
  parentOkrId?: string;
  active: boolean;
  createdAt: string;
}

export interface KeyResult {
  id: string;
  okrId: string;
  title: string;
  responsible: string;
  targetValue: number;
  currentValue: number;
  initialValue: number;
  type: KRType;
  unit?: string;
  sector?: string;
  parentKrId?: string;
  restricted?: boolean;
  lastCheckinDate?: string;
  active: boolean;
  createdAt: string;
}

export interface CheckIn {
  id: string;
  krId: string;
  value: number;
  previousValue: number;
  responsible: string;
  comment?: string;
  createdAt: string;
}
