import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Icon } from '@smartleader/ui';
import {
  FIELD_HEIGHT_RATIO,
  ORIENTATION_RATIO,
  SIGNATURE_ROLES,
} from '../../rules/certificate';
import type { CertificateTemplate, SignatureField } from '../../types';
import { CertificateDesign } from './CertificateDesigns';
import type { CertificateContent } from './certificateContent';
import styles from './certificates.module.css';

export interface CertificateCanvasProps {
  template: CertificateTemplate;
  content: CertificateContent;
  /** Modo edição · os campos ficam arrastáveis e ganham ações. */
  editable?: boolean;
  selectedFieldId?: string | null;
  onSelectField?: (id: string | null) => void;
  /** Recebe a posição em % da arte · quem chama aplica os limites. */
  onMoveField?: (id: string, x: number, y: number) => void;
  onRemoveField?: (id: string) => void;
  className?: string;
}

/**
 * Arte do certificado com os campos de assinatura por cima. A posição é
 * percentual, então arrastar aqui vale igual na geração em alta resolução.
 * Arrasta com o ponteiro e move de 1% em 1% com as setas (5% com Shift).
 */
export function CertificateCanvas({
  template,
  content,
  editable = false,
  selectedFieldId = null,
  onSelectField,
  onMoveField,
  onRemoveField,
  className,
}: CertificateCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);

  /** Ponto do ponteiro em % da arte. */
  const toPercent = (event: PointerEvent): { x: number; y: number } | null => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>, field: SignatureField) => {
    if (!editable) return;
    const point = toPercent(event);
    if (!point) return;
    dragRef.current = { id: field.id, offsetX: point.x - field.x, offsetY: point.y - field.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    onSelectField?.(field.id);
  };

  const onDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const point = toPercent(event);
    if (!point) return;
    onMoveField?.(drag.id, point.x - drag.offsetX, point.y - drag.offsetY);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
  };

  const onFieldKeyDown = (event: KeyboardEvent<HTMLDivElement>, field: SignatureField) => {
    if (!editable) return;
    const step = event.shiftKey ? 5 : 1;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onMoveField?.(field.id, field.x + move[0], field.y + move[1]);
  };

  const style: CSSProperties = { aspectRatio: String(ORIENTATION_RATIO[template.orientation]) };
  /* A linha e o rótulo da assinatura ficam sobre a arte · num modelo de fundo
     escuro eles precisam da tinta clara pra continuarem legíveis. */
  const ink = template.art.kind === 'design' && template.art.design === 'midnight' ? 'light' : 'dark';

  return (
    <div
      ref={canvasRef}
      className={[styles.canvas, className].filter(Boolean).join(' ')}
      style={style}
      data-ink={ink}
    >
      {template.art.kind === 'design' ? (
        <CertificateDesign design={template.art.design} content={content} />
      ) : (
        <img className={styles.uploadArt} src={template.art.url} alt={`Arte do certificado ${template.name}`} />
      )}

      {template.signatures.map((field) => {
        const selected = editable && field.id === selectedFieldId;
        return (
          <div
            key={field.id}
            className={styles.field}
            data-editable={editable}
            data-selected={selected}
            style={{
              left: `${field.x}%`,
              top: `${field.y}%`,
              width: `${field.width}%`,
              height: `${FIELD_HEIGHT_RATIO}%`,
            }}
            role={editable ? 'button' : undefined}
            tabIndex={editable ? 0 : undefined}
            aria-label={editable ? `${SIGNATURE_ROLES[field.role].label} · arraste ou use as setas` : undefined}
            onPointerDown={(event) => startDrag(event, field)}
            onPointerMove={onDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={(event) => onFieldKeyDown(event, field)}
          >
            {editable && (
              <span className={styles.fieldRole}>
                <Icon name="dots-grid" size={12} />
                {SIGNATURE_ROLES[field.role].label}
              </span>
            )}
            <span className={styles.fieldLine} />
            <span className={styles.fieldLabel}>{field.label}</span>
            {editable && onRemoveField && (
              <button
                type="button"
                className={styles.fieldRemove}
                aria-label={`Remover ${SIGNATURE_ROLES[field.role].label}`}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => onRemoveField(field.id)}
              >
                <Icon name="x-close" size={12} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
