import { createContext } from 'react';

export type NewsPopVariant = 'image' | 'gif' | 'video';

export interface NewsPopContextValue {
  isOpen: boolean;
  variant: NewsPopVariant;
  dismiss: () => void;
}

export const NewsPopContext = createContext<NewsPopContextValue>({
  isOpen: false,
  variant: 'image',
  dismiss: () => {},
});
