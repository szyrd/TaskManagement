import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { NavigationService, TaskService, ModalService } from '../../services';
import { NavigationItem } from '../../models';
import { PREDEFINED_TAGS } from '../../models/constants';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit, OnDestroy {
  navigationItems: NavigationItem[] = [];
  tagItems: NavigationItem[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    private navigationService: NavigationService,
    private taskService: TaskService,
    private modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.initializeNavigation();
    this.subscribeToTaskStats();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Инициализирует навигацию
   */
  private initializeNavigation(): void {
    this.navigationItems = this.navigationService.getMainNavigationItems();
    this.tagItems = this.navigationService.getTagNavigationItems();
  }

  /**
   * Подписывается на статистику задач для обновления счетчиков
   */
  private subscribeToTaskStats(): void {
    this.taskService.getTaskStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe(stats => {
        this.navigationService.updateNavigationCounts({
          pending: stats.pending,
          important: stats.important,
          completed: stats.completed,
          deleted: stats.deleted
        });
        
        // Обновляем локальные данные
        this.navigationItems = this.navigationService.getMainNavigationItems();
      });
  }

  /**
   * Обрабатывает выбор элемента навигации
   */
  selectNavigationItem(itemId: string): void {
    this.navigationService.setActiveItem(itemId);
    
    // Применяем соответствующий фильтр к задачам
    const filter = this.navigationService.getFilterFromNavigationItem(itemId);
    this.taskService.setFilter(filter);
  }

  /**
   * Открывает модальное окно создания новой задачи
   */
  createNewTask(): void {
    this.modalService.openTaskCreateModal();
  }

  /**
   * Получает цвет тега по его ID
   */
  getTagColor(tagId: string): string {
    const tag = PREDEFINED_TAGS.find(t => t.id === tagId);
    return tag?.color || '#8B5CF6';
  }
}
