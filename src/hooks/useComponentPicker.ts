import { useContext } from 'react';
import { ComponentPickerContext } from '../contexts/ComponentPickerContext';

export function useComponentPicker() {
  return useContext(ComponentPickerContext);
}
