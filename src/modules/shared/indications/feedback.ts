/**
 * Aviso de retorno das ações (toast) · entra por prop para o módulo não depender
 * de quem o usa. O `ToastProvider` do PDI já cumpre este contrato.
 */
export interface IndicationToast {
  show: (input: { message: string; variant?: 'success' | 'error' | 'info' }) => void;
}
