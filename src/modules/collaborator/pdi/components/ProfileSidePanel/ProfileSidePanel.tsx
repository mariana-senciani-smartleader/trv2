import { useState } from 'react';
import type { Person } from '../../data/types';
import { useFlow } from '../../hooks/useFlow';
import { ProfileResults } from '../ProfilePanel/ProfilePanel';
import { SelfAssessmentDrawer } from '../panels/SelfAssessmentDrawer';
import { ConsolidatedReportModal } from '../modals/ConsolidatedReportModal';
import styles from './ProfileSidePanel.module.css';

export interface ProfileSidePanelProps {
  person: Person;
}

export function ProfileSidePanel({ person }: ProfileSidePanelProps) {
  const { relation } = useFlow();
  const isLeader = relation === 'leader';
  const [selfOpen, setSelfOpen] = useState(false);
  const [consolidatedOpen, setConsolidatedOpen] = useState(false);

  return (
    <aside className={styles.panel} aria-label="Resultados do avaliado">
      <div className={styles.scroll}>
        <ProfileResults
          person={person}
          onOpenSelf={() => setSelfOpen(true)}
          onOpenConsolidated={() => setConsolidatedOpen(true)}
        />
      </div>

      {isLeader && (
        <>
          <SelfAssessmentDrawer open={selfOpen} onClose={() => setSelfOpen(false)} />
          <ConsolidatedReportModal open={consolidatedOpen} onClose={() => setConsolidatedOpen(false)} />
        </>
      )}
    </aside>
  );
}
