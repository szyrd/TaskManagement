/**
 * Перечисление уровней важности задач
 */
export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

/**
 * Перечисление статусов задач
 */
export enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  DELETED = 'deleted'
}

/**
 * Перечисление типов тегов
 */
export enum TagType {
  PRODUCTIVITY = 'productivity',
  EDUCATION = 'education', 
  HEALTH = 'health',
  URGENT = 'urgent'
}

/**
 * Интерфейс тега задачи
 */
export interface TaskTag {
  id: string;
  name: string;
  type: TagType;
  color: string;
}

/**
 * Интерфейс задачи
 */
export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  priority: TaskPriority;
  status: TaskStatus;
  tags: TaskTag[];
  createdAt: Date;
  updatedAt: Date;
  isImportant: boolean;
}

/**
 * Интерфейс для создания новой задачи (без системных полей)
 */
export interface CreateTaskRequest {
  title: string;
  description?: string;
  dueDate?: Date;
  priority: TaskPriority;
  tags: TaskTag[];
  isImportant: boolean;
}

/**
 * Интерфейс для обновления задачи
 */
export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {
  id: string;
  status?: TaskStatus;
}

/**
 * Интерфейс фильтров задач
 */
export interface TaskFilter {
  status?: TaskStatus[];
  priority?: TaskPriority[];
  tags?: string[];
  isImportant?: boolean;
  search?: string;
}

/**
 * Интерфейс для группировки задач
 */
export interface TaskGroup {
  title: string;
  tasks: Task[];
  count: number;
}
