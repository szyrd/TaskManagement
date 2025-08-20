/**
 * Типы навигационных элементов
 */
export enum NavigationType {
  SECTION = 'section',
  TAG_FILTER = 'tag_filter'
}

/**
 * Интерфейс навигационного элемента
 */
export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  type: NavigationType;
  route?: string;
  filterKey?: string;
  isActive?: boolean;
  count?: number;
}

/**
 * Интерфейс группы навигационных элементов
 */
export interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}
