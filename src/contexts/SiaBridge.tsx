import { useCallback, useMemo, type ReactNode } from 'react';
import { SiaProvider, type SiaScreenContext } from '@smartleader/ui';
import { useNavigation } from '../hooks/useNavigation';
import { useNavigationItems } from '../hooks/useNavigationItems';
import { useProfile } from '../hooks/useProfile';
import type { NavItemData, SubMenuItem } from '../config/navigation/types';
import {
  SMARTLEADER_SYSTEM_SKILLS,
  MODULE_TO_SUGGESTED_SKILLS,
  SUGGESTED_PROMPTS,
  FALLBACK_WELCOME_SKILL_IDS,
} from '../config/siaSystemSkills';
import {
  routineCatalogForRole,
  recipientOptionsForRole,
  mockExecuteRoutine,
} from '../config/siaRoutines';
import { siaTranscribeAudio } from '../config/siaTranscribe';

/* Mapa id → label dos itens de navegação (inclui submenus aninhados) · fonte
   de verdade dos rótulos pro indicador "Vendo: X" da SIA. */
function collectSubLabels(items: readonly SubMenuItem[], map: Map<string, string>): void {
  for (const item of items) {
    map.set(item.id, item.label);
    if (item.children) collectSubLabels(item.children, map);
  }
}
function collectLabels(items: readonly NavItemData[], map: Map<string, string>): void {
  for (const item of items) {
    map.set(item.id, item.label);
    if (item.subMenu) collectSubLabels(item.subMenu, map);
  }
}

/* Bridge entre o Navigation context e o SiaProvider do `@smartleader/ui` ·
   precisa rodar dentro do NavigationProvider pra ler `activeModuleId` e
   alimentar o welcome state com chips contextualizados por módulo. */
export function SiaBridge({ children }: { children: ReactNode }) {
  const { activeModuleId } = useNavigation();
  const nav = useNavigationItems();
  const { currentProfile } = useProfile();

  /* Catálogo de rotinas + destinatários scoped pelo role ativo · admin opera no
     nível da empresa, líder no time, colaborador no individual. */
  const routineActionCatalog = useMemo(
    () => routineCatalogForRole(currentProfile),
    [currentProfile],
  );
  const routineRecipientOptions = useMemo(
    () => recipientOptionsForRole(currentProfile),
    [currentProfile],
  );

  const labelMap = useMemo(() => {
    const map = new Map<string, string>();
    collectLabels(nav.mainNavItems, map);
    collectLabels(nav.footerNavItems, map);
    return map;
  }, [nav]);

  /* Captura o contexto da tela atual pro modo painel · módulo ativo + snapshot
     de texto do container do módulo. Roda on open / troca de módulo (a SIA
     chama). Hoje é só plumbing · alimenta o LLM real no futuro. */
  const screenContextProvider = useCallback((): SiaScreenContext | null => {
    if (typeof document === 'undefined') return null;
    const el = document.getElementById('sl-module-content');
    const text = el?.innerText ?? '';
    return {
      moduleId: activeModuleId ?? null,
      moduleLabel: labelMap.get(activeModuleId) ?? activeModuleId,
      snapshot: text.replace(/\s+/g, ' ').trim().slice(0, 4000),
      capturedAt: Date.now(),
    };
  }, [activeModuleId, labelMap]);

  return (
    <SiaProvider
      systemSkills={SMARTLEADER_SYSTEM_SKILLS}
      moduleToSuggestedSkills={MODULE_TO_SUGGESTED_SKILLS}
      suggestedPrompts={SUGGESTED_PROMPTS}
      fallbackWelcomeSkillIds={FALLBACK_WELCOME_SKILL_IDS}
      transcribeAudio={siaTranscribeAudio}
      currentModuleId={activeModuleId ?? undefined}
      screenContextProvider={screenContextProvider}
      routineActionCatalog={routineActionCatalog}
      routineRecipientOptions={routineRecipientOptions}
      executeRoutine={mockExecuteRoutine}
      allowCustomRoutine
    >
      {children}
    </SiaProvider>
  );
}
