import { Avatar, AvatarGroup, Tooltip } from '@smartleader/ui';
import { getAvatarUrl } from '../logic/avatars';
import { getInitials } from '../logic/format';

interface KrAvatarsWithTooltipsProps {
  responsible: string;
  manager?: string;
}

export default function KrAvatarsWithTooltips({
  responsible,
  manager,
}: KrAvatarsWithTooltipsProps) {
  const showManager = !!manager && manager !== responsible;

  return (
    <AvatarGroup size="sm">
      <Tooltip text={`Responsável: ${responsible}`} side="top">
        <Avatar
          size="sm"
          src={getAvatarUrl(responsible)}
          initials={getInitials(responsible)}
          alt={responsible}
          ring
        />
      </Tooltip>
      {showManager && (
        <Tooltip text={`Gestor: ${manager}`} side="top">
          <Avatar
            size="sm"
            src={getAvatarUrl(manager)}
            initials={getInitials(manager)}
            alt={manager}
            ring
          />
        </Tooltip>
      )}
    </AvatarGroup>
  );
}
