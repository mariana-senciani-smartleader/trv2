/* ──────────────────────────────────────────────────────────────────────────
 * Assinatura digital · utilitários de autenticação (mock frontend-first).
 *
 * OTP e hashes são gerados via Web Crypto · síncronos, sem dependência de
 * backend. Quando a integração real entrar (Fase 4), estes helpers somem ou
 * viram chamadas ao provedor · o resto do fluxo não muda.
 * ────────────────────────────────────────────────────────────────────────── */

/* Valida CPF pelos dígitos verificadores (algoritmo da Receita). Aceita com
   ou sem máscara. Rejeita sequências repetidas (000... 111...). */
export function isValidCpf(raw: string): boolean {
  const cpf = raw.replace(/\D/g, '');
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  const digit = (len: number): number => {
    let sum = 0;
    for (let i = 0; i < len; i += 1) {
      sum += parseInt(cpf[i], 10) * (len + 1 - i);
    }
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  return digit(9) === parseInt(cpf[9], 10) && digit(10) === parseInt(cpf[10], 10);
}

/* CPF mascarado pro registro probatório · ***.456.789-** (mesmo formato do
   Signatario.cpfMascarado em runtime.ts). */
export function maskCpf(raw: string): string {
  const d = raw.replace(/\D/g, '');
  if (d.length !== 11) return raw;
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}

/* Formata CPF parcial pra exibição no input · 000.000.000-00. */
export function formatCpf(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 11);
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean);
  let out = parts.join('.');
  if (d.length > 9) out += `-${d.slice(9, 11)}`;
  return out;
}

/* OTP de 6 dígitos · Web Crypto. Mock até SMS/e-mail real. */
export function generateOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return (arr[0] % 1_000_000).toString().padStart(6, '0');
}

/* Hash de envelope mock · 32 bytes hex (espelha o envelopeHash de runtime.ts,
   que na produção será SHA-256 composto selado após a última assinatura). */
export function generateEnvelopeHashMock(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
