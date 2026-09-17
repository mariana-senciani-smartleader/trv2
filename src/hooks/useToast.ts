import { use } from 'react';
import { ToastContext } from '../components/Toast/ToastContext';

export function useToast() {
  return use(ToastContext);
}
