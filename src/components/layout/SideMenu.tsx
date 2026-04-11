import { useSidebarVariant } from '../../hooks/useSidebarVariant';
import SideMenuClassic from './SideMenuClassic';
import SideMenuModern from './SideMenuModern';

export default function SideMenu() {
  const { isModern } = useSidebarVariant();
  return isModern ? <SideMenuModern /> : <SideMenuClassic />;
}
