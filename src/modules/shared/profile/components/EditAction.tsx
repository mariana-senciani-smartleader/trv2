import { Button, Icon } from '@smartleader/ui';

/**
 * Botão de editar seção · ícone só, no canto direito do card.
 *
 * `Button` tertiary do DS, e não um `<button>` próprio: o hover à mão usava
 * `--sl-gray-50`, que é claro nos dois temas, então no escuro o realce sumia.
 */
export function EditAction({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <Button variant="tertiary" size="sm" iconOnly aria-label={`Editar ${label}`} onClick={onClick}>
      <Icon name="edit-02" variant="single" size={16} strokeWidth={1.75} />
    </Button>
  );
}

export default EditAction;
