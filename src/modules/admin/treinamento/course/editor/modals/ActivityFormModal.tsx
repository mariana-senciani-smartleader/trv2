import { useState } from 'react';
import { Button, FileUpload, Icon, Input, Modal, Toggle } from '@smartleader/ui';
import { ACTIVITY_ICON } from '../../activityIcons';
import { registerSessionFile } from '../../data/courseStore';
import { newId } from '../../data/seed';
import {
  ACTIVITY_TYPES,
  activityLocksSeek,
  activityTitleOrDefault,
  activityUploadsFile,
  activityUsesUrl,
  linkDomain,
} from '../../rules/course';
import { EMPTY_DURATION } from '../../rules/duration';
import type { Activity, ActivityType, AttachedFile } from '../../types';
import { DurationField } from '../components/DurationField';
import styles from './modals.module.css';

export interface ActivityFormModalProps {
  type: ActivityType;
  /** Atividade existente · edição. Sem ela, cria uma nova. */
  initial?: Activity;
  onClose: () => void;
  onSave: (activity: Activity) => void;
}

/**
 * Formulário de atividade (todos os tipos, menos Quiz) · os mesmos campos do
 * modal do SML: arquivo ou link, título, duração e opções do tipo.
 */
export function ActivityFormModal({ type, initial, onClose, onSave }: ActivityFormModalProps) {
  const meta = ACTIVITY_TYPES[type];
  const [title, setTitle] = useState(initial?.title ?? '');
  const [duration, setDuration] = useState(initial?.duration ?? EMPTY_DURATION);
  const [file, setFile] = useState<AttachedFile | null>(initial?.file ?? null);
  const [url, setUrl] = useState(initial?.url ?? '');
  const [lockSeek, setLockSeek] = useState(initial?.lockSeek ?? false);
  const [requiredAttendances, setRequiredAttendances] = useState(String(initial?.presential?.requiredAttendances ?? 1));
  const [optionalAttendance, setOptionalAttendance] = useState(initial?.presential?.optionalAttendance ?? false);
  const [submitted, setSubmitted] = useState(false);

  const needsFile = activityUploadsFile(type);
  const needsUrl = activityUsesUrl(type);
  const fileMissing = needsFile && !file;
  const urlMissing = needsUrl && !url.trim();

  const save = () => {
    setSubmitted(true);
    if (fileMissing || urlMissing) return;
    const activity: Activity = {
      ...initial,
      id: initial?.id ?? newId('activity'),
      type,
      title: activityTitleOrDefault(type, title),
      duration,
      ...(needsFile ? { file } : {}),
      ...(needsUrl ? { url: url.trim() } : {}),
      ...(type === 'link' ? { domain: linkDomain(url.trim()) } : {}),
      ...(activityLocksSeek(type) ? { lockSeek } : {}),
      ...(type === 'presential'
        ? { presential: { requiredAttendances: Math.max(0, Number(requiredAttendances) || 0), optionalAttendance } }
        : {}),
    };
    onSave(activity);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={meta.label}
      subtitle={meta.description}
      size="md"
      featuredIcon={<Icon name={ACTIVITY_ICON[type]} size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* Header e ações fixos · o formulário é que rola. */
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={save}>
            {initial ? 'Salvar' : 'Adicionar'}
          </Button>
        </>
      }
    >
      <div className={styles.stack}>
        {type === 'pdf' && <p className={styles.note}>Arquivos .ppt e .pptx são convertidos para PDF.</p>}
        {needsFile && (
          <div className={styles.stack}>
            <FileUpload
              accept={meta.accept}
              hint={`Arquivo ${meta.acceptLabel}`}
              files={file ? [{ id: file.id, name: file.name, size: file.size, status: 'complete' }] : []}
              onFilesAdd={(files: File[]) => {
                const [first] = files;
                if (first) setFile(registerSessionFile(first));
              }}
              onFileRemove={() => setFile(null)}
            />
            {submitted && fileMissing && (
              <p role="alert" className={styles.muted}>
                Selecione o arquivo da atividade.
              </p>
            )}
          </div>
        )}
        {needsUrl && (
          <Input
            id="activity-url"
            label="Link"
            required
            placeholder={type === 'embed' ? 'https://youtube.com/...' : 'https://...'}
            error={submitted && urlMissing ? 'Informe o link da atividade.' : undefined}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        )}
        <Input
          id="activity-title"
          label="Título"
          placeholder={meta.label}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <DurationField id="activity-duration" value={duration} onChange={setDuration} />
        {type === 'presential' && (
          <>
            <div className={styles.row}>
              <Input
                id="activity-attendances"
                label="Presenças exigidas"
                type="number"
                min={0}
                value={requiredAttendances}
                onChange={(event) => setRequiredAttendances(event.target.value)}
              />
            </div>
            <Toggle
              label="Presença opcional"
              supportingText="Permite concluir indicando que não participou."
              checked={optionalAttendance}
              onChange={setOptionalAttendance}
            />
          </>
        )}
        {activityLocksSeek(type) && (
          <Toggle
            label="Bloquear avanço do vídeo"
            supportingText="Impede que o colaborador pule partes do vídeo."
            checked={lockSeek}
            onChange={setLockSeek}
          />
        )}
      </div>
    </Modal>
  );
}
