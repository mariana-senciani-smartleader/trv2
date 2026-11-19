import { useCallback, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  type AnniversaryTypeKey,
  type BirthdayAlertsSettings,
  type ChannelKey,
} from '../data/settings';
import { DEFAULT_EMAIL_MESSAGES, type EmailMessage, type EmailMessages } from '../data/email-messages';

export interface BirthdayAlertsForm {
  settings: BirthdayAlertsSettings;
  messages: EmailMessages;
  patch: (next: Partial<BirthdayAlertsSettings>) => void;
  setChannel: (key: ChannelKey, checked: boolean) => void;
  setAnniversaryType: (key: AnniversaryTypeKey, checked: boolean) => void;
  patchMessage: (key: AnniversaryTypeKey, next: Partial<EmailMessage>) => void;
}

/**
 * Estado da tela de Alerta de Aniversariantes.
 *
 * Vive no `index.tsx` do módulo, não nas views, porque o toggle "Habilitar
 * mensagens personalizadas" (aba Configuração) governa se a aba E-mail está
 * habilitada, e as mensagens precisam sobreviver à troca de aba.
 *
 * Segue o padrão de `useNovaVagaForm` (recrutamento): hook local do módulo em
 * vez de Context · são dois consumidores, um nível de profundidade.
 */
export function useBirthdayAlertsSettings(): BirthdayAlertsForm {
  const [settings, setSettings] = useState<BirthdayAlertsSettings>(DEFAULT_SETTINGS);
  const [messages, setMessages] = useState<EmailMessages>(DEFAULT_EMAIL_MESSAGES);
  const patch = useCallback((next: Partial<BirthdayAlertsSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
  }, []);

  const setChannel = useCallback((key: ChannelKey, checked: boolean) => {
    setSettings((prev) => ({ ...prev, channels: { ...prev.channels, [key]: checked } }));
  }, []);

  const setAnniversaryType = useCallback((key: AnniversaryTypeKey, checked: boolean) => {
    setSettings((prev) => ({ ...prev, types: { ...prev.types, [key]: checked } }));
  }, []);

  const patchMessage = useCallback((key: AnniversaryTypeKey, next: Partial<EmailMessage>) => {
    setMessages((prev) => ({ ...prev, [key]: { ...prev[key], ...next } }));
  }, []);

  return {
    settings,
    messages,
    patch,
    setChannel,
    setAnniversaryType,
    patchMessage,
  };
}
