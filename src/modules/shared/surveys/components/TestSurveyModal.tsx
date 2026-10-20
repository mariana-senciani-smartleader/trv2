import { Button, Modal } from '@smartleader/ui';

interface TestSurveyModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmação de "Testar pesquisa" · cópia do Smartleader atual (`researchDetails/Header`,
 * `testResearch`). Testar ENVIA a pesquisa pra quem for escolhido pra fase de teste, então
 * pede confirmação; pré-visualizar não envia nada e não passa por aqui.
 *
 * O legado escreve "para testaram a pesquisa"; aqui o erro de digitação foi corrigido.
 */
export function TestSurveyModal({ open, onCancel, onConfirm }: TestSurveyModalProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title="Testar pesquisa?"
      divider={false}
      actionsType="horizontalFill"
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Agora não
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            Testar pesquisa
          </Button>
        </>
      }
    >
      Ao ativar o teste, apenas os participantes selecionados para essa fase irão receber a notificação para
      testarem a pesquisa.
    </Modal>
  );
}
