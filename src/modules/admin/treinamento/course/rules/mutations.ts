/**
 * Transições do editor de curso · cada função recebe o curso e devolve um
 * curso novo, sem efeito colateral. A tela e o store usam as mesmas funções.
 */
import type { Activity, AttachedFile, Course, CourseModule } from '../types';
import { canDeleteModule, duplicateActivity, moveItem, nextModuleName } from './course';

function mapModule(course: Course, moduleId: string, update: (module: CourseModule) => CourseModule): Course {
  return { ...course, modules: course.modules.map((module) => (module.id === moduleId ? update(module) : module)) };
}

export function addModule(course: Course, moduleId: string): Course {
  const module: CourseModule = { id: moduleId, name: nextModuleName(course), theme: '', activities: [], supportMaterials: [] };
  return { ...course, modules: [...course.modules, module] };
}

/** Nome vazio mantém o nome anterior · o módulo nunca fica sem rótulo. */
export function renameModule(course: Course, moduleId: string, name: string): Course {
  const trimmed = name.trim();
  if (!trimmed) return course;
  return mapModule(course, moduleId, (module) => ({ ...module, name: trimmed }));
}

/** Sobe ou desce o módulo na trilha · a ordem dos módulos é a ordem do curso. */
export function moveModule(course: Course, index: number, direction: -1 | 1): Course {
  return { ...course, modules: moveItem(course.modules, index, direction) };
}

export function removeModule(course: Course, moduleId: string): Course {
  if (!canDeleteModule(course)) return course;
  return { ...course, modules: course.modules.filter((module) => module.id !== moduleId) };
}

/** Cria a atividade no fim do módulo ou substitui a de mesmo id. */
export function upsertActivity(course: Course, moduleId: string, activity: Activity): Course {
  return mapModule(course, moduleId, (module) => {
    const exists = module.activities.some((item) => item.id === activity.id);
    return {
      ...module,
      activities: exists
        ? module.activities.map((item) => (item.id === activity.id ? activity : item))
        : [...module.activities, activity],
    };
  });
}

export function removeActivity(course: Course, moduleId: string, activityId: string): Course {
  return mapModule(course, moduleId, (module) => ({
    ...module,
    activities: module.activities.filter((item) => item.id !== activityId),
  }));
}

export function moveActivity(course: Course, moduleId: string, index: number, direction: -1 | 1): Course {
  return mapModule(course, moduleId, (module) => ({ ...module, activities: moveItem(module.activities, index, direction) }));
}

export function duplicateActivityAt(course: Course, moduleId: string, index: number, newId: string): Course {
  return mapModule(course, moduleId, (module) => {
    const source = module.activities[index];
    if (!source) return module;
    const activities = [...module.activities];
    activities.splice(index + 1, 0, duplicateActivity(source, newId));
    return { ...module, activities };
  });
}

/** O modal de material de apoio devolve a lista inteira do módulo. */
export function setSupportMaterials(course: Course, moduleId: string, files: AttachedFile[]): Course {
  return mapModule(course, moduleId, (module) => ({ ...module, supportMaterials: files }));
}
