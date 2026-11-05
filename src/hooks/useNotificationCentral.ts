import { useContext } from 'react';
import { NotificationCentralContext } from '../contexts/NotificationCentralContext';

export function useNotificationCentral() {
  return useContext(NotificationCentralContext);
}
