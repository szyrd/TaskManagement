import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, takeUntil } from 'rxjs';
import { NavigationService, TaskService } from '../../services';

@Component({
  selector: 'app-header',
  imports: [CommonModule, FormsModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit, OnDestroy {
  searchQuery = '';
  currentPageTitle = 'Мои задачи';
  
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private navigationService: NavigationService,
    private taskService: TaskService
  ) {}

  ngOnInit(): void {
    this.setupSearchDebounce();
    this.subscribeToNavigationChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Настраивает задержку для поиска
   */
  private setupSearchDebounce(): void {
    this.searchSubject
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$)
      )
      .subscribe(query => {
        this.applySearchFilter(query);
      });
  }

  /**
   * Подписывается на изменения навигации для обновления заголовка
   */
  private subscribeToNavigationChanges(): void {
    this.navigationService.activeItem$
      .pipe(takeUntil(this.destroy$))
      .subscribe(activeItemId => {
        this.updatePageTitle(activeItemId);
      });
  }

  /**
   * Обрабатывает изменение поискового запроса
   */
  onSearchChange(): void {
    this.searchSubject.next(this.searchQuery);
  }

  /**
   * Очищает поисковый запрос
   */
  clearSearch(): void {
    this.searchQuery = '';
    this.onSearchChange();
  }

  /**
   * Применяет поисковый фильтр
   */
  private applySearchFilter(query: string): void {
    const currentFilter = this.taskService.getCurrentFilter();
    const newFilter = {
      ...currentFilter,
      search: query.trim() === '' ? undefined : query.trim()
    };
    
    this.taskService.setFilter(newFilter);
    
    // Обновляем заголовок страницы после изменения поиска
    const activeItemId = this.navigationService.getActiveItem();
    this.updatePageTitle(activeItemId);
  }

  /**
   * Обновляет заголовок страницы в зависимости от активного элемента навигации
   */
  private updatePageTitle(activeItemId: string): void {
    // Если есть активный поиск, показываем "Результаты поиска"
    if (this.searchQuery && this.searchQuery.trim() !== '') {
      this.currentPageTitle = 'Результаты поиска';
      return;
    }

    const titleMap: { [key: string]: string } = {
      'my-tasks': 'Мои задачи',
      'important': 'Важные задачи',
      'completed': 'Выполненные',
      'deleted': 'Удаленные',
      'productivity': 'Продуктивность',
      'education': 'Образование',
      'health': 'Здоровье',
      'urgent': 'Срочно'
    };

    this.currentPageTitle = titleMap[activeItemId] || 'Мои задачи';
  }
}
