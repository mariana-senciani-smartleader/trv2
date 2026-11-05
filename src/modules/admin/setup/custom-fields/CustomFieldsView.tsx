import { ModuleHeader } from '@smartleader/ui';
import CustomFieldsList from './CustomFieldsList';

/**
 * Setup > Configurações Avançadas > Campos Personalizados · campo configurável
 * do card 86af8h45d (variação Md, aceita em 22/10/2026). Os campos vivem em
 * estado local: recarregar a página volta ao seed.
 */
export default function CustomFieldsView() {
  return (
    <>
      <ModuleHeader
        title="Campos Personalizados"
        subtitle="Campos extras do perfil do colaborador e quem pode ver e editar cada um."
      />
      <CustomFieldsList />
    </>
  );
}
