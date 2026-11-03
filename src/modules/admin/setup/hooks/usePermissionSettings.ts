import { useCallback, useState } from 'react';
import { readPermissionSettings, writePermissionSettings } from '../lib/permissionsStore';
import type { PermissionSettings } from '../types';

export interface UsePermissionSettings {
  settings: PermissionSettings;
  /** Commita um estado novo · grava no localStorage e atualiza a tela. */
  save: (next: PermissionSettings) => void;
}

/**
 * Permissões do Setup · lê do localStorage no primeiro render e grava a cada
 * save. O modal edita um draft próprio e só chama `save` no "Salvar permissões".
 *
 * Consumidor único hoje (a tela de Administradores). Se uma segunda tela passar
 * a ler o mesmo estado, promover pra Context split (`.nutshell/conventions/contexts.md`).
 */
export function usePermissionSettings(): UsePermissionSettings {
  const [settings, setSettings] = useState<PermissionSettings>(readPermissionSettings);

  const save = useCallback((next: PermissionSettings) => {
    writePermissionSettings(next);
    setSettings(next);
  }, []);

  return { settings, save };
}
