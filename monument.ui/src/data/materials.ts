// src/data/materials.ts
import type { Material } from '@/types/models';

export const DEFAULT_MATERIALS: Material[] = [
  { 
    id: 'mat-gabbro', 
    name: 'Граніт Габро', 
    description: 'Класичний чорний граніт найвищої якості. Відрізняється глибоким кольором та довговічністю.', 
    imageUrl: 'https://via.placeholder.com/400x300?text=Габро', 
    iconUrl: '⚫' 
  },
  { 
    id: 'mat-zhadkivsky', 
    name: 'Жадківський граніт', 
    description: 'Червоний граніт з унікальною текстурою. Стійкий до погодних умов.', 
    imageUrl: 'https://via.placeholder.com/400x300?text=Жадківський', 
    iconUrl: '🔴' 
  }
];