import { type ReactNode } from 'react';
import { SiaProvider } from '@smartleader/ui';
import { useNavigation } from '../hooks/useNavigation';
import {
  SMARTLEADER_SYSTEM_SKILLS,
  MODULE_TO_SUGGESTED_SKILLS,
  SUGGESTED_PROMPTS,
  FALLBACK_WELCOME_SKILL_IDS,
} from '../config/siaSystemSkills';
import { siaTranscribeAudio } from '../config/siaTranscribe';

/* Bridge entre o Navigation context e o SiaProvider do `@smartleader/ui` ·
   precisa rodar dentro do NavigationProvider pra ler `activeModuleId` e
   alimentar o welcome state com chips contextualizados por módulo. */
export function SiaBridge({ children }: { children: ReactNode }) {
  const { activeModuleId } = useNavigation();
  return (
    <SiaProvider
      systemSkills={SMARTLEADER_SYSTEM_SKILLS}
      moduleToSuggestedSkills={MODULE_TO_SUGGESTED_SKILLS}
      suggestedPrompts={SUGGESTED_PROMPTS}
      fallbackWelcomeSkillIds={FALLBACK_WELCOME_SKILL_IDS}
      transcribeAudio={siaTranscribeAudio}
      currentModuleId={activeModuleId ?? undefined}
    >
      {children}
    </SiaProvider>
  );
}
