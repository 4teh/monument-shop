import type { UserRole } from '@/types/models';

export const ROLE_LABELS: Record<UserRole, string> = {
  manager: 'Менеджер: замовлення й повідомлення',
  admin: 'Адміністратор: повний доступ',
};
