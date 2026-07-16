import { lazy, Suspense } from 'react';

import '../treinamento/universidade/app/globals.css';
import '../treinamento/universidade/styles/sml-ui-overrides.css';

const StudioRouter = lazy(() => import('../treinamento/universidade/StudioRouter'));

export default function UniversidadeCorporativaModule() {
  return (
    <Suspense fallback={null}>
      <StudioRouter />
    </Suspense>
  );
}
