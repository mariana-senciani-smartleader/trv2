import type { CustomFieldFlag } from '../types';

/* As cinco chaves na ordem da produção · a ajuda diz o efeito no perfil do
   colaborador, que é onde o admin não está olhando quando liga a chave. O
   admin vê e edita todos os campos, com qualquer combinação. */
export const FLAG_COLUMNS: { flag: CustomFieldFlag; header: string; help: string }[] = [
  {
    flag: 'blockedLeader',
    header: 'Bloquear líder?',
    help: 'Ligado, o líder vê o campo no perfil do liderado, mas não edita o valor.',
  },
  {
    flag: 'blockedCollaborator',
    header: 'Bloquear colaborador?',
    help: 'Ligado, o colaborador vê o campo no próprio perfil, mas não edita o valor.',
  },
  {
    flag: 'visibleLeader',
    header: 'Visível para líder?',
    help: 'Desligado, o campo não aparece para o líder no perfil dos liderados.',
  },
  {
    flag: 'visibleCollaborator',
    header: 'Visível para colaborador?',
    help: 'Desligado, o campo não aparece para o colaborador no próprio perfil.',
  },
  {
    flag: 'availableInFilter',
    header: 'Disponível em filtro',
    help: 'Ligado, o campo vira opção de segmentação no Filtro Smart.',
  },
];
