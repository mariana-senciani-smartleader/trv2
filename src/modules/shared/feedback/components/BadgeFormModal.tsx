import { useRef, useState } from 'react';
import { Button, HelpIcon, Input, Modal, Toggle, Tooltip } from '@smartleader/ui';
import { Info, Plus, Upload } from 'lucide-react';
import { DEFAULT_BADGE_POINTS, type Badge, type BadgeDraft } from '../data/badges';
import { BadgeArt } from './BadgeArt';
import styles from './BadgeFormModal.module.css';

export interface BadgeFormModalProps {
  open: boolean;
  /** Emblema em edição · ausente = "Adicionar emblema". O pai remonta via `key` a cada abertura. */
  badge?: Badge;
  onSave: (draft: BadgeDraft) => void;
  onClose: () => void;
}

/**
 * Adicionar/Editar emblema · layout do Smartleader atual (imagem, nome, descrição,
 * pontos). A única adição é o switch "Restrito a administradores", ao lado do
 * botão "Escolher emblema".
 */
export function BadgeFormModal({ open, badge, onSave, onClose }: BadgeFormModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState(badge?.imageUrl);
  const [name, setName] = useState(badge?.name ?? '');
  const [description, setDescription] = useState(badge?.description ?? '');
  const [points, setPoints] = useState(String(badge?.points ?? DEFAULT_BADGE_POINTS));
  const [adminOnly, setAdminOnly] = useState(badge?.adminOnly ?? false);
  const [submitted, setSubmitted] = useState(false);

  const nameError = submitted && !name.trim() ? 'Informe o nome do emblema.' : undefined;

  function handleFile(file: File | undefined) {
    if (file) setImageUrl(URL.createObjectURL(file));
  }

  function handleSave() {
    setSubmitted(true);
    if (!name.trim()) return;
    onSave({
      artwork: badge?.artwork ?? 'star',
      imageUrl,
      name: name.trim(),
      description: description.trim(),
      points: Math.max(0, Number(points) || 0),
      adminOnly,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      /* Abre por cima do drawer de Emblemas (overlay 100). */
      baseZIndex={200}
      size="xl"
      maxWidth={960}
      title={badge ? 'Editar emblema' : 'Adicionar emblema'}
      divider
      actionsType="horizontalFill"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Salvar
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <div className={styles.top}>
          <div className={styles.preview}>
            {imageUrl || badge ? (
              <BadgeArt artwork={badge?.artwork ?? 'star'} imageUrl={imageUrl} size="lg" />
            ) : (
              <span className={styles.previewEmpty}>Escolher emblema</span>
            )}
          </div>

          <div className={styles.fields}>
            <Input
              label="Nome"
              placeholder="Ex: De olho no futuro"
              value={name}
              error={nameError}
              onChange={(e) => setName(e.target.value)}
            />
            <label className={styles.field}>
              <span className={styles.label}>Descrição</span>
              <textarea
                className={styles.textarea}
                rows={5}
                placeholder="Ex: Este emblema é excelente para representar metas relacionadas ao futuro."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>

          <div className={styles.upload}>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <Button variant="primary" iconLeading={<Upload size={16} />} onClick={() => fileRef.current?.click()}>
              Escolher emblema
            </Button>
          </div>

          <div className={styles.restriction}>
            <Toggle checked={adminOnly} onChange={setAdminOnly} label="Restrito a administradores" />
            {/* Fora do label do Toggle · clicar no helper não liga o switch. */}
            <HelpIcon
              text="Somente administradores visualizam e concedem este emblema em feedbacks."
              ariaLabel="Sobre emblema restrito a administradores"
              color="var(--sl-text-quaternary)"
            />
          </div>
        </div>

        <div className={styles.points}>
          <span className={styles.label}>Pontos ao receber este emblema</span>
          <div className={styles.pointsRow}>
            <div className={styles.pointsInput}>
              <Input
                type="number"
                min={0}
                aria-label="Pontos ao receber este emblema"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
              />
            </div>
            <Button variant="secondary" iconLeading={<Plus size={16} />}>
              Pontuações personalizadas
            </Button>
            <Tooltip text="Defina pontuações diferentes por grupo de colaboradores.">
              <Button
                variant="secondary"
                iconOnly
                aria-label="Sobre pontuações personalizadas"
              >
                <Info size={16} />
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>
    </Modal>
  );
}
