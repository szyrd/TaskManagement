import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map, combineLatest } from 'rxjs';
import { 
  Task, 
  CreateTaskRequest, 
  UpdateTaskRequest, 
  TaskFilter, 
  TaskStatus, 
  TaskPriority,
  TaskTag,
  TagType 
} from '../models';
import { StorageService } from './storage.service';
import { STORAGE_KEYS } from '../models/constants';

/**
 * Сервис для управления задачами
 */
@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();
  
  private filterSubject = new BehaviorSubject<TaskFilter>({});
  public filter$ = this.filterSubject.asObservable();

  constructor(private storageService: StorageService) {
    this.loadTasksFromStorage();
  }

  /**
   * Очищает все данные и перезагружает образцы данных (для демонстрации)
   */
  resetToSampleData(): void {
    this.storageService.removeItem(STORAGE_KEYS.TASKS);
    this.loadSampleData();
  }

  /**
   * Загружает задачи из локального хранилища
   */
  private loadTasksFromStorage(): void {
    const storedTasks = this.storageService.getItem<Task[]>(STORAGE_KEYS.TASKS);
    if (storedTasks && storedTasks.length > 0) {
      // Преобразуем строки дат обратно в объекты Date
      const tasks = storedTasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined
      }));
      this.tasksSubject.next(tasks);
    } else {
      // Добавляем образцы данных для демонстрации
      this.loadSampleData();
    }
  }

  /**
   * Загружает образцы данных для демонстрации
   */
  private loadSampleData(): void {
    const sampleTasks: Task[] = [
      // PENDING TASKS (показываются в "Мои задачи")
      {
        id: '1',
        title: 'Прочитать книгу Роберта Киосаки "Богатый папа. Бедный папа".',
        description: 'Важная книга по финансовой грамотности',
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.PENDING,
        tags: [
          { id: 'education', name: 'Образование', type: TagType.EDUCATION, color: '#10B981' },
          { id: 'productivity', name: 'Продуктивность', type: TagType.PRODUCTIVITY, color: '#8B5CF6' }
        ],
        createdAt: new Date('2022-09-02'),
        updatedAt: new Date('2022-09-02'),
        dueDate: new Date('2022-09-05'),
        isImportant: true // Важная задача
      },
      {
        id: '2',
        title: 'Обновить резюме последним местом работы',
        description: 'Добавить опыт работы в новой компании',
        priority: TaskPriority.HIGH,
        status: TaskStatus.PENDING,
        tags: [
          { id: 'productivity', name: 'Продуктивность', type: TagType.PRODUCTIVITY, color: '#8B5CF6' }
        ],
        createdAt: new Date('2022-09-02'),
        updatedAt: new Date('2022-09-02'),
        dueDate: new Date('2022-09-04'),
        isImportant: false
      },
      {
        id: '3',
        title: 'Сделать рентген брюшной полости',
        description: 'Плановое медицинское обследование',
        priority: TaskPriority.URGENT,
        status: TaskStatus.PENDING,
        tags: [
          { id: 'urgent', name: 'Срочно', type: TagType.URGENT, color: '#EF4444' },
          { id: 'health', name: 'Здоровье', type: TagType.HEALTH, color: '#F59E0B' }
        ],
        createdAt: new Date('2022-09-04'),
        updatedAt: new Date('2022-09-04'),
        dueDate: new Date('2022-09-06'),
        isImportant: true // Важная задача
      },

      // COMPLETED TASKS (показываются в "Выполненные")
      {
        id: '4',
        title: 'Посмотреть youtube уроки по программированию',
        description: 'Изучить новые технологии для карьерного роста',
        priority: TaskPriority.LOW,
        status: TaskStatus.COMPLETED,
        tags: [
          { id: 'productivity', name: 'Продуктивность', type: TagType.PRODUCTIVITY, color: '#8B5CF6' }
        ],
        createdAt: new Date('2022-09-01'),
        updatedAt: new Date('2022-09-03'),
        dueDate: new Date('2022-09-03'),
        isImportant: false
      },
      {
        id: '5',
        title: 'Выучить материалы по предмету "Строительство внеземных цивилизаций"',
        description: 'Подготовка к экзамену по специальности - успешно завершено',
        priority: TaskPriority.HIGH,
        status: TaskStatus.COMPLETED,
        tags: [
          { id: 'education', name: 'Образование', type: TagType.EDUCATION, color: '#10B981' },
          { id: 'productivity', name: 'Продуктивность', type: TagType.PRODUCTIVITY, color: '#8B5CF6' }
        ],
        createdAt: new Date('2022-09-01'),
        updatedAt: new Date('2022-09-06'),
        dueDate: new Date('2022-09-06'),
        isImportant: true // Важная выполненная задача
      },

      // DELETED TASKS (показываются в "Удаленные")
      {
        id: '6',
        title: 'Подтянуться 20 раз на турнике в парке',
        description: 'Физические упражнения для поддержания формы - удалено',
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.DELETED,
        tags: [
          { id: 'health', name: 'Здоровье', type: TagType.HEALTH, color: '#F59E0B' }
        ],
        createdAt: new Date('2022-09-01'),
        updatedAt: new Date('2022-09-09'),
        dueDate: new Date('2022-09-09'),
        isImportant: false
      },
      {
        id: '7',
        title: 'Купить продукты на неделю',
        description: 'Список покупок - больше не актуально',
        priority: TaskPriority.LOW,
        status: TaskStatus.DELETED,
        tags: [
          { id: 'productivity', name: 'Продуктивность', type: TagType.PRODUCTIVITY, color: '#8B5CF6' }
        ],
        createdAt: new Date('2022-09-01'),
        updatedAt: new Date('2022-09-08'),
        dueDate: new Date('2022-09-08'),
        isImportant: false
      },

      // Дополнительные задачи для тестирования тегов
      {
        id: '8',
        title: 'Изучить новый язык программирования',
        description: 'Освоить TypeScript для проекта',
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.PENDING,
        tags: [
          { id: 'education', name: 'Образование', type: TagType.EDUCATION, color: '#10B981' }
        ],
        createdAt: new Date('2022-09-10'),
        updatedAt: new Date('2022-09-10'),
        dueDate: new Date('2022-09-15'),
        isImportant: false
      }
    ];

    this.tasksSubject.next(sampleTasks);
    this.saveTasksToStorage(sampleTasks);
  }

  /**
   * Сохраняет задачи в локальное хранилище
   */
  private saveTasksToStorage(tasks: Task[]): void {
    this.storageService.setItem(STORAGE_KEYS.TASKS, tasks);
  }

  /**
   * Генерирует уникальный ID для задачи
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * Получает все задачи
   */
  getAllTasks(): Observable<Task[]> {
    return this.tasks$;
  }

  /**
   * Получает отфильтрованные задачи
   */
  getFilteredTasks(): Observable<Task[]> {
    // Комбинируем изменения задач и фильтра
    return combineLatest([this.tasks$, this.filter$]).pipe(
      map(([tasks, filter]) => this.applyFilter(tasks))
    );
  }

  /**
   * Получает задачу по ID
   */
  getTaskById(id: string): Observable<Task | undefined> {
    return this.tasks$.pipe(
      map(tasks => tasks.find(task => task.id === id))
    );
  }

  /**
   * Создает новую задачу
   */
  createTask(request: CreateTaskRequest): Task {
    const newTask: Task = {
      id: this.generateId(),
      ...request,
      status: TaskStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentTasks = this.tasksSubject.value;
    const updatedTasks = [...currentTasks, newTask];
    
    this.tasksSubject.next(updatedTasks);
    this.saveTasksToStorage(updatedTasks);
    
    return newTask;
  }

  /**
   * Обновляет задачу
   */
  updateTask(request: UpdateTaskRequest): Task | null {
    const currentTasks = this.tasksSubject.value;
    const taskIndex = currentTasks.findIndex(task => task.id === request.id);
    
    if (taskIndex === -1) {
      console.error('Задача не найдена:', request.id);
      return null;
    }

    const updatedTask: Task = {
      ...currentTasks[taskIndex],
      ...request,
      updatedAt: new Date()
    };

    const updatedTasks = [...currentTasks];
    updatedTasks[taskIndex] = updatedTask;
    
    this.tasksSubject.next(updatedTasks);
    this.saveTasksToStorage(updatedTasks);
    
    return updatedTask;
  }

  /**
   * Удаляет задачу (переводит в статус deleted)
   */
  deleteTask(taskId: string): boolean {
    return this.updateTask({ 
      id: taskId, 
      status: TaskStatus.DELETED 
    }) !== null;
  }

  /**
   * Окончательно удаляет задачу из системы
   */
  permanentlyDeleteTask(taskId: string): boolean {
    const currentTasks = this.tasksSubject.value;
    const updatedTasks = currentTasks.filter(task => task.id !== taskId);
    
    if (updatedTasks.length === currentTasks.length) {
      return false; // Задача не найдена
    }
    
    this.tasksSubject.next(updatedTasks);
    this.saveTasksToStorage(updatedTasks);
    
    return true;
  }

  /**
   * Восстанавливает удаленную задачу
   */
  restoreTask(taskId: string): Task | null {
    const currentTasks = this.tasksSubject.value;
    const task = currentTasks.find(t => t.id === taskId);
    
    if (!task || task.status !== TaskStatus.DELETED) {
      return null;
    }

    return this.updateTask({ 
      id: taskId, 
      status: TaskStatus.PENDING 
    });
  }

  /**
   * Переключает статус завершенности задачи
   */
  toggleTaskCompletion(taskId: string): boolean {
    const currentTasks = this.tasksSubject.value;
    const task = currentTasks.find(t => t.id === taskId);
    
    if (!task) {
      return false;
    }

    const newStatus = task.status === TaskStatus.COMPLETED 
      ? TaskStatus.PENDING 
      : TaskStatus.COMPLETED;
      
    return this.updateTask({ id: taskId, status: newStatus }) !== null;
  }

  /**
   * Переключает важность задачи
   */
  toggleTaskImportance(taskId: string): boolean {
    const currentTasks = this.tasksSubject.value;
    const task = currentTasks.find(t => t.id === taskId);
    
    if (!task) {
      return false;
    }

    return this.updateTask({ 
      id: taskId, 
      isImportant: !task.isImportant 
    }) !== null;
  }



  /**
   * Устанавливает фильтр для задач
   */
  setFilter(filter: TaskFilter): void {
    this.filterSubject.next(filter);
  }

  /**
   * Получает текущий фильтр
   */
  getCurrentFilter(): TaskFilter {
    return this.filterSubject.value;
  }

  /**
   * Применяет фильтр к списку задач
   */
  private applyFilter(tasks: Task[]): Task[] {
    const filter = this.filterSubject.value;
    
    const filteredTasks = tasks.filter(task => {
      // Фильтр по статусу
      if (filter.status && filter.status.length > 0) {
        if (!filter.status.includes(task.status)) {
          return false;
        }
      }

      // Фильтр по важности
      if (filter.isImportant !== undefined) {
        if (task.isImportant !== filter.isImportant) {
          return false;
        }
      }

      // Фильтр по приоритету
      if (filter.priority && filter.priority.length > 0) {
        if (!filter.priority.includes(task.priority)) {
          return false;
        }
      }

      // Фильтр по тегам
      if (filter.tags && filter.tags.length > 0) {
        const taskTagIds = task.tags.map(tag => tag.id);
        const hasMatchingTag = filter.tags.some(tagId => 
          taskTagIds.includes(tagId)
        );
        if (!hasMatchingTag) {
          return false;
        }
      }

      // Поисковый фильтр
      if (filter.search && filter.search.trim() !== '') {
        const searchTerm = filter.search.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(searchTerm);
        const matchesDescription = task.description?.toLowerCase().includes(searchTerm);
        const matchesTags = task.tags.some(tag => 
          tag.name.toLowerCase().includes(searchTerm)
        );
        
        if (!matchesTitle && !matchesDescription && !matchesTags) {
          return false;
        }
      }

      return true;
    });
    
    return filteredTasks;
  }

  /**
   * Получает статистику по задачам
   */
  getTaskStats(): Observable<{
    total: number;
    pending: number;
    completed: number;
    important: number;
    deleted: number;
  }> {
    return this.tasks$.pipe(
      map(tasks => ({
        total: tasks.length,
        pending: tasks.filter(t => t.status === TaskStatus.PENDING).length,
        completed: tasks.filter(t => t.status === TaskStatus.COMPLETED).length,
        important: tasks.filter(t => t.isImportant && t.status !== TaskStatus.DELETED).length,
        deleted: tasks.filter(t => t.status === TaskStatus.DELETED).length
      }))
    );
  }

  /**
   * Очищает все задачи
   */
  clearAllTasks(): void {
    this.tasksSubject.next([]);
    this.storageService.removeItem(STORAGE_KEYS.TASKS);
  }
}
