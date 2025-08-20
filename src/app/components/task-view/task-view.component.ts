import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models';

@Component({
  selector: 'app-task-view',
  imports: [CommonModule],
  templateUrl: './task-view.component.html',
  styleUrl: './task-view.component.scss'
})
export class TaskViewComponent {
  @Input() taskData!: Task;
  
  @Output() edit = new EventEmitter<Task>();
  @Output() close = new EventEmitter<void>();

  /**
   * Форматирует дату для отображения
   */
  formatDate(date: Date): string {
    const taskDate = new Date(date);
    return taskDate.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Получает читаемую метку приоритета
   */
  getPriorityLabel(priority: string): string {
    const labels: Record<string, string> = {
      low: 'Низкий',
      medium: 'Средний', 
      high: 'Высокий',
      urgent: 'Срочный'
    };
    return labels[priority] || 'Не указан';
  }

  /**
   * Редактировать задачу
   */
  onEdit(): void {
    this.edit.emit(this.taskData);
  }

  /**
   * Закрыть просмотр
   */
  onClose(): void {
    this.close.emit();
  }
}
