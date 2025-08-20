import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, TaskPriority, CreateTaskRequest, UpdateTaskRequest } from '../../models';
import { PREDEFINED_TAGS } from '../../models/constants';

@Component({
  selector: 'app-task-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.scss'
})
export class TaskFormComponent implements OnInit {
  @Input() taskData?: Task;
  @Input() mode: 'create' | 'edit' = 'create';
  
  @Output() save = new EventEmitter<CreateTaskRequest | UpdateTaskRequest>();
  @Output() cancel = new EventEmitter<void>();

  // Форма данных
  formData = {
    title: '',
    description: '',
    dueDate: '',
    dueTime: '',
    isImportant: false,
    priority: TaskPriority.MEDIUM,
    selectedTagIds: [] as string[]
  };

  // Доступные теги
  availableTags = PREDEFINED_TAGS;
  
  // Опции приоритета
  priorityOptions = [
    { value: TaskPriority.LOW, label: 'Низкий' },
    { value: TaskPriority.MEDIUM, label: 'Средний' },
    { value: TaskPriority.HIGH, label: 'Высокий' },
    { value: TaskPriority.URGENT, label: 'Срочный' }
  ];

  ngOnInit(): void {
    if (this.mode === 'edit' && this.taskData) {
      this.populateForm(this.taskData);
    } else {
      // Устанавливаем дату по умолчанию на сегодня
      const today = new Date();
      this.formData.dueDate = today.toISOString().split('T')[0];
      this.formData.dueTime = '12:00';
    }
  }

  /**
   * Заполняет форму данными задачи для редактирования
   */
  private populateForm(task: Task): void {
    this.formData.title = task.title;
    this.formData.description = task.description || '';
    this.formData.isImportant = task.isImportant;
    this.formData.priority = task.priority;
    this.formData.selectedTagIds = task.tags.map(tag => tag.id);

    if (task.dueDate) {
      const dueDate = new Date(task.dueDate);
      this.formData.dueDate = dueDate.toISOString().split('T')[0];
      this.formData.dueTime = dueDate.toTimeString().slice(0, 5);
    }
  }

  /**
   * Переключает выбор тега
   */
  toggleTag(tagId: string): void {
    const index = this.formData.selectedTagIds.indexOf(tagId);
    if (index === -1) {
      this.formData.selectedTagIds.push(tagId);
    } else {
      this.formData.selectedTagIds.splice(index, 1);
    }
  }

  /**
   * Проверяет, выбран ли тег
   */
  isTagSelected(tagId: string): boolean {
    return this.formData.selectedTagIds.includes(tagId);
  }

  /**
   * Проверяет валидность формы
   */
  isFormValid(): boolean {
    return this.formData.title.trim().length > 0 && 
           this.formData.dueDate.length > 0;
  }

  /**
   * Отправляет форму
   */
  onSubmit(): void {
    if (!this.isFormValid()) {
      return;
    }

    // Создаем объект Date из даты и времени
    const dueDateString = `${this.formData.dueDate}T${this.formData.dueTime}:00`;
    const dueDate = new Date(dueDateString);

    // Получаем выбранные теги
    const selectedTags = this.availableTags.filter(tag => 
      this.formData.selectedTagIds.includes(tag.id)
    );

    if (this.mode === 'create') {
      const createRequest: CreateTaskRequest = {
        title: this.formData.title.trim(),
        description: this.formData.description.trim() || undefined,
        dueDate: dueDate,
        priority: this.formData.priority,
        tags: selectedTags,
        isImportant: this.formData.isImportant
      };
      this.save.emit(createRequest);
    } else {
      const updateRequest: UpdateTaskRequest = {
        id: this.taskData!.id,
        title: this.formData.title.trim(),
        description: this.formData.description.trim() || undefined,
        dueDate: dueDate,
        priority: this.formData.priority,
        tags: selectedTags,
        isImportant: this.formData.isImportant
      };
      this.save.emit(updateRequest);
    }
  }

  /**
   * Отменяет создание/редактирование
   */
  onCancel(): void {
    this.cancel.emit();
  }

  /**
   * Получает заголовок формы
   */
  get formTitle(): string {
    return this.mode === 'create' ? 'Новая задача' : 'Редактировать задачу';
  }
}
