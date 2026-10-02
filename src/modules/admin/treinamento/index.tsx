import { lazy, Suspense } from 'react';

/* Lazy load · evita carregar Tailwind + Radix + os ~100 componentes da
   universidade no bundle inicial do Nutshell. So baixa quando o usuario
   navega pra Treinamento pela primeira vez. */
const UniversidadeApp = lazy(() => import('./universidade/UniversidadeApp'));

export default function TreinamentoModule() {
  return (
    <Suspense fallback={null}>
      <UniversidadeApp />
    </Suspense>
  );
}
