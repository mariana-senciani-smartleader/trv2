import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
/* `grip-vertical`, a marca de arrastar, ainda não tem nome no `Icon` do DS ·
   mesmo caso já registrado em `.sml-ui-pending/2026-10-25-icon-nomes-faltando.md`. */
import { GripVertical } from 'lucide-react';
import { Button, DropdownMenu, Icon, Input, Modal } from '@smartleader/ui';
import { useToast } from '../../../../../../hooks/useToast';
import { ACTIVITY_ICON } from '../../activityIcons';
import { newId } from '../../data/seed';
import {
  ACTIVITY_TYPES,
  canDeleteModule,
  canMove,
  countActivities,
  courseDuration,
  moduleDuration,
} from '../../rules/course';
import {
  addModule,
  duplicateActivityAt,
  moveActivity,
  moveModule,
  reorderModules,
  removeActivity,
  removeSupportMaterial,
  removeModule,
  renameModule,
  renameSupportMaterial,
  setSupportMaterials,
  upsertActivity,
} from '../../rules/mutations';
import type { Activity, ActivityType, Course, CourseModule } from '../../types';
import { FormCard } from '../components/FormCard';
import { ActivityFormModal } from '../modals/ActivityFormModal';
import { ActivityTypeModal } from '../modals/ActivityTypeModal';
import { QuizFormModal } from '../modals/QuizFormModal';
import { SupportMaterialModal } from '../modals/SupportMaterialModal';
import type { CourseEdit } from '../useCourseEditor';
import styles from './steps.module.css';

export interface ActivitiesStepProps {
  course: Course;
  edit: CourseEdit;
}

interface ActivityFormState {
  moduleId: string;
  type: ActivityType;
  initial?: Activity;
}

function deleteModuleMessage(module: CourseModule): string {
  const count = module.activities.length;
  if (count === 0) return `"${module.name}" será removido do curso.`;
  if (count === 1) return `"${module.name}" e a atividade dele serão removidos do curso.`;
  return `"${module.name}" e as ${count} atividades dele serão removidos do curso.`;
}

/**
 * Atividades · módulos em acordeão com as atividades. Manutenção (renomear e
 * excluir módulo; mover, duplicar e excluir atividade) aparece no hover. As
 * configurações do conteúdo saíram daqui e foram para Sobre o curso.
 */
interface AlcaProps {
  /** Vai no botão da alça · atributos e listeners do dnd-kit. */
  handle: Record<string, unknown>;
}

/**
 * Um card de módulo, arrastável pela alça. O `useSortable` é um hook, então
 * não pode viver dentro do `.map` da lista · daí o componente separado, que
 * devolve a alça pro cabeçalho montar como quiser.
 */
function SortableModule({
  id,
  open,
  label,
  children,
}: {
  id: string;
  open: boolean;
  label: string;
  children: (alca: AlcaProps) => ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.55 : undefined,
    zIndex: isDragging ? 1 : undefined,
    position: 'relative',
  };

  return (
    <section ref={setNodeRef} className={styles.module} data-open={open} aria-label={label} style={style}>
      {children({ handle: { ...attributes, ...listeners } })}
    </section>
  );
}

export function ActivitiesStep({ course, edit }: ActivitiesStepProps) {
  const toast = useToast();
  const [openIds, setOpenIds] = useState<string[]>(() => course.modules.slice(0, 1).map((module) => module.id));
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null);
  const [typePickerFor, setTypePickerFor] = useState<string | null>(null);
  const [form, setForm] = useState<ActivityFormState | null>(null);
  const [materialsFor, setMaterialsFor] = useState<CourseModule | null>(null);
  const [moduleToDelete, setModuleToDelete] = useState<CourseModule | null>(null);
  /* Renome do material acontece na própria linha, como o do módulo · abrir um
     modal pra trocar um nome é caro demais pro que a ação é. */
  const [renamingFile, setRenamingFile] = useState<{ moduleId: string; id: string; name: string } | null>(null);

  const moduleIds = course.modules.map((module) => module.id);

  /* 6px antes de pegar · sem isso o clique no cabeçalho, que abre e fecha o
     módulo, viraria arrasto no primeiro pixel de tremida do mouse. */
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleModuleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = moduleIds.indexOf(String(active.id));
    const to = moduleIds.indexOf(String(over.id));
    if (from === -1 || to === -1) return;
    edit((current) => reorderModules(current, from, to));
  };

  const toggleOpen = (id: string) =>
    setOpenIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const saveActivity = (activity: Activity) => {
    if (!form) return;
    const isNew = !form.initial;
    edit((current) => upsertActivity(current, form.moduleId, activity));
    setOpenIds((current) => (current.includes(form.moduleId) ? current : [...current, form.moduleId]));
    setForm(null);
    toast.show({ message: isNew ? 'Atividade adicionada' : 'Atividade atualizada' });
  };

  const deleteActivity = (module: CourseModule, activity: Activity, index: number) => {
    edit((current) => removeActivity(current, module.id, activity.id));
    toast.show({
      message: `"${activity.title}" excluída`,
      action: {
        label: 'Desfazer',
        onAction: () =>
          edit((current) => ({
            ...current,
            modules: current.modules.map((item) =>
              item.id === module.id
                ? { ...item, activities: [...item.activities.slice(0, index), activity, ...item.activities.slice(index)] }
                : item,
            ),
          })),
      },
    });
  };

  const commitRename = () => {
    if (!renaming) return;
    const { id, name } = renaming;
    edit((current) => renameModule(current, id, name));
    setRenaming(null);
  };

  const commitFileRename = () => {
    if (!renamingFile) return;
    const { moduleId, id, name } = renamingFile;
    edit((current) => renameSupportMaterial(current, moduleId, id, name));
    setRenamingFile(null);
  };

  const total = countActivities(course);

  return (
    <div className={styles.step}>
      <header className={styles.stepHeader}>
        <div className={styles.stepHeading}>
          <h2 className={styles.stepTitle}>Atividades</h2>
          <p className={styles.stepSubtitle}>
            O que o colaborador percorre no curso. As configurações do conteúdo ficam em Sobre o curso.
          </p>
        </div>
      </header>

      <FormCard
        title="Módulos"
        requirement="required"
        description="Cada módulo agrupa as atividades na ordem em que são feitas."
      >
        <div className={styles.summary} aria-label="Resumo do curso">
          <span>
            <strong>{course.modules.length}</strong>
            {course.modules.length === 1 ? 'módulo' : 'módulos'}
          </span>
          <span>
            <strong>{total}</strong>
            {total === 1 ? 'atividade' : 'atividades'}
          </span>
          <span>
            <strong>{courseDuration(course)}</strong>
            de duração
          </span>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          onDragEnd={handleModuleDragEnd}
        >
          <SortableContext items={moduleIds} strategy={verticalListSortingStrategy}>
            <div className={styles.modules}>
              {course.modules.map((module, moduleIndex) => {
                const open = openIds.includes(module.id);
                const isRenaming = renaming?.id === module.id;
                const bodyId = `${module.id}-activities`;
                return (
                  <SortableModule key={module.id} id={module.id} open={open} label={module.name}>
                    {({ handle }) => (
                      <>
                <div className={styles.moduleHeader}>
                  {isRenaming ? (
                    <div className={styles.renameField}>
                      <Input
                        id={`${module.id}-rename`}
                        aria-label="Nome do módulo"
                        autoFocus
                        value={renaming.name}
                        onChange={(event) => setRenaming({ id: module.id, name: event.target.value })}
                        onBlur={commitRename}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') commitRename();
                          if (event.key === 'Escape') setRenaming(null);
                        }}
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={styles.moduleToggle}
                      aria-expanded={open}
                      aria-controls={bodyId}
                      onClick={() => toggleOpen(module.id)}
                    >
                      <span className={styles.chevron} aria-hidden="true">
                        <Icon name="chevron-down" size={20} />
                      </span>
                      <span className={styles.moduleText}>
                        <span className={styles.moduleName}>{module.name}</span>
                        <span className={styles.moduleMeta}>
                          {module.theme ? `${module.theme} · ` : ''}
                          {module.activities.length} {module.activities.length === 1 ? 'atividade' : 'atividades'} ·{' '}
                          {moduleDuration(module)}
                        </span>
                      </span>
                    </button>
                  )}
                  <div className={styles.moduleActions}>
                    <Button
                      variant="secondary"
                      size="sm"
                      iconLeading={<Icon name="paperclip" size={16} />}
                      onClick={() => setMaterialsFor(module)}
                    >
                      Material de apoio
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      iconLeading={<Icon name="plus" size={16} />}
                      onClick={() => setTypePickerFor(module.id)}
                    >
                      Conteúdo
                    </Button>
                    {/* Renomear, mover e excluir vivem aqui · ficavam soltas no
                        cabeçalho e só apareciam no hover, então quem não passava
                        o mouse por cima não sabia que existiam. O excluir é
                        destrutivo: separador antes dele e rótulo em vermelho. */}
                    <DropdownMenu
                      trigger={
                        <button
                          type="button"
                          className={styles.menuTrigger}
                          aria-label={`Ações de ${module.name}`}
                        >
                          <Icon name="dots-vertical" size={20} />
                        </button>
                      }
                      items={[
                        {
                          id: 'rename',
                          label: 'Editar nome do módulo',
                          icon: <Icon name="edit-02" size={16} />,
                          onSelect: () => setRenaming({ id: module.id, name: module.name }),
                        },
                        {
                          id: 'up',
                          label: 'Mover para cima',
                          icon: <Icon name="arrow-up" size={16} />,
                          disabled: !canMove(moduleIndex, -1, course.modules.length),
                          onSelect: () => edit((current) => moveModule(current, moduleIndex, -1)),
                        },
                        {
                          id: 'down',
                          label: 'Mover para baixo',
                          icon: <Icon name="arrow-down" size={16} />,
                          disabled: !canMove(moduleIndex, 1, course.modules.length),
                          onSelect: () => edit((current) => moveModule(current, moduleIndex, 1)),
                        },
                        { type: 'separator' },
                        {
                          id: 'delete',
                          label: 'Excluir módulo',
                          icon: <Icon name="trash-03" size={16} />,
                          destructive: true,
                          disabled: !canDeleteModule(course),
                          onSelect: () => setModuleToDelete(module),
                        },
                      ]}
                    />
                    {/* Alça de arrastar · botão nosso, não do DS: ela precisa de
                        `cursor: grab` e de receber os listeners do dnd-kit. */}
                    <button
                      type="button"
                      className={styles.dragHandle}
                      aria-label={`Reordenar ${module.name}`}
                      {...handle}
                    >
                      <GripVertical size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {open && (
                  <div id={bodyId}>
                    {module.activities.length === 0 ? (
                      <div className={styles.moduleEmpty}>
                        Ainda não há atividades neste módulo.
                        <Button
                          variant="primary"
                          size="sm"
                          iconLeading={<Icon name="plus" size={16} />}
                          onClick={() => setTypePickerFor(module.id)}
                        >
                          Adicionar conteúdo
                        </Button>
                      </div>
                    ) : (
                      <ol className={styles.activities}>
                        {module.activities.map((activity, index) => (
                          <li key={activity.id} className={styles.activity}>
                            <button
                              type="button"
                              className={styles.activityOpen}
                              aria-label={`Editar ${activity.title}`}
                              onClick={() => setForm({ moduleId: module.id, type: activity.type, initial: activity })}
                            >
                              <span className={styles.activityIcon} aria-hidden="true">
                                <Icon name={ACTIVITY_ICON[activity.type]} size={16} />
                              </span>
                              <span className={styles.activityTitle}>{activity.title}</span>
                              <span className={styles.activityType}>{ACTIVITY_TYPES[activity.type].label}</span>
                              <span className={styles.activityDuration}>{activity.duration}</span>
                            </button>
                            <span className={styles.hoverActions}>
                              <button
                                type="button"
                                className={styles.iconButton}
                                aria-label={`Subir ${activity.title}`}
                                disabled={!canMove(index, -1, module.activities.length)}
                                onClick={() => edit((current) => moveActivity(current, module.id, index, -1))}
                              >
                                <Icon name="arrow-up" size={16} />
                              </button>
                              <button
                                type="button"
                                className={styles.iconButton}
                                aria-label={`Descer ${activity.title}`}
                                disabled={!canMove(index, 1, module.activities.length)}
                                onClick={() => edit((current) => moveActivity(current, module.id, index, 1))}
                              >
                                <Icon name="arrow-down" size={16} />
                              </button>
                              <button
                                type="button"
                                className={styles.iconButton}
                                aria-label={`Duplicar ${activity.title}`}
                                onClick={() => {
                                  edit((current) => duplicateActivityAt(current, module.id, index, newId('activity')));
                                  toast.show({ message: 'Atividade duplicada' });
                                }}
                              >
                                <Icon name="copy-01" size={16} />
                              </button>
                              <button
                                type="button"
                                className={styles.iconButton}
                                data-tone="danger"
                                aria-label={`Excluir ${activity.title}`}
                                onClick={() => deleteActivity(module, activity, index)}
                              >
                                <Icon name="trash-03" size={16} />
                              </button>
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                    {module.supportMaterials.length > 0 && (
                      <div className={styles.materials}>
                        <p className={styles.materialsLabel}>
                          <Icon name="paperclip" size={14} />
                          {module.supportMaterials.length}{' '}
                          {module.supportMaterials.length === 1 ? 'material de apoio' : 'materiais de apoio'}
                        </p>
                        <ul className={styles.materialList}>
                          {module.supportMaterials.map((file) => {
                            const editando = renamingFile?.id === file.id;
                            return (
                              <li key={file.id} className={styles.materialRow}>
                                {editando ? (
                                  <Input
                                    id={`${file.id}-rename`}
                                    aria-label="Nome do arquivo"
                                    size="sm"
                                    autoFocus
                                    value={renamingFile.name}
                                    onChange={(event) =>
                                      setRenamingFile({ ...renamingFile, name: event.target.value })
                                    }
                                    onBlur={commitFileRename}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter') commitFileRename();
                                      if (event.key === 'Escape') setRenamingFile(null);
                                    }}
                                  />
                                ) : (
                                  <span className={styles.materialName}>{file.name}</span>
                                )}
                                <DropdownMenu
                                  trigger={
                                    <button
                                      type="button"
                                      className={styles.menuTrigger}
                                      aria-label={`Ações de ${file.name}`}
                                    >
                                      <Icon name="dots-vertical" size={16} />
                                    </button>
                                  }
                                  items={[
                                    {
                                      id: 'rename',
                                      label: 'Renomear arquivo',
                                      icon: <Icon name="edit-02" size={16} />,
                                      onSelect: () =>
                                        setRenamingFile({ moduleId: module.id, id: file.id, name: file.name }),
                                    },
                                    { type: 'separator' },
                                    {
                                      id: 'delete',
                                      label: 'Excluir arquivo',
                                      icon: <Icon name="trash-03" size={16} />,
                                      destructive: true,
                                      onSelect: () => {
                                        edit((current) => removeSupportMaterial(current, module.id, file.id));
                                        toast.show({ message: 'Material removido' });
                                      },
                                    },
                                  ]}
                                />
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
                      </>
                    )}
                  </SortableModule>
                );
              })}
            </div>
          </SortableContext>
        </DndContext>

        <div>
          <Button
            variant="primary"
            iconLeading={<Icon name="plus" size={16} />}
            onClick={() => {
              const id = newId('module');
              edit((current) => addModule(current, id));
              setOpenIds((current) => [...current, id]);
            }}
          >
            Novo módulo
          </Button>
        </div>
      </FormCard>

      <ActivityTypeModal
        open={typePickerFor !== null}
        onClose={() => setTypePickerFor(null)}
        onPick={(type) => {
          if (typePickerFor) setForm({ moduleId: typePickerFor, type });
          setTypePickerFor(null);
        }}
      />

      {form && form.type === 'quiz' && (
        <QuizFormModal initial={form.initial} onClose={() => setForm(null)} onSave={saveActivity} />
      )}
      {form && form.type !== 'quiz' && (
        <ActivityFormModal type={form.type} initial={form.initial} onClose={() => setForm(null)} onSave={saveActivity} />
      )}

      {materialsFor && (
        <SupportMaterialModal
          moduleName={materialsFor.name}
          files={materialsFor.supportMaterials}
          onClose={() => setMaterialsFor(null)}
          onSave={(files) => {
            const moduleId = materialsFor.id;
            edit((current) => setSupportMaterials(current, moduleId, files));
          }}
        />
      )}

      <Modal
        open={moduleToDelete !== null}
        onClose={() => setModuleToDelete(null)}
        title="Excluir módulo"
        subtitle={moduleToDelete ? deleteModuleMessage(moduleToDelete) : ''}
        size="sm"
        featuredIcon={<Icon name="trash-03" size={24} />}
        featuredIconVariant="error"
        featuredIconShape="circle"
        actions={
          <>
            <Button variant="secondary" onClick={() => setModuleToDelete(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive-primary"
              onClick={() => {
                if (moduleToDelete) {
                  const id = moduleToDelete.id;
                  edit((current) => removeModule(current, id));
                  toast.show({ message: 'Módulo excluído' });
                }
                setModuleToDelete(null);
              }}
            >
              Excluir
            </Button>
          </>
        }
      />
    </div>
  );
}
