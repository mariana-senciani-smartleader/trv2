/**
 * Persistência do estado "onboarding do OKR já visto" por usuário/navegador.
 * Qualquer forma de fechar o modal (concluir, pular, X, Esc, clicar fora)
 * marca como visto · o auto-show só acontece no primeiro acesso ao módulo.
 * O usuário sempre pode reabrir pelo botão de ajuda no header.
 */
const OKR_ONBOARDING_SEEN_KEY = 'sl-okr-onboarding-seen';

export function hasSeenOkrOnboarding(): boolean {
  try {
    return localStorage.getItem(OKR_ONBOARDING_SEEN_KEY) === '1';
  } catch {
    /* localStorage indisponível (modo privado, quota) · trata como já visto
       pra não forçar o modal em loop num ambiente sem persistência. */
    return true;
  }
}

export function markOkrOnboardingSeen(): void {
  try {
    localStorage.setItem(OKR_ONBOARDING_SEEN_KEY, '1');
  } catch {
    /* sem persistência · ignora silenciosamente. */
  }
}
