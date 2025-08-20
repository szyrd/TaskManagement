import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { ModalService, TaskService, ModalType, ModalState } from '../../services';
import { TaskFormComponent } from '../task-form/task-form.component';
import { TaskViewComponent } from '../task-view/task-view.component';

@Component({
  selector: 'app-modal',
  imports: [CommonModule, TaskFormComponent, TaskViewComponent],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss'
})
export class ModalComponent implements OnInit, OnDestroy {
  modalState: ModalState = { isOpen: false, config: null };
  
  private destroy$ = new Subject<void>();

  constructor(
    private modalService: ModalService,
    private taskService: TaskService
  ) {}

  ngOnInit(): void {
    this.subscribeToModalState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Подписывается на изменения состояния модального окна
   */
  private subscribeToModalState(): void {
    this.modalService.modalState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.modalState = state;
      });
  }

  /**
   * Закрывает модальное окно
   */
  closeModal(): void {
    this.modalService.close();
  }

  /**
   * Обрабатывает клик по оверлею
   */
  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  /**
   * Проверяет, является ли модальное окно формой задачи
   */
  isTaskModal(): boolean {
    return this.modalState.config?.type === ModalType.TASK_CREATE ||
           this.modalState.config?.type === ModalType.TASK_EDIT;
  }

  /**
   * Проверяет, является ли модальное окно подтверждением
   */
  isConfirmationModal(): boolean {
    return this.modalState.config?.type === ModalType.CONFIRMATION;
  }

  /**
   * Проверяет, является ли модальное окно просмотром задачи
   */
  isViewModal(): boolean {
    return this.modalState.config?.type === ModalType.TASK_VIEW;
  }

  /**
   * Получает режим формы задачи
   */
  getTaskFormMode(): 'create' | 'edit' {
    return this.modalState.config?.type === ModalType.TASK_CREATE ? 'create' : 'edit';
  }

  /**
   * Обрабатывает сохранение задачи
   */
  onTaskSave(taskData: any): void {
    if (this.modalState.config?.type === ModalType.TASK_CREATE) {
      const newTask = this.taskService.createTask(taskData);
      this.modalService.confirm(newTask);
    } else if (this.modalState.config?.type === ModalType.TASK_EDIT) {
      const updatedTask = this.taskService.updateTask({
        id: this.modalState.config.data.id,
        ...taskData
      });
      this.modalService.confirm(updatedTask);
    }
  }

  /**
   * Обрабатывает переход к редактированию задачи из режима просмотра
   */
  onEditTask(taskData: any): void {
    this.modalService.openTaskEditModal(taskData);
  }

  /**
   * Подтверждает действие
   */
  confirmAction(): void {
    this.modalService.confirm();
  }

  /**
   * Отменяет действие
   */
  cancelAction(): void {
    this.modalService.cancel();
  }
}
