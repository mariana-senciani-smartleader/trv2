import { VisibilityFlagsProvider } from './context/VisibilityFlagsProvider';
import HierarchyView from './components/HierarchyView';

/* Hierarchy module · persona-based org chart. The visibility flags provider is
   scoped here so Admin configuration and the chart share the same state, and
   it persists to localStorage across persona switches. */
export default function HierarquiaModule() {
  return (
    <VisibilityFlagsProvider>
      <HierarchyView />
    </VisibilityFlagsProvider>
  );
}
