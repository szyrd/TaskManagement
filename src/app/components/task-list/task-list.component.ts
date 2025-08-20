import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { TaskService, NavigationService, ModalService } from '../../services';
import { Task, TaskPriority, TaskStatus } from '../../models';

@Component({
  selector: 'app-task-list',
  imports: [CommonModule],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss'
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  loading = false;
  
  // Пагинация
  currentPage = 1;
  pageSize = 10;
  totalTasks = 0;
  hasMoreTasks = false;
  remainingTasksCount = 0;
  
  // Drag and drop state
  draggedTaskId: string | null = null;
  dragOverIndex: number | null = null;
  isDragging = false;
  dragStartY = 0;
  dragStartX = 0;
  draggedElement: HTMLElement | null = null;
  
  private destroy$ = new Subject<void>();
  private currentActiveSection = 'my-tasks';

  constructor(
    private taskService: TaskService,
    private navigationService: NavigationService,
    private modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.subscribeToTasks();
    this.subscribeToNavigation();
    this.loadTasks();
  }

  ngOnDestroy(): void {
    // Очищаем состояние перетаскивания если компонент уничтожается во время drag
    if (this.isDragging) {
      this.resetDragState();
    }
    
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Подписывается на изменения задач
   */
  private subscribeToTasks(): void {
    this.taskService.getFilteredTasks()
      .pipe(takeUntil(this.destroy$))
      .subscribe(tasks => {
        this.totalTasks = tasks.length;
        this.updatePagination(tasks);
      });
  }

  /**
   * Подписывается на изменения навигации
   */
  private subscribeToNavigation(): void {
    this.navigationService.activeItem$
      .pipe(takeUntil(this.destroy$))
      .subscribe(activeItem => {
        this.currentActiveSection = activeItem;
        this.currentPage = 1; // Сброс пагинации при смене секции
      });
  }

  /**
   * Загружает задачи
   */
  private loadTasks(): void {
    this.loading = true;
    
    setTimeout(() => {
      this.loading = false;
    }, 300);
  }

  /**
   * Обновляет пагинацию
   */
  private updatePagination(allTasks: Task[]): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    
    this.tasks = allTasks.slice(0, endIndex);
    this.hasMoreTasks = allTasks.length > endIndex;
    this.remainingTasksCount = allTasks.length - endIndex;
  }

  /**
   * TrackBy функция для оптимизации *ngFor
   */
  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }

  /**
   * Переключает статус выполнения задачи
   */
  toggleTaskCompletion(taskId: string): void {
    this.taskService.toggleTaskCompletion(taskId);
  }

  /**
   * Переключает важность задачи
   */
  toggleTaskImportance(taskId: string, event: Event): void {
    event.stopPropagation();
    this.taskService.toggleTaskImportance(taskId);
  }

  /**
   * Открывает детали задачи
   */
  openTaskDetails(task: Task): void {
    this.modalService.openTaskViewModal(task);
  }

  /**
   * Создает новую задачу
   */
  createNewTask(): void {
    this.modalService.openTaskCreateModal();
  }

  /**
   * Начинает процесс перетаскивания
   */
  startDrag(event: MouseEvent, task: Task, index: number): void {
    event.preventDefault();
    event.stopPropagation();
    
    this.draggedTaskId = task.id;
    this.isDragging = true;
    this.dragStartY = event.clientY;
    this.dragStartX = event.clientX;
    
    // Получаем элемент задачи
    const taskElement = (event.target as HTMLElement).closest('.task-card') as HTMLElement;
    if (taskElement) {
      this.draggedElement = taskElement;
      taskElement.style.zIndex = '1000';
      taskElement.style.pointerEvents = 'none';
    }
    
    // Добавляем глобальные обработчики
    document.addEventListener('mousemove', this.onMouseMove.bind(this));
    document.addEventListener('mouseup', this.onMouseUp.bind(this));
    
    // Добавляем класс для курсора
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  }

  /**
   * Обработка движения мыши во время перетаскивания
   */
  private onMouseMove(event: MouseEvent): void {
    if (!this.isDragging || !this.draggedElement) return;
    
    const deltaY = event.clientY - this.dragStartY;
    const deltaX = event.clientX - this.dragStartX;
    
    // Применяем трансформацию к перетаскиваемому элементу
    this.draggedElement.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    this.draggedElement.style.opacity = '0.8';
    
    // Определяем над каким элементом находится курсор
    const elementBelow = document.elementFromPoint(event.clientX, event.clientY);
    const taskCardBelow = elementBelow?.closest('.task-card');
    
    if (taskCardBelow && taskCardBelow !== this.draggedElement) {
      const taskIndex = parseInt(taskCardBelow.getAttribute('data-task-index') || '-1');
      if (taskIndex >= 0) {
        this.dragOverIndex = taskIndex;
      }
    } else {
      this.dragOverIndex = null;
    }
  }

  /**
   * Завершение перетаскивания
   */
  private onMouseUp(event: MouseEvent): void {
    if (!this.isDragging) return;
    
    // Очищаем стили перетаскиваемого элемента
    if (this.draggedElement) {
      this.draggedElement.style.transform = '';
      this.draggedElement.style.opacity = '';
      this.draggedElement.style.zIndex = '';
      this.draggedElement.style.pointerEvents = '';
    }
    
    // Если есть индекс для вставки и он отличается от текущего
    if (this.dragOverIndex !== null && this.draggedTaskId) {
      const draggedIndex = this.tasks.findIndex(task => task.id === this.draggedTaskId);
      
      if (draggedIndex !== -1 && draggedIndex !== this.dragOverIndex) {
        this.reorderTasks(draggedIndex, this.dragOverIndex);
      }
    }
    
    // Сбрасываем состояние
    this.resetDragState();
  }

  /**
   * Перестановка задач
   */
  private reorderTasks(fromIndex: number, toIndex: number): void {
    const newTasks = [...this.tasks];
    const [movedTask] = newTasks.splice(fromIndex, 1);
    newTasks.splice(toIndex, 0, movedTask);
    
    this.tasks = newTasks;
    console.log(`Task moved from position ${fromIndex} to ${toIndex}`);
  }

  /**
   * Сброс состояния перетаскивания
   */
  private resetDragState(): void {
    this.draggedTaskId = null;
    this.dragOverIndex = null;
    this.isDragging = false;
    this.draggedElement = null;
    
    // Удаляем глобальные обработчики
    document.removeEventListener('mousemove', this.onMouseMove.bind(this));
    document.removeEventListener('mouseup', this.onMouseUp.bind(this));
    
    // Восстанавливаем стили документа
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }

  /**
   * Обработчики для HTML5 drag API (fallback)
   */
  onDragOver(event: DragEvent, index: number): void {
    event.preventDefault();
    this.dragOverIndex = index;
  }

  onDrop(event: DragEvent, index: number): void {
    event.preventDefault();
    // Эта функция может быть использована для HTML5 drag API в будущем
  }

  onDragLeave(): void {
    this.dragOverIndex = null;
  }

  /**
   * Редактирует задачу
   */
  editTask(task: Task): void {
    this.modalService.openTaskEditModal(task);
  }

  /**
   * Удаляет задачу (мягкое удаление)
   */
  async deleteTask(taskId: string): Promise<void> {
    const confirmed = await this.modalService.openConfirmationModal(
      'Вы уверены, что хотите удалить эту задачу?',
      'Удалить',
      'Отмена'
    );

    if (confirmed) {
      this.taskService.deleteTask(taskId);
    }
  }

  /**
   * Восстанавливает удаленную задачу
   */
  restoreTask(taskId: string): void {
    this.taskService.restoreTask(taskId);
  }

  /**
   * Окончательно удаляет задачу
   */
  async permanentlyDeleteTask(taskId: string): Promise<void> {
    const confirmed = await this.modalService.openConfirmationModal(
      'Вы уверены, что хотите окончательно удалить эту задачу? Это действие нельзя будет отменить.',
      'Да, удалить',
      'Отмена'
    );

    if (confirmed) {
      this.taskService.permanentlyDeleteTask(taskId);
    }
  }

  /**
   * Проверяет, можно ли создавать задачи в текущей секции
   */
  canCreateTask(): boolean {
    return !['completed', 'deleted'].includes(this.currentActiveSection);
  }

  /**
   * Проверяет, нужно ли показывать чекбокс для задачи
   */
  shouldShowCheckbox(task: Task): boolean {
    return task.status !== TaskStatus.DELETED;
  }

  /**
   * Проверяет, можно ли редактировать задачу
   */
  canEditTask(task: Task): boolean {
    return task.status !== TaskStatus.DELETED;
  }

  /**
   * Получает сообщение для пустого состояния
   */
  getEmptyStateMessage(): string {
    // Проверяем, есть ли активный поиск
    const currentFilter = this.taskService.getCurrentFilter();
    if (currentFilter.search && currentFilter.search.trim() !== '') {
      return `Не найдено задач по запросу "${currentFilter.search}"`;
    }

    const messages: { [key: string]: string } = {
      'my-tasks': 'Создайте свою первую задачу!',
      'important': 'У вас нет важных задач.',
      'completed': 'У вас нет выполненных задач.',
      'deleted': 'Корзина пуста.',
      'productivity': 'Нет задач с тегом "Продуктивность".',
      'education': 'Нет задач с тегом "Образование".',
      'health': 'Нет задач с тегом "Здоровье".',
      'urgent': 'Нет срочных задач.'
    };

    return messages[this.currentActiveSection] || 'Нет задач для отображения.';
  }

  /**
   * Проверяет, просрочена ли задача
   */
  isOverdue(dueDate: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    taskDate.setHours(0, 0, 0, 0);
    
    return taskDate < today;
  }

  /**
   * Проверяет, запланирована ли задача на сегодня
   */
  isToday(dueDate: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(dueDate);
    taskDate.setHours(0, 0, 0, 0);
    
    return taskDate.getTime() === today.getTime();
  }

  /**
   * Форматирует дату для отображения
   */
  formatDate(date: Date): string {
    const taskDate = new Date(date);
    
    // Формат DD/MM/YYYY
    const day = taskDate.getDate().toString().padStart(2, '0');
    const month = (taskDate.getMonth() + 1).toString().padStart(2, '0');
    const year = taskDate.getFullYear();
    const hours = taskDate.getHours().toString().padStart(2, '0');
    const minutes = taskDate.getMinutes().toString().padStart(2, '0');
    
    return `${hours}:${minutes} / ${day}.${month}.${year}`;
  }

  /**
   * Получает читаемую метку приоритета
   */
  getPriorityLabel(priority: TaskPriority): string {
    const labels = {
      [TaskPriority.LOW]: 'Низкий',
      [TaskPriority.MEDIUM]: 'Средний',
      [TaskPriority.HIGH]: 'Высокий',
      [TaskPriority.URGENT]: 'Срочный'
    };

    return labels[priority] || 'Не указан';
  }

  /**
   * Изменяет страницу
   */
  changePage(page: number): void {
    if (page >= 1 && page <= this.getTotalPages()) {
      this.currentPage = page;
      this.subscribeToTasks();
    }
  }

  /**
   * Загружает больше задач
   */
  loadMore(): void {
    this.pageSize += 10;
    this.subscribeToTasks();
  }

  /**
   * Получает общее количество страниц
   */
  getTotalPages(): number {
    return Math.ceil(this.totalTasks / this.pageSize);
  }
}
