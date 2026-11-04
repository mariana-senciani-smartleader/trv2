import { useCallback, useMemo, useState } from 'react';
import { Sia, SiaProvider, useSia } from '@smartleader/ui';
import RecrutamentoListView from './views/RecrutamentoListView';
import NovaVagaView from './views/NovaVagaView';
import AcompanharVagaView from './views/AcompanharVagaView';
import { ToastProvider } from '../../../components/Toast/ToastProvider';
import type { Job } from './data/types';
import { buildEditState } from './data/mock-vaga-completa';
import {
  RecrutamentoNavContext,
  type RecrutamentoNav,
  type RecrutamentoView,
} from './components/Sia/RecrutamentoNavContext';
import { SiaVagaActions } from './components/Sia/SiaVagaActions';
import { useRecrutamentoNav } from './hooks/useRecrutamentoNav';

/* Roteia entre listagem e criação · vive DENTRO do SiaProvider pra poder abrir
   a SIA (useSia) no clique de "Nova vaga". */
function RecrutamentoRouter() {
  const sia = useSia();
  const { view, editingJob, trackingJob, goToList } = useRecrutamentoNav();

  if (view === 'list') {
    return <RecrutamentoListView onCreateClick={() => sia.open()} />;
  }
  /* Acompanhar · gestão de candidatos da vaga · key={job.id} remonta a view ao
     trocar de vaga (re-seed dos candidatos mockados). */
  if (view === 'acompanhar' && trackingJob) {
    return <AcompanharVagaView key={trackingJob.id} job={trackingJob} onExit={goToList} />;
  }
  /* Edição · key={job.id} remonta a view ao trocar de vaga (re-seed do form +
     re-init do snapshot de dirty). */
  if (view === 'edit' && editingJob) {
    return (
      <NovaVagaView
        key={editingJob.id}
        mode="edit"
        editTitle={editingJob.title}
        initialState={buildEditState(editingJob)}
        onExit={goToList}
      />
    );
  }
  return <NovaVagaView onExit={goToList} />;
}

export default function RecrutamentoModule() {
  const [view, setView] = useState<RecrutamentoView>('list');
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [trackingJob, setTrackingJob] = useState<Job | null>(null);

  const goToCreate = useCallback(() => {
    setView('create');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goToEdit = useCallback((job: Job) => {
    setEditingJob(job);
    setView('edit');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goToTrack = useCallback((job: Job) => {
    setTrackingJob(job);
    setView('acompanhar');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goToList = useCallback(() => {
    setEditingJob(null);
    setTrackingJob(null);
    setView('list');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const nav = useMemo<RecrutamentoNav>(
    () => ({ view, editingJob, trackingJob, goToCreate, goToEdit, goToTrack, goToList }),
    [view, editingJob, trackingJob, goToCreate, goToEdit, goToTrack, goToList],
  );

  return (
    <ToastProvider>
      <RecrutamentoNavContext.Provider value={nav}>
        <SiaProvider
          currentModuleId="recrutamento"
          seedOnFirstUse={false}
          welcomeTitle="Qual vaga você quer criar hoje?"
          inputPlaceholder="Descreva que tipo de vaga você quer criar..."
          welcomeActions={<SiaVagaActions />}
        >
          <RecrutamentoRouter />
          <Sia />
        </SiaProvider>
      </RecrutamentoNavContext.Provider>
    </ToastProvider>
  );
}
