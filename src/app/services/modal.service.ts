import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Типы модальных окон
 */
export enum ModalType {
  TASK_CREATE = 'task-create',
  TASK_EDIT = 'task-edit',
  TASK_VIEW = 'task-view',
  CONFIRMATION = 'confirmation'
}

/**
 * Интерфейс конфигурации модального окна
 */
export interface ModalConfig {
  type: ModalType;
  data?: any;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}

/**
 * Интерфейс состояния модального окна
 */
export interface ModalState {
  isOpen: boolean;
  config: ModalConfig | null;
}

/**
 * Сервис для управления модальными окнами
 */
@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private modalStateSubject = new BehaviorSubject<ModalState>({
    isOpen: false,
    config: null
  });

  public modalState$ = this.modalStateSubject.asObservable();

  private resolveFunction: ((value: any) => void) | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // Закрытие модального окна по клавише Escape
    if (isPlatformBrowser(this.platformId)) {
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && this.isModalOpen()) {
          this.close();
        }
      });
    }
  }

  /**
   * Открывает модальное окно создания задачи
   */
  openTaskCreateModal(): Promise<any> {
    return this.openModal({
      type: ModalType.TASK_CREATE,
      title: 'Новая задача'
    });
  }

  /**
   * Открывает модальное окно редактирования задачи
   */
  openTaskEditModal(taskData: any): Promise<any> {
    return this.openModal({
      type: ModalType.TASK_EDIT,
      title: 'Редактировать задачу',
      data: taskData
    });
  }

  /**
   * Открывает модальное окно просмотра задачи
   */
  openTaskViewModal(taskData: any): Promise<any> {
    return this.openModal({
      type: ModalType.TASK_VIEW,
      title: 'Просмотр задачи',
      data: taskData
    });
  }

  /**
   * Открывает модальное окно подтверждения
   */
  openConfirmationModal(
    message: string,
    confirmText: string = 'Подтвердить',
    cancelText: string = 'Отмена',
    title: string = 'Подтверждение'
  ): Promise<boolean> {
    return this.openModal({
      type: ModalType.CONFIRMATION,
      title,
      message,
      confirmText,
      cancelText
    });
  }

  /**
   * Универсальный метод открытия модального окна
   */
  private openModal(config: ModalConfig): Promise<any> {
    return new Promise((resolve) => {
      this.resolveFunction = resolve;
      
      this.modalStateSubject.next({
        isOpen: true,
        config
      });
    });
  }

  /**
   * Закрывает модальное окно
   */
  close(result?: any): void {
    this.modalStateSubject.next({
      isOpen: false,
      config: null
    });

    if (this.resolveFunction) {
      this.resolveFunction(result);
      this.resolveFunction = null;
    }
  }

  /**
   * Подтверждает действие в модальном окне
   */
  confirm(result?: any): void {
    const currentState = this.modalStateSubject.value;
    if (currentState.config?.type === ModalType.CONFIRMATION) {
      this.close(true);
    } else {
      this.close(result);
    }
  }

  /**
   * Отменяет действие в модальном окне
   */
  cancel(): void {
    const currentState = this.modalStateSubject.value;
    if (currentState.config?.type === ModalType.CONFIRMATION) {
      this.close(false);
    } else {
      this.close(null);
    }
  }

  /**
   * Проверяет, открыто ли модальное окно
   */
  isModalOpen(): boolean {
    return this.modalStateSubject.value.isOpen;
  }

  /**
   * Получает текущее состояние модального окна
   */
  getCurrentState(): ModalState {
    return this.modalStateSubject.value;
  }
}
