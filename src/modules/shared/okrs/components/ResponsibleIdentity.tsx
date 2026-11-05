import { AvatarLabelGroup } from '@smartleader/ui';
import { getCollaboratorMeta } from '../logic/collaborators';
import { getAvatarUrl } from '../logic/avatars';
import { getInitials } from '../logic/format';

interface ResponsibleIdentityProps {
  /** Nome do responsável escolhido no ResponsibleSelect. */
  name: string;
}

/**
 * Card de identidade do responsável · avatar + nome + "cargo, setor". Substitui o
 * campo Setor/Área nos formulários de KR: o setor não é configurável porque é
 * sempre o do responsável. Não renderiza nada enquanto o nome não bater num
 * colaborador conhecido (cadastro em logic/collaborators).
 */
export default function ResponsibleIdentity({ name }: ResponsibleIdentityProps) {
  const meta = getCollaboratorMeta(name);
  if (!meta) return null;
  return (
    <AvatarLabelGroup
      size="lg"
      src={getAvatarUrl(name)}
      initials={getInitials(name)}
      title={name}
      supportingText={`${meta.role} · ${meta.sector}`}
    />
  );
}
