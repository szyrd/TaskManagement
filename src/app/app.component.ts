import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigationService, TaskService } from './services';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { HeaderComponent } from './components/header/header.component';
import { ModalComponent } from './components/modal/modal.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, SidebarComponent, HeaderComponent, ModalComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'TaskManagement';
  sidebarCollapsed = false;

  constructor(
    private navigationService: NavigationService,
    private taskService: TaskService
  ) {}

  ngOnInit(): void {
    // Подписываемся на изменения состояния сайдбара
    this.navigationService.sidebarCollapsed$.subscribe(
      collapsed => this.sidebarCollapsed = collapsed
    );

    // Загружаем начальные данные
    this.loadInitialData();
  }

  /**
   * Загружает начальные данные приложения
   */
  private loadInitialData(): void {
    // Очищаем localStorage для демонстрации новых данных с разными статусами
    // Это нужно для тестирования фильтрации
    this.taskService.resetToSampleData();
    
    // Устанавливаем начальный фильтр для "Мои задачи"
    const initialFilter = this.navigationService.getFilterFromNavigationItem('my-tasks');
    this.taskService.setFilter(initialFilter);
  }
}
