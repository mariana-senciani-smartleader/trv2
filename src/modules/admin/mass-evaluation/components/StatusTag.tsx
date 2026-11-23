import { Tag, type TagProps } from '@smartleader/ui';

import { STATUS_LABEL } from '../rules/status';
import type { EvaluationStatus } from '../types';


const STATUS_COLOR: Record<EvaluationStatus, NonNullable<TagProps['color']>> = {
  draft: 'gray',
  released: 'brand',
  completed: 'success',
  archived: 'warning',
};

export function StatusTag({ status }: { status: EvaluationStatus }) {
  return (
    <Tag size="sm" icon="dot" color={STATUS_COLOR[status]}>
      {STATUS_LABEL[status]}
    </Tag>
  );
}
