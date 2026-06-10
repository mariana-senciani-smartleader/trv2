import { useState, useCallback, useMemo, type ReactNode } from 'react';
import {
  AdmitteesContext,
  type AdmitteeDraft,
} from './AdmitteesContext';
import {
  loadAdmittees,
  saveAdmittees,
  generateInviteHash,
} from '../../../shared/onboarding/utils/storage';
import type {
  Admittee,
  AdmitteesState,
  InviteStatus,
} from '../../../shared/onboarding/types';

function genId(): string {
  return `admittee-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

/* Campos do draft que viram direto no Admittee (tudo menos inviteMethod, que
   é remapeado pro objeto invite). */
type AdmitteeFields = Omit<
  Admittee,
  'id' | 'status' | 'invite' | 'createdAt' | 'updatedAt'
>;

function draftToFields(draft: AdmitteeDraft): AdmitteeFields {
  return {
    firstName: draft.firstName,
    lastName: draft.lastName,
    email: draft.email,
    phone: draft.phone,
    document: draft.document,
    role: draft.role,
    area: draft.area,
    directLeader: draft.directLeader,
    isLeader: draft.isLeader,
    admissionDate: draft.admissionDate,
    contractType: draft.contractType,
    registration: draft.registration,
    unit: draft.unit,
    directorate: draft.directorate,
    regional: draft.regional,
    shift: draft.shift,
    cell: draft.cell,
    processId: draft.processId,
  };
}

export function AdmitteesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdmitteesState>(() => loadAdmittees());

  /* Toda mutação persiste imediato · o save acontece dentro do updater do
     setState (mesmo lugar do cálculo do próximo state) · evita useEffect de
     sincronização (ver react-hooks.md). */

  const createAdmittee = useCallback(
    (draft: AdmitteeDraft): string => {
      const id = genId();
      const now = new Date().toISOString();
      const admittee: Admittee = {
        id,
        ...draftToFields(draft),
        status: 'aguardando',
        invite: {
          method: draft.inviteMethod,
          hash: generateInviteHash(),
          sentAt: now,
        },
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => {
        const next = { admittees: [...prev.admittees, admittee] };
        saveAdmittees(next);
        return next;
      });
      return id;
    },
    [],
  );

  const updateAdmittee = useCallback(
    (id: string, partial: Partial<AdmitteeDraft>) => {
      setState((prev) => {
        const next: AdmitteesState = {
          admittees: prev.admittees.map((a) => {
            if (a.id !== id) return a;
            const { inviteMethod, ...rest } = partial;
            return {
              ...a,
              ...rest,
              invite: inviteMethod
                ? { ...a.invite, method: inviteMethod }
                : a.invite,
              updatedAt: new Date().toISOString(),
            };
          }),
        };
        saveAdmittees(next);
        return next;
      });
    },
    [],
  );

  const deleteAdmittee = useCallback((id: string) => {
    setState((prev) => {
      const next = { admittees: prev.admittees.filter((a) => a.id !== id) };
      saveAdmittees(next);
      return next;
    });
  }, []);

  const setStatus = useCallback((id: string, status: InviteStatus) => {
    setState((prev) => {
      const next: AdmitteesState = {
        admittees: prev.admittees.map((a) =>
          a.id === id
            ? { ...a, status, updatedAt: new Date().toISOString() }
            : a,
        ),
      };
      saveAdmittees(next);
      return next;
    });
  }, []);

  const resendInvite = useCallback((id: string) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const next: AdmitteesState = {
        admittees: prev.admittees.map((a) =>
          a.id === id
            ? { ...a, invite: { ...a.invite, sentAt: now }, updatedAt: now }
            : a,
        ),
      };
      saveAdmittees(next);
      return next;
    });
  }, []);

  const getAdmittee = useCallback(
    (id: string) => state.admittees.find((a) => a.id === id),
    [state.admittees],
  );

  const value = useMemo(
    () => ({
      admittees: state.admittees,
      createAdmittee,
      updateAdmittee,
      deleteAdmittee,
      setStatus,
      resendInvite,
      getAdmittee,
    }),
    [
      state.admittees,
      createAdmittee,
      updateAdmittee,
      deleteAdmittee,
      setStatus,
      resendInvite,
      getAdmittee,
    ],
  );

  return (
    <AdmitteesContext.Provider value={value}>
      {children}
    </AdmitteesContext.Provider>
  );
}
