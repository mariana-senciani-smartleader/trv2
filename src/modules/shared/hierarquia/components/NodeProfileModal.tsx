import { useEffect } from 'react';
import { Avatar, Button, Icon } from '@smartleader/ui';
import type { IconName } from '@smartleader/ui';
import type { AuthorizedProfile } from '../types';
import styles from './NodeProfileModal.module.css';

const COVER_URL = '/assets/profiles/profile-cover.png';

interface NodeProfileModalProps {
  profile: AuthorizedProfile | null;
  open: boolean;
  onClose: () => void;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

interface InfoRow {
  icon: IconName;
  label: string;
  value: string;
}

function InfoGroup({ title, rows }: { title: string; rows: InfoRow[] }) {
  if (rows.length === 0) return null;
  return (
    <section className={styles.group}>
      <p className={styles.groupTitle}>{title}</p>
      <dl className={styles.rows}>
        {rows.map((row) => (
          <div key={row.label} className={styles.row}>
            <dt className={styles.rowLabel}>
              <Icon name={row.icon} variant="single" size={15} strokeWidth={1.75} />
              {row.label}
            </dt>
            <dd className={styles.rowValue}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function NodeProfileModal({ profile, open, onClose }: NodeProfileModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!profile || !open) return null;

  const basicRows: InfoRow[] = [
    { icon: 'briefcase-01', label: 'Nível', value: profile.basics.level },
    { icon: 'dataflow-03', label: 'Área', value: profile.basics.area },
    { icon: 'user-01', label: 'Líder direto', value: profile.basics.directLeaderName ?? 'Topo da estrutura' },
    { icon: 'users-01', label: 'Lidera pessoas', value: profile.basics.leadsPeople ? 'Sim' : 'Não' },
  ];

  const contactRows: InfoRow[] = [];
  if (profile.basics.email) contactRows.push({ icon: 'mail-01', label: 'E-mail', value: profile.basics.email });
  if (profile.basics.phone) contactRows.push({ icon: 'phone', label: 'Telefone', value: profile.basics.phone });

  const complementaryRows: InfoRow[] = profile.complementary
    ? [
        { icon: 'marker-pin-01', label: 'Unidade', value: profile.complementary.unit },
        { icon: 'building-02', label: 'Diretoria', value: profile.complementary.board },
        { icon: 'globe-01', label: 'Regional', value: profile.complementary.regional },
        { icon: 'grid-01', label: 'Célula', value: profile.complementary.cell },
        { icon: 'clock', label: 'Turno', value: profile.complementary.shift },
        {
          icon: 'users-02',
          label: 'Co-líderes',
          value: profile.complementary.coLeaders.length > 0 ? profile.complementary.coLeaders.join(', ') : '-',
        },
        { icon: 'calendar', label: 'Admissão', value: formatDate(profile.complementary.admission) },
      ]
    : [];

  const operationalRows: InfoRow[] = profile.operational
    ? [
        { icon: 'hash-01', label: 'Matrícula', value: profile.operational.registration },
        ...profile.operational.customFields.map<InfoRow>((field) => ({
          icon: 'tag-01',
          label: field.label,
          value: field.value,
        })),
      ]
    : [];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label={`Perfil de ${profile.name}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.cover} style={{ backgroundImage: `url(${COVER_URL})` }}>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Fechar">
            <Icon name="x-close" variant="single" size={18} strokeWidth={2} />
          </button>
        </div>

        <div className={styles.identityRow}>
          <div className={styles.avatarWrap}>
            <Avatar size="2xl" src={profile.avatarUrl} initials={initialsOf(profile.name)} alt={profile.name} />
          </div>
        </div>

        <div className={styles.headerFixed}>
          <div className={styles.nameRow}>
            <div className={styles.nameBlock}>
              <p className={styles.name}>{profile.name}</p>
              <p className={styles.role}>{profile.role}</p>
            </div>
            {profile.canViewFullProfile && (
              <Button
                variant="secondary"
                size="sm"
                iconLeading={<Icon name="link-external-01" variant="single" size={16} strokeWidth={1.75} />}
              >
                Ver perfil completo
              </Button>
            )}
          </div>

          {profile.metrics && (
            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statLabel}>Metas</span>
                <span className={styles.statValue}>{profile.metrics.goals.toFixed(0)}%</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statLabel}>Competências</span>
                <span className={styles.statValue}>{profile.metrics.competencies.toFixed(0)}%</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statLabel}>Média</span>
                <span className={styles.statValue}>{profile.metrics.average.toFixed(0)}%</span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.body}>
          <InfoGroup title="Dados básicos" rows={basicRows} />

          {contactRows.length > 0 ? (
            <InfoGroup title="Contato" rows={contactRows} />
          ) : (
            <p className={styles.contactHidden}>
              <Icon name="lock-03" variant="single" size={14} strokeWidth={1.75} />
              Contato restrito pelas configurações de visibilidade
            </p>
          )}

          <InfoGroup title="Complementares" rows={complementaryRows} />
          <InfoGroup title="Operacionais" rows={operationalRows} />
        </div>
      </aside>
    </div>
  );
}
