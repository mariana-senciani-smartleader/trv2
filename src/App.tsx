import AppShell from './components/layout/AppShell';
import InicioModule from './modules/inicio';

export default function App() {
  return (
    <AppShell subHeaderVariant="none">
      <InicioModule />
    </AppShell>
  );
}
