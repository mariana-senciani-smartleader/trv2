import { TRAINING_DEMO_LOCK } from '../features';
import type { NavItemData, NavigationConfig, SubMenuItem } from './types';

/**
 * Trava o menu no foco do teste · só Treinamento > Conteúdos fica navegável.
 * Item com filho liberado continua ativo (senão o caminho até ele fecharia).
 */
const OPEN_TOP_ID = 'treinamento';
const OPEN_LEAF_ID = 'tr-conteudos';

function lockSub(item: SubMenuItem): SubMenuItem {
  if (item.children) {
    const children = item.children.map(lockSub);
    return { ...item, children, disabled: children.every((child) => child.disabled) };
  }
  return { ...item, disabled: item.id !== OPEN_LEAF_ID };
}

function lockTop(item: NavItemData): NavItemData {
  if (item.id !== OPEN_TOP_ID) return { ...item, disabled: true };
  return { ...item, subMenu: item.subMenu?.map(lockSub) };
}

export function applyTrainingDemoLock(config: NavigationConfig): NavigationConfig {
  if (!TRAINING_DEMO_LOCK) return config;
  return { mainNavItems: config.mainNavItems.map(lockTop), footerNavItems: config.footerNavItems.map(lockTop) };
}
