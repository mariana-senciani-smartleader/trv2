import { useState, useEffect, useRef } from 'react';
import { Modal, Button } from '@smartleader/ui';
import { Send, Check, FileClock } from 'lucide-react';
import { NotificationComposer } from './NotificationComposer';
import { NotificationPreviewPane } from './NotificationPreviewPane';
import styles from './NotificationCentralModal.module.css';

/** Etapas do fluxo de envio · controla o que o modal renderiza. */
type SendStatus = 'composing' | 'sending' | 'success';

/** Quanto tempo a tela de sucesso fica visível antes de auto-fechar. */
const SUCCESS_AUTO_CLOSE_MS = 2600;

/* ── Auto-save de rascunho ──────────────────────────────────────────────────
   Persiste o que o admin digitou se ele fechar sem enviar · recupera na próxima
   abertura. Vive em localStorage pra sobreviver a reload/fechar a aba. */
const DRAFT_STORAGE_KEY = 'nutshell:notification-central:draft';
/** Debounce do save enquanto edita · evita escrever no storage a cada tecla. */
const DRAFT_AUTOSAVE_MS = 600;

interface NotificationDraft {
  title: string;
  bodyHtml: string;
  emailEnabled: boolean;
  pushEnabled: boolean;
  savedAt: number;
}

function loadDraft(): NotificationDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as NotificationDraft) : null;
  } catch {
    return null;
  }
}

function saveDraft(draft: NotificationDraft) {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    /* storage cheio/indisponível · rascunho é best-effort, não quebra o envio. */
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    /* noop */
  }
}

/** Texto puro do corpo (sem tags) · pra saber se há conteúdo real a salvar. */
function bodyToText(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim();
}

/** Rótulo relativo do "salvo há ..." no badge do header. */
function formatSavedAgo(savedAt: number, now: number): string {
  const diffSec = Math.max(0, Math.round((now - savedAt) / 1000));
  if (diffSec < 60) return 'agora mesmo';
  const min = Math.round(diffSec / 60);
  if (min < 60) return `há ${min} min`;
  const hours = Math.round(min / 60);
  return `há ${hours} h`;
}

export interface NotificationCentralModalProps {
  open: boolean;
  onClose: () => void;
  /** Name shown in the email signature ("Atenciosamente, {adminName}"). */
  adminName: string;
}

/**
 * "Enviar notificação" · admin compõe título + corpo (SiaTextEditor) e vê o
 * preview de email em tempo real. Dono único do estado (title + bodyHtml),
 * que alimenta tanto a coluna de composição quanto o preview.
 */
export function NotificationCentralModal({ open, onClose, adminName }: NotificationCentralModalProps) {
  const [title, setTitle] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');
  /* Canais de envio · cada toggle habilita o preview do respectivo canal. */
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  /* Etapa do fluxo · composing (edição) → sending (spinner) → success (confirmação). */
  const [status, setStatus] = useState<SendStatus>('composing');
  /* Rascunho · timestamp do último save (null = sem rascunho) e se veio de uma
     sessão anterior (recuperado) ou foi salvo agora nesta sessão. */
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const [draftRestored, setDraftRestored] = useState(false);
  /* "Relógio" pro rótulo relativo do badge se manter atualizado. */
  const [now, setNow] = useState(() => Date.now());
  /* Pula o autosave disparado pelo próprio restore (senão sobrescreve o
     savedAt recuperado com "agora" e perde o estado "recuperado"). */
  const skipNextAutosave = useRef(false);
  /* Rastreia a transição fechado→aberto pra recuperar o rascunho em fase de
     render (o lint do repo proíbe setState síncrono dentro de efeito). */
  const wasOpen = useRef(false);

  /* Ao abrir · recupera o rascunho da sessão anterior, se houver. Guardado pelo
     ref pra rodar só uma vez por abertura (setState-during-render seguro). */
  if (open && !wasOpen.current) {
    wasOpen.current = true;
    const draft = loadDraft();
    if (draft) {
      skipNextAutosave.current = true;
      setTitle(draft.title);
      setBodyHtml(draft.bodyHtml);
      setEmailEnabled(draft.emailEnabled);
      setPushEnabled(draft.pushEnabled);
      setStatus('composing');
      setDraftSavedAt(draft.savedAt);
      setDraftRestored(true);
      setNow(Date.now());
    }
  } else if (!open && wasOpen.current) {
    wasOpen.current = false;
  }

  /* Pelo menos um canal ativo → mostra a coluna de preview. Nenhum → a coluna
     some e o composer ocupa 100% da largura. */
  const showPreview = emailEnabled || pushEnabled;

  const isSending = status === 'sending';
  const isSuccess = status === 'success';
  const hasDraftBadge = draftSavedAt != null && status === 'composing';

  /* Resumo dos canais para a confirmação · pelo menos um está ativo (gate do
     botão Enviar), então sempre cai num dos ramos. */
  const channelsLabel =
    emailEnabled && pushEnabled
      ? 'por e-mail e como notificação no app'
      : emailEnabled
        ? 'por e-mail'
        : 'como notificação no app';

  /* Auto-save (debounced) enquanto edita · todo setState fica dentro do timeout
     (fora do corpo do efeito) tanto pra gravar quanto pra limpar quando esvazia. */
  useEffect(() => {
    if (!open || status !== 'composing') return;
    if (skipNextAutosave.current) {
      skipNextAutosave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      const hasContent = title.trim() !== '' || bodyToText(bodyHtml) !== '';
      if (!hasContent) {
        clearDraft();
        setDraftSavedAt(null);
        setDraftRestored(false);
        return;
      }
      const savedAt = Date.now();
      saveDraft({ title, bodyHtml, emailEnabled, pushEnabled, savedAt });
      setDraftSavedAt(savedAt);
      setDraftRestored(false);
      setNow(savedAt);
    }, DRAFT_AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [open, status, title, bodyHtml, emailEnabled, pushEnabled]);

  /* Mantém o "salvo há ..." do badge atualizado enquanto o modal está aberto. */
  useEffect(() => {
    if (!hasDraftBadge) return;
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, [hasDraftBadge]);

  /* Auto-fecha depois de mostrar o sucesso · o admin já teve o feedback visual.
     Mantém botão "Concluir" pra quem quiser fechar antes. */
  useEffect(() => {
    if (!isSuccess) return;
    const timer = setTimeout(() => handleClose(), SUCCESS_AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess]);

  /* Fecha resetando a UI · se havia conteúdo não enviado, garante o rascunho
     salvo (flush imediato, caso o debounce ainda não tenha rodado) pra recuperar
     na próxima abertura. */
  function handleClose() {
    if (status === 'composing') {
      const hasContent = title.trim() !== '' || bodyToText(bodyHtml) !== '';
      if (hasContent) {
        saveDraft({ title, bodyHtml, emailEnabled, pushEnabled, savedAt: Date.now() });
      }
    }
    setTitle('');
    setBodyHtml('');
    setEmailEnabled(true);
    setPushEnabled(true);
    setStatus('composing');
    setDraftSavedAt(null);
    setDraftRestored(false);
    onClose();
  }

  async function handleSend() {
    setStatus('sending');
    try {
      // TODO: enviar a notificação ao backend (sanitizar bodyHtml com DOMPurify aqui).
      await new Promise((resolve) => setTimeout(resolve, 900));
      /* Enviou · o rascunho cumpriu seu papel, descarta. */
      clearDraft();
      setDraftSavedAt(null);
      setDraftRestored(false);
      setStatus('success');
    } catch {
      // Falhou · volta pra edição pro admin tentar de novo (sem perder o rascunho).
      setStatus('composing');
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      /* Trava o fechamento durante o envio · evita sair no meio da ação. */
      dismissible={!isSending}
      closeButton={!isSending && !isSuccess}
      title={isSuccess ? undefined : 'Enviar notificação'}
      /* Sucesso colapsa pro tamanho compacto · momento de "concluído" claro. */
      maxWidth={isSuccess ? 480 : 1440}
      maxHeight={isSuccess ? undefined : 780}
      className={isSuccess ? styles.successModal : styles.notificationModal}
      /* Footer no padrão da ref · status do rascunho à esquerda, botões à direita.
         Sucesso mantém o "Concluir" em largura cheia (CTA de conclusão). */
      actionsType={isSuccess ? 'horizontalFill' : 'horizontalRightCheckbox'}
      footerCheckbox={
        /* Sempre renderiza o slot esquerdo · sem ele o actionsActionsSlot perde o
           flex:1 no layout horizontalRightCheckbox e os botões ficam à esquerda. */
        <span
          className={hasDraftBadge ? styles.draftStatus : styles.draftStatusHidden}
          aria-hidden={!hasDraftBadge}
          title={
            hasDraftBadge
              ? draftRestored
                ? 'Encontramos o que você estava escrevendo antes de fechar. Nenhuma palavra foi perdida — pode continuar de onde parou.'
                : 'Seu texto está salvo automaticamente. Pode fechar à vontade, nada vai ser perdido.'
              : undefined
          }
        >
          <FileClock size={15} aria-hidden />
          {draftRestored
            ? 'Rascunho recuperado — pode continuar de onde parou'
            : `Tudo salvo ${formatSavedAgo(draftSavedAt as number, now)} · nada será perdido`}
        </span>
      }
      actions={
        isSuccess ? (
          <Button variant="primary" onClick={handleClose} className={styles.footerBtn}>
            Concluir
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={handleClose} disabled={isSending}>
              Fechar
            </Button>
            <Button
              variant="primary"
              onClick={handleSend}
              loading={isSending}
              disabled={!title.trim() || !showPreview}
              iconTrailing={isSending ? undefined : <Send size={20} />}
            >
              {isSending ? 'Enviando…' : 'Enviar'}
            </Button>
          </>
        )
      }
    >
      {isSuccess ? (
        <div className={styles.successView} role="status" aria-live="polite">
          <div className={styles.successIcon}>
            <Check size={36} strokeWidth={3} />
          </div>
          <h3 className={styles.successTitle}>Notificação enviada!</h3>
          <p className={styles.successSubtitle}>
            {title.trim() ? `“${title.trim()}” foi enviada ` : 'Sua notificação foi enviada '}
            {channelsLabel}.
          </p>
        </div>
      ) : (
        <div className={styles.layout}>
          <NotificationComposer
            title={title}
            onTitleChange={setTitle}
            bodyHtml={bodyHtml}
            onBodyChange={setBodyHtml}
            emailEnabled={emailEnabled}
            onEmailEnabledChange={setEmailEnabled}
            pushEnabled={pushEnabled}
            onPushEnabledChange={setPushEnabled}
          />
          {/* Sempre montada · o wrapper anima entrada/saída (colapso do flex +
              fade). Colapsada quando nenhum canal está ativo. */}
          <div
            className={
              showPreview
                ? styles.previewColumn
                : `${styles.previewColumn} ${styles.previewCollapsed}`
            }
            aria-hidden={!showPreview}
          >
            <NotificationPreviewPane
              title={title}
              bodyHtml={bodyHtml}
              adminName={adminName}
              emailEnabled={emailEnabled}
              pushEnabled={pushEnabled}
            />
          </div>
        </div>
      )}
    </Modal>
  );
}
