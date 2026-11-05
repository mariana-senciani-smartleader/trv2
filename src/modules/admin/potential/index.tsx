import { Navigate, Route, Routes } from 'react-router';
import { ContentContainer, EmptyState, Icon, ModuleHeader } from '@smartleader/ui';
import { pathForSub } from '../../../config/navigation/routes';
import { MatrixListView } from './views/MatrixListView';

function SuccessionNotMigrated() {
  return (
    <>
      <ModuleHeader title="Sucessão" />
      <ContentContainer>
        <EmptyState
          icon={<Icon name="tool-02" size={24} />}
          title="Sucessão ainda não está no Nutshell"
          subtitle="Este protótipo contempla somente o compartilhamento das matrizes."
        />
      </ContentContainer>
    </>
  );
}

/** Potencial (`/potential/*`) · admin. Matrizes é a frente do card 86akajpem. */
export default function PotentialModule() {
  return (
    <Routes>
      <Route path="matrices" element={<MatrixListView />} />
      <Route path="succession" element={<SuccessionNotMigrated />} />
      <Route path="*" element={<Navigate to={pathForSub('potencial', 'matrizes')} replace />} />
    </Routes>
  );
}
