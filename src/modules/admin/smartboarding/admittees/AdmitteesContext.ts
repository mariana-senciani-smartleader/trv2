import { createContext } from 'react';
import type {
  Admittee,
  ContractType,
  InviteMethod,
  InviteStatus,
} from '../../../shared/onboarding/types';

/* Payload pra criar/editar admitido · id, hash, status e timestamps são
   preenchidos pelo provider. inviteMethod vira o AdmitteeInvite. */
export interface AdmitteeDraft {
  /* Obrigatórios */
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  document: string;
  role: string;
  area: string;
  directLeader: string;
  isLeader: boolean;
  admissionDate: string;

  /* Opcionais */
  contractType?: ContractType;
  registration?: string;
  unit?: string;
  directorate?: string;
  regional?: string;
  shift?: string;
  cell?: string;

  /* Atribuição + canal do convite */
  processId?: string;
  inviteMethod: InviteMethod;
}

export interface AdmitteesContextValue {
  admittees: Admittee[];

  /* CRUD · persiste imediato (sem draft/dirty). */
  createAdmittee: (draft: AdmitteeDraft) => string;
  updateAdmittee: (id: string, partial: Partial<AdmitteeDraft>) => void;
  deleteAdmittee: (id: string) => void;

  /* Transições de tracking. */
  setStatus: (id: string, status: InviteStatus) => void;
  /* Reenvia o convite · novo sentAt (mock até backend). */
  resendInvite: (id: string) => void;

  getAdmittee: (id: string) => Admittee | undefined;
}

const NOOP = () => {};

export const AdmitteesContext = createContext<AdmitteesContextValue>({
  admittees: [],
  createAdmittee: () => '',
  updateAdmittee: NOOP,
  deleteAdmittee: NOOP,
  setStatus: NOOP,
  resendInvite: NOOP,
  getAdmittee: () => undefined,
});
