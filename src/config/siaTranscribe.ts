/**
 * Bridge entre o factory genérico do pacote (`createWhisperTranscriber`) e a
 * config de runtime do Nutshell. Quando `VITE_SIA_TRANSCRIBE_URL` não está
 * definida, retornamos um mock que simula latência e devolve uma transcrição
 * canned · mantém o fluxo de voice mode exercitável em dev sem precisar do
 * servidor whisper.cpp/faster-whisper-server no ar.
 *
 * Server contract documentado em `docs/sia-transcribe-server.md`.
 */

import { createWhisperTranscriber, type TranscribeAudioFn } from '@smartleader/ui';

const MOCK_TRANSCRIPTS: readonly string[] = [
  'Preciso entender como o time tá se sentindo essa semana, vamos olhar os números do clima.',
  'Quero criar uma pesquisa de pulse rápida, focada em bem-estar e produtividade.',
  'Me ajuda a estruturar uma conversa de feedback construtivo com a Ana sobre comunicação.',
  'Vamos revisar os PDIs do meu time, especialmente os que estão atrasados.',
  'Tô com dúvida sobre a NR-1, quais ações eu preciso fazer este mês para o meu setor.',
  'Resume os pontos principais da última pesquisa de clima e onde tem mais alerta.',
];

let mockIndex = 0;
const mockTranscriber: TranscribeAudioFn = async () => {
  await new Promise((r) => setTimeout(r, 700));
  const text = MOCK_TRANSCRIPTS[mockIndex % MOCK_TRANSCRIPTS.length];
  mockIndex += 1;
  return text;
};

function buildTranscriber(): TranscribeAudioFn {
  const url = import.meta.env.VITE_SIA_TRANSCRIBE_URL as string | undefined;
  const authToken = import.meta.env.VITE_SIA_TRANSCRIBE_AUTH_TOKEN as string | undefined;
  if (!url) return mockTranscriber;
  return createWhisperTranscriber({ url, authToken });
}

export const siaTranscribeAudio: TranscribeAudioFn = buildTranscriber();
