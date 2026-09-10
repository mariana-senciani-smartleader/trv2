import { useCallback, useState } from 'react';
import { readEvaluationSettings, writeEvaluationSettings } from '../lib/settingsStore';
import type { EvaluationSettings } from '../types';

export interface UseEvaluationSettings {
  settings: EvaluationSettings;
  /** Commita um estado novo · grava no localStorage e atualiza a tela. */
  save: (next: EvaluationSettings) => void;
}

/**
 * Configurações do ciclo avaliativo · lê do localStorage no primeiro render e
 * grava a cada save. O drawer edita um draft próprio e só chama `save` no botão
 * "Salvar".
 *
 * Consumidor único hoje (a tela de Avaliações). Se uma segunda tela passar a ler
 * o mesmo estado, promover pra Context split (`.nutshell/conventions/contexts.md`).
 */
export function useEvaluationSettings(): UseEvaluationSettings {
  const [settings, setSettings] = useState<EvaluationSettings>(readEvaluationSettings);

  const save = useCallback((next: EvaluationSettings) => {
    writeEvaluationSettings(next);
    setSettings(next);
  }, []);

  return { settings, save };
}
