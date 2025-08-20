import { TaskTag, TagType } from './task.model';

/**
 * Предопределенные теги
 */
export const PREDEFINED_TAGS: TaskTag[] = [
  {
    id: 'productivity',
    name: 'Продуктивность',
    type: TagType.PRODUCTIVITY,
    color: '#8B5CF6'
  },
  {
    id: 'education',
    name: 'Образование',
    type: TagType.EDUCATION,
    color: '#10B981'
  },
  {
    id: 'health',
    name: 'Здоровье',
    type: TagType.HEALTH,
    color: '#F59E0B'
  },
  {
    id: 'urgent',
    name: 'Срочно',
    type: TagType.URGENT,
    color: '#EF4444'
  }
];

/**
 * Ключи локального хранилища
 */
export const STORAGE_KEYS = {
  TASKS: 'task_management_tasks',
  PREFERENCES: 'task_management_preferences'
} as const;

/**
 * Настройки пагинации
 */
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 50]
} as const;
