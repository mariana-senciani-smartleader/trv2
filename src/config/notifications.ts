export type NotifChannel = 'central' | 'email';

export interface NotifItem {
  label: string;
  channels: NotifChannel[];
  defaults?: Partial<Record<NotifChannel, boolean>>;
}

export interface NotifGroup {
  name: string;
  items: NotifItem[];
}

export interface NotifSection {
  module: string;
  channels: NotifChannel[];
  groups: NotifGroup[];
}

export const NOTIF_DATA: NotifSection[] = [
  {
    module: 'Treinamento',
    channels: ['central', 'email'],
    groups: [
      {
        name: 'Fórum',
        items: [
          { label: 'Novos tópicos', channels: ['central', 'email'] },
          { label: 'Novos comentários em tópicos criados por você', channels: ['central', 'email'] },
        ],
      },
    ],
  },
  {
    module: 'Perfil',
    channels: ['central'],
    groups: [
      {
        name: 'Cadastros',
        items: [
          { label: 'Alteração no perfil do colaborador', channels: ['central'] },
        ],
      },
    ],
  },
  {
    module: 'Feedback',
    channels: ['central', 'email'],
    groups: [
      {
        name: 'Feedback',
        items: [
          { label: 'Novos Feedbacks', channels: ['central', 'email'] },
          { label: 'Novas respostas à solicitações de feedbacks', channels: ['central', 'email'] },
        ],
      },
    ],
  },
  {
    module: 'Marketplace',
    channels: ['central'],
    groups: [
      {
        name: 'Pedidos',
        items: [
          { label: 'Novo pedido', channels: ['central'] },
        ],
      },
      {
        name: 'Alerta de estoque',
        items: [
          { label: 'Alerta de estoque baixo', channels: ['central'] },
        ],
      },
    ],
  },
  {
    module: 'Metas',
    channels: ['central'],
    groups: [
      {
        name: 'Validação de metas',
        items: [
          { label: 'Nova meta aguardando validação', channels: ['central'], defaults: { central: true } },
          { label: 'Meta revisada aguardando validação', channels: ['central'], defaults: { central: true } },
        ],
      },
      {
        name: 'Apuração de metas',
        items: [
          { label: 'Resultado da apuração', channels: ['central'] },
        ],
      },
    ],
  },
  {
    module: 'Desempenho',
    channels: ['central', 'email'],
    groups: [
      {
        name: 'PDI',
        items: [
          { label: 'Alteração no Status do PDI', channels: ['central', 'email'] },
          { label: 'PDI em Atraso', channels: ['central', 'email'] },
        ],
      },
    ],
  },
  {
    module: 'Reuniões',
    channels: ['central'],
    groups: [
      {
        name: 'Reuniões 1:1',
        items: [
          { label: 'Lembrete de reunião', channels: ['central'] },
        ],
      },
    ],
  },
];

export function buildDefaultNotifState(): Record<string, boolean> {
  const state: Record<string, boolean> = {};
  for (const section of NOTIF_DATA) {
    for (const group of section.groups) {
      for (const item of group.items) {
        for (const ch of item.channels) {
          const key = `${section.module}:${group.name}:${item.label}:${ch}`;
          state[key] = item.defaults?.[ch] ?? false;
        }
      }
    }
  }
  return state;
}
