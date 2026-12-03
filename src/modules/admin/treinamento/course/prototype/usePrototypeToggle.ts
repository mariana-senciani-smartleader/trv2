import { useNavigate } from 'react-router';
import { setAdminFill, setLearnerFill, usePrototypeState, type PrototypeFill } from '../data/prototypeState';
import { PROTOTYPE_COURSE_ID } from '../data/seed';
import { courseEditorPath } from '../routes';

export interface PrototypeToggle {
  fill: PrototypeFill;
  label: string;
  ariaLabel: string;
  toggle: () => void;
}

const LABELS: Record<'admin' | 'collaborator', Record<PrototypeFill, string>> = {
  admin: { empty: 'Empty', filled: 'Preenchido' },
  collaborator: { empty: 'Não respondido', filled: 'Respondido' },
};

/**
 * Botão de estado do protótipo · só admin (curso vazio ou preenchido) e
 * colaborador (curso não respondido ou respondido). Cada troca leva pra tela
 * onde o estado aparece: o editor do curso ou o catálogo de Treinamento.
 */
export function usePrototypeToggle(profile: string): PrototypeToggle | null {
  const state = usePrototypeState();
  const navigate = useNavigate();
  if (profile !== 'admin' && profile !== 'collaborator') return null;

  const role = profile === 'admin' ? 'admin' : 'collaborator';
  const fill = role === 'admin' ? state.admin : state.learner;
  const next: PrototypeFill = fill === 'filled' ? 'empty' : 'filled';
  const label = LABELS[role][fill];

  return {
    fill,
    label,
    ariaLabel: `Estado do protótipo: ${label}. Trocar para ${LABELS[role][next]}`,
    toggle: () => {
      if (role === 'admin') {
        setAdminFill(next);
        navigate(courseEditorPath(PROTOTYPE_COURSE_ID));
      } else {
        setLearnerFill(next);
        navigate('/training/contents');
      }
    },
  };
}
