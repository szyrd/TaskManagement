import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Сервис для работы с локальным хранилищем
 */
@Injectable({
  providedIn: 'root'
})
export class StorageService {

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  /**
   * Сохраняет данные в локальное хранилище
   */
  setItem<T>(key: string, value: T): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    try {
      const serializedValue = JSON.stringify(value);
      localStorage.setItem(key, serializedValue);
    } catch (error) {
      console.error('Ошибка сохранения в localStorage:', error);
    }
  }

  /**
   * Получает данные из локального хранилища
   */
  getItem<T>(key: string): T | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    
    try {
      const item = localStorage.getItem(key);
      if (item === null) {
        return null;
      }
      return JSON.parse(item) as T;
    } catch (error) {
      console.error('Ошибка получения данных из localStorage:', error);
      return null;
    }
  }

  /**
   * Удаляет элемент из локального хранилища
   */
  removeItem(key: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Ошибка удаления из localStorage:', error);
    }
  }

  /**
   * Очищает локальное хранилище
   */
  clear(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Ошибка очистки localStorage:', error);
    }
  }

  /**
   * Проверяет существование ключа в локальном хранилище
   */
  hasKey(key: string): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    
    return localStorage.getItem(key) !== null;
  }

  /**
   * Получает все ключи из локального хранилища
   */
  getAllKeys(): string[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }
    
    try {
      return Object.keys(localStorage);
    } catch (error) {
      console.error('Ошибка получения ключей localStorage:', error);
      return [];
    }
  }
}
