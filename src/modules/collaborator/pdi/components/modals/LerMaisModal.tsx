import { Button, Modal } from '@smartleader/ui';
import { EVALUATIONS } from '../../data/mock';

export interface LerMaisModalProps {
  open: boolean;
  onClose: () => void;
}

const EVALUATION = EVALUATIONS[0];

export function LerMaisModal({ open, onClose }: LerMaisModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={EVALUATION.title}
      actions={
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)', fontSize: 'var(--sl-text-sm)', lineHeight: 1.6, color: 'var(--sl-text-tertiary)' }}>
        <p style={{ margin: 0 }}>
          Esta avaliação tem como objetivo promover uma reflexão estruturada sobre o desempenho profissional ao
          longo do período avaliado.
        </p>
        <p style={{ margin: 0 }}>
          Durante esse processo, serão analisados aspectos relacionados a resultados, competências e comportamentos
          no ambiente de trabalho. A avaliação busca incentivar o desenvolvimento contínuo, fortalecer a comunicação
          entre colaboradores e líderes e identificar oportunidades de melhoria e crescimento.
        </p>
        <p style={{ margin: 0 }}>
          Pedimos que todas as respostas sejam feitas com atenção, sinceridade e responsabilidade, considerando
          fatos e experiências reais do período.
        </p>
        <p style={{ margin: 0 }}>
          Esse é um momento importante para reconhecer conquistas, alinhar expectativas e construir juntos os
          próximos passos do desenvolvimento profissional.
        </p>
      </div>
    </Modal>
  );
}
