import HierarchyView from './components/HierarchyView';

/* Hierarchy module · persona-based org chart. The VisibilityFlagsProvider lives
   at the app root (main.tsx) so the navigation layer can also read the flags to
   gate the collaborator menu · Admin config and the chart share that state. */
export default function HierarquiaModule() {
  return <HierarchyView />;
}
