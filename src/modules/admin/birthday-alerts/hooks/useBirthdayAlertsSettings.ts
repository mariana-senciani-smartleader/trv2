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
  /** True depois do Salvar, até a próxima edição. */
  isSaved: boolean;
  patch: (next: Partial<BirthdayAlertsSettings>) => void;
  setChannel: (key: ChannelKey, checked: boolean) => void;
  setAnniversaryType: (key: AnniversaryTypeKey, checked: boolean) => void;
  patchMessage: (key: AnniversaryTypeKey, next: Partial<EmailMessage>) => void;
  markSaved: () => void;
}

/**
 * Estado da tela de Alerta para Aniversariantes.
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
  const [isSaved, setIsSaved] = useState(false);

  /* Toda edição invalida o aviso de "salvo" · ele só reaparece no próximo
     Salvar (event-driven, sem effect). */
  const patch = useCallback((next: Partial<BirthdayAlertsSettings>) => {
    setIsSaved(false);
    setSettings((prev) => ({ ...prev, ...next }));
  }, []);

  const setChannel = useCallback((key: ChannelKey, checked: boolean) => {
    setIsSaved(false);
    setSettings((prev) => ({ ...prev, channels: { ...prev.channels, [key]: checked } }));
  }, []);

  const setAnniversaryType = useCallback((key: AnniversaryTypeKey, checked: boolean) => {
    setIsSaved(false);
    setSettings((prev) => ({ ...prev, types: { ...prev.types, [key]: checked } }));
  }, []);

  const patchMessage = useCallback((key: AnniversaryTypeKey, next: Partial<EmailMessage>) => {
    setIsSaved(false);
    setMessages((prev) => ({ ...prev, [key]: { ...prev[key], ...next } }));
  }, []);

  const markSaved = useCallback(() => setIsSaved(true), []);

  return {
    settings,
    messages,
    isSaved,
    patch,
    setChannel,
    setAnniversaryType,
    patchMessage,
    markSaved,
  };
}
