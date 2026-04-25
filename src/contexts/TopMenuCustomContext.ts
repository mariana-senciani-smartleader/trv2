import { createContext } from 'react';

export interface TopMenuCustomColors {
  headerBg: string;
  headerBorder: string;
}

export interface TopMenuCustomContextValue {
  colors: TopMenuCustomColors;
  setColors: (colors: TopMenuCustomColors) => void;
}

export const TOPMENU_DEFAULT_COLORS: TopMenuCustomColors = {
  headerBg: '#101828',
  headerBorder: '#ef6820',
};

export const TopMenuCustomContext = createContext<TopMenuCustomContextValue>({
  colors: TOPMENU_DEFAULT_COLORS,
  setColors: () => {},
});
