import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { NavigationItem, NavigationType } from '../models/navigation.model';
import { TaskStatus, TaskFilter } from '../models';
import { PREDEFINED_TAGS } from '../models/constants';

/**
 * Сервис для управления навигацией
 */
@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  private activeItemSubject = new BehaviorSubject<string>('my-tasks');
  public activeItem$ = this.activeItemSubject.asObservable();

  private sidebarCollapsedSubject = new BehaviorSubject<boolean>(false);
  public sidebarCollapsed$ = this.sidebarCollapsedSubject.asObservable();

  private navigationItems: NavigationItem[] = [
    {
      id: 'my-tasks',
      label: 'Мои задачи',
      icon: 'assets/icons/mytask.svg',
      type: NavigationType.SECTION,
      isActive: true
    },
    {
      id: 'important',
      label: 'Важные',
      icon: 'assets/icons/star.svg',
      type: NavigationType.SECTION
    },
    {
      id: 'completed',
      label: 'Выполненные',
      icon: 'assets/icons/check.svg',
      type: NavigationType.SECTION
    },
    {
      id: 'deleted',
      label: 'Удаленные',
      icon: 'assets/icons/trash Icon.svg',
      type: NavigationType.SECTION
    }
  ];

  private tagItems: NavigationItem[] = PREDEFINED_TAGS.map(tag => ({
    id: tag.id,
    label: tag.name,
    icon: '🏷️',
    type: NavigationType.TAG_FILTER,
    filterKey: tag.id
  }));

  constructor() { }

  /**
   * Получает элементы основной навигации
   */
  getMainNavigationItems(): NavigationItem[] {
    return this.navigationItems;
  }

  /**
   * Получает элементы навигации по тегам
   */
  getTagNavigationItems(): NavigationItem[] {
    return this.tagItems;
  }

  /**
   * Устанавливает активный элемент навигации
   */
  setActiveItem(itemId: string): void {
    // Сброс активности у всех элементов
    this.navigationItems.forEach(item => item.isActive = false);
    this.tagItems.forEach(item => item.isActive = false);

    // Установка активности выбранному элементу
    const mainItem = this.navigationItems.find(item => item.id === itemId);
    const tagItem = this.tagItems.find(item => item.id === itemId);

    if (mainItem) {
      mainItem.isActive = true;
    } else if (tagItem) {
      tagItem.isActive = true;
    }

    this.activeItemSubject.next(itemId);
  }

  /**
   * Получает текущий активный элемент
   */
  getActiveItem(): string {
    return this.activeItemSubject.value;
  }

  /**
   * Переключает состояние сайдбара (свернут/развернут)
   */
  toggleSidebar(): void {
    this.sidebarCollapsedSubject.next(!this.sidebarCollapsedSubject.value);
  }

  /**
   * Устанавливает состояние сайдбара
   */
  setSidebarCollapsed(collapsed: boolean): void {
    this.sidebarCollapsedSubject.next(collapsed);
  }

  /**
   * Получает состояние сайдбара
   */
  isSidebarCollapsed(): boolean {
    return this.sidebarCollapsedSubject.value;
  }

  /**
   * Преобразует навигационный элемент в фильтр задач
   */
  getFilterFromNavigationItem(itemId: string): TaskFilter {
    switch (itemId) {
      case 'my-tasks':
        return { status: [TaskStatus.PENDING] };
      
      case 'important':
        return { 
          isImportant: true, 
          status: [TaskStatus.PENDING, TaskStatus.COMPLETED] 
        };
      
      case 'completed':
        return { status: [TaskStatus.COMPLETED] };
      
      case 'deleted':
        return { status: [TaskStatus.DELETED] };
      
      default:
        // Проверяем, является ли это тегом
        const tagItem = this.tagItems.find(item => item.id === itemId);
        if (tagItem) {
          return { 
            tags: [itemId],
            status: [TaskStatus.PENDING, TaskStatus.COMPLETED]
          };
        }
        
        return { status: [TaskStatus.PENDING] };
    }
  }

  /**
   * Обновляет счетчики для элементов навигации
   */
  updateNavigationCounts(counts: {
    pending: number;
    important: number;
    completed: number;
    deleted: number;
  }): void {
    const myTasksItem = this.navigationItems.find(item => item.id === 'my-tasks');
    if (myTasksItem) {
      myTasksItem.count = counts.pending;
    }

    const importantItem = this.navigationItems.find(item => item.id === 'important');
    if (importantItem) {
      importantItem.count = counts.important;
    }

    const completedItem = this.navigationItems.find(item => item.id === 'completed');
    if (completedItem) {
      completedItem.count = counts.completed;
    }

    const deletedItem = this.navigationItems.find(item => item.id === 'deleted');
    if (deletedItem) {
      deletedItem.count = counts.deleted;
    }
  }
}
