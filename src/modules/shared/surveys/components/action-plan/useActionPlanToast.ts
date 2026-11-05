import { useCallback, useState } from 'react';
import type { ActionPlanToastMessage } from './ActionPlanToast';

/** Aviso de confirmação das telas de plano · cada chamada gera um id novo e reinicia o tempo. */
export function useActionPlanToast() {
  const [toast, setToast] = useState<ActionPlanToastMessage | null>(null);
  const notify = useCallback((title: string, description?: string) => {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, title, description }));
  }, []);
  const dismiss = useCallback(() => setToast(null), []);
  return { toast, notify, dismiss };
}
