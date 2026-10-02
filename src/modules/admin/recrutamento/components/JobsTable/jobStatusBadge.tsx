import type { ReactNode } from 'react';
import { Icon, Badge, type BadgeColor, type BadgeIcon } from '@smartleader/ui';
import { type JobStatus, JOB_STATUS_LABEL } from '../../data/types';

/* Badge de status da vaga (dot colorido + snowflake pra congelada). Fonte única
   usada pela listagem (JobsTable) e pelo header de "Acompanhar vaga". */
interface StatusBadgeConfig {
  color: BadgeColor;
  icon: BadgeIcon;
  iconNode?: ReactNode;
}

const STATUS_BADGE: Record<JobStatus, StatusBadgeConfig> = {
  ativa: { color: 'success', icon: 'dot' },
  encerrada: { color: 'gray', icon: 'dot' },
  rascunho: { color: 'warning', icon: 'dot' },
  congelada: {
    color: 'brand',
    icon: 'icon-leading',
    iconNode: <Icon name="snowflake-01" size={12} />,
  },
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const cfg = STATUS_BADGE[status];
  return (
    <Badge type="badge-modern" color={cfg.color} icon={cfg.icon} iconLeading={cfg.iconNode}>
      {JOB_STATUS_LABEL[status]}
    </Badge>
  );
}
