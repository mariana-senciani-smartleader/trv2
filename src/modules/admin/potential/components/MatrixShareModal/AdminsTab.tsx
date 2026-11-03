import { AvatarLabelGroup, Checkbox, Table } from '@smartleader/ui';
import type { TableColumn } from '@smartleader/ui';
import { ADMINS, initialsOf, photoSrc, type Admin } from '../../data/people';
import type { AdminShare } from '../../rules/share';
import styles from './MatrixShareModal.module.css';

const FLAGS: { key: keyof AdminShare; label: string }[] = [
  { key: 'view', label: 'Ver' },
  { key: 'edit', label: 'Editar' },
  { key: 'calibrate', label: 'Calibrar' },
];

const EMPTY: AdminShare = { view: false, edit: false, calibrate: false };

interface AdminsTabProps {
  admins: Record<string, AdminShare>;
  onFlagChange: (adminIds: string[], flag: keyof AdminShare, value: boolean) => void;
}

/** Administradores comuns · mesma regra da produção, com a cascata explicada na tela. */
export function AdminsTab({ admins, onFlagChange }: AdminsTabProps) {
  const allIds = ADMINS.map((admin) => admin.id);

  const columns: TableColumn<Admin>[] = [
    {
      key: 'admin',
      header: 'Administrador',
      wrap: true,
      render: (admin) => (
        <AvatarLabelGroup
          size="sm"
          initials={initialsOf(admin.name)}
          src={photoSrc(admin.photo)}
          title={admin.name}
          supportingText={admin.email}
        />
      ),
    },
    ...FLAGS.map<TableColumn<Admin>>(({ key, label }) => {
      const checkedCount = ADMINS.filter((admin) => admins[admin.id]?.[key]).length;
      return {
        key,
        width: 120,
        header: (
          <Checkbox
            size="sm"
            checked={checkedCount === ADMINS.length}
            indeterminate={checkedCount > 0 && checkedCount < ADMINS.length}
            onChange={(value) => onFlagChange(allIds, key, value)}
          >
            {label}
          </Checkbox>
        ),
        render: (admin) => (
          <Checkbox
            size="sm"
            aria-label={`${label} · ${admin.name}`}
            checked={(admins[admin.id] ?? EMPTY)[key]}
            onChange={(value) => onFlagChange([admin.id], key, value)}
          />
        ),
      };
    }),
  ];

  return (
    <div className={styles.tabBody}>
      <p className={styles.lead}>
        <strong className={styles.leadStrong}>Administradores comuns</strong> acessam somente as matrizes compartilhadas com eles. Editar permite alterar eixos,
        composição e pessoas da matriz. Calibrar permite mover pessoas entre os quadrantes. As duas permissões incluem
        Ver.
      </p>
      <Table columns={columns} data={ADMINS} rowKey="id" size="sm" />
    </div>
  );
}
