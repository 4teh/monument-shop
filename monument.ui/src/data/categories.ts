// src/data/categories.ts
import type { Category } from '@/types/models';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'uncategorized', name: 'Не обрано', icon: '❓', isVisible: false, isSystem: true },
  { id: 'granite', name: 'Гранітні пам\'ятники', icon: '🪨', isVisible: true },
  { id: 'marble', name: 'Мармурові пам\'ятники', icon: '⚪', isVisible: true },
];