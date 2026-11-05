import { EmptyState, Icon } from '@smartleader/ui';

/** Aba que ainda não foi migrada · existe pra estrutura da tela ficar inteira. */
export function NotMigrated({ name }: { name: string }) {
  return (
    <EmptyState
      icon={<Icon name="tool-02" size={24} />}
      title={`${name} ainda não está no Nutshell`}
      subtitle="Esta parte ainda não foi construída neste protótipo."
    />
  );
}
