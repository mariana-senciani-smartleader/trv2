import { useState } from 'react'
import { Button, Checkbox, Modal } from '@smartleader/ui'
import type { AcademyDraft } from '@/lib/studio/studio-types'
import { duplicateAcademy } from '@/lib/studio/studio-persistence'

export function DuplicateAcademyModal({ academy, onClose, onCreated }: {
  academy: AcademyDraft
  onClose: () => void
  onCreated: (academy: AcademyDraft) => void
}) {
  const [copyAudience, setCopyAudience] = useState(false)
  const [error, setError] = useState('')
  function duplicate() {
    try {
      const copy = duplicateAcademy(academy.id, { copyAudience })
      if (!copy) throw new Error('A academia não está mais disponível.')
      onCreated(copy)
      onClose()
    } catch {
      setError('Não foi possível duplicar. Verifique o armazenamento do navegador e tente novamente.')
    }
  }
  return <Modal open onClose={onClose} title="Duplicar academia" size="sm"
    subtitle={`Uma cópia de “${academy.name}” será criada como rascunho, com os conteúdos e a aparência, sem histórico de publicação.`}
    actions={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={duplicate}>Criar cópia</Button></>}>
    <label><Checkbox checked={copyAudience} onChange={setCopyAudience} /> Copiar também a segmentação de público</label>
    <p>Sem essa opção, será necessário definir o público antes de publicar a cópia.</p>
    {error && <p role="alert">{error}</p>}
  </Modal>
}
