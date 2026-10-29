import { AvatarLabelGroup } from '@smartleader/ui';

import { photoOf } from '../../../performance/data/avatars';
import { initialsOf } from '../../data/employees';
import type { Employee } from '../../types';

export function PersonCell({ employee }: { employee: Employee }) {
  return (
    <AvatarLabelGroup
      size="sm"
      src={employee.avatarUrl ?? photoOf(employee.name)}
      initials={initialsOf(employee.name)}
      color={employee.avatarColor}
      title={employee.name}
      supportingText={`${employee.jobRole} · ${employee.department}`}
    />
  );
}
