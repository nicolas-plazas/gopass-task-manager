import type { TaskStatus, TaskPriority } from '@shared/types';

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: 'Bajo',
  MEDIUM: 'Medio',
  HIGH: 'Alto',
  URGENT: 'Urgente',
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  TODO: 'Por hacer',
  IN_PROGRESS: 'En curso',
  DONE: 'Completado',
  CANCELLED: 'Cancelado',
};
