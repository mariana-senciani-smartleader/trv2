import { ModuleHeader, SegmentedControl } from '@smartleader/ui';
import { ToastProvider } from '../../../collaborator/pdi/components/Toast/ToastProvider';
import CurrentCustomFields from './current/CurrentCustomFields';
import { setPresentation, type Presentation } from './data/presentation';
import { usePresentation } from './hooks/usePresentation';
import NewCustomFields from './new/NewCustomFields';

/**
 * Setup > Configurações Avançadas > Campos Personalizados. O seletor "Atual |
 * Dw | Md" é coisa do protótipo: Atual é a réplica da produção (baseline); Dw e
 * Md são o campo configurável do card 86af8h45d, com o editor em painel lateral
 * (drawer) ou em modal. Cada apresentação tem o próprio estado; recarregar a
 * página volta ao seed.
 */
export default function CustomFieldsView() {
  const presentation = usePresentation();

  return (
    <ToastProvider>
      <ModuleHeader
        title="Campos Personalizados"
        subtitle="Campos extras do perfil do colaborador e quem pode ver e editar cada um."
        titleTrailing={
          <SegmentedControl<Presentation>
            ariaLabel="Apresentação da tela"
            value={presentation}
            onChange={setPresentation}
            options={[
              { value: 'current', label: 'Atual' },
              { value: 'drawer', label: 'Dw' },
              { value: 'modal', label: 'Md' },
            ]}
          />
        }
      />
      {presentation === 'current' ? (
        <CurrentCustomFields />
      ) : (
        /* `key` separa o estado das duas variações, como a Atual já tem o dela. */
        <NewCustomFields key={presentation} editor={presentation} />
      )}
    </ToastProvider>
  );
}
