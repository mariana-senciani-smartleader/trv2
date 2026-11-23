import { Tag, type TagProps } from '@smartleader/ui';

import { PROGRESS_LABEL, type ProgressStatus } from '../../rules/metrics';

const COLOR: Record<ProgressStatus, NonNullable<TagProps['color']>> = {
  'not-started': 'gray',
  'in-progress': 'warning',
  finished: 'success',
};

export function ProgressTag({ status }: { status: ProgressStatus }) {
  return (
    <Tag size="sm" icon="dot" color={COLOR[status]}>
      {PROGRESS_LABEL[status]}
    </Tag>
  );
}
