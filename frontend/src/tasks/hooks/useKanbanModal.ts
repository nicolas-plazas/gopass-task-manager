import { useState } from 'react';
import type { Task, TaskStatus } from '../types';

export interface KanbanModalState {
  createStatus: TaskStatus | null;
  selectedTaskId: string | null;
  deleteTarget: Task | null;
  openCreateModal: (status: TaskStatus) => void;
  closeCreateModal: () => void;
  openTaskDetail: (taskId: string) => void;
  closeTaskDetail: () => void;
  openDeleteConfirm: (task: Task) => void;
  closeDeleteConfirm: () => void;
}

export const useKanbanModal = (): KanbanModalState => {
  const [createStatus, setCreateStatus] = useState<TaskStatus | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  return {
    createStatus,
    selectedTaskId,
    deleteTarget,
    openCreateModal: (status: TaskStatus) => setCreateStatus(status),
    closeCreateModal: () => setCreateStatus(null),
    openTaskDetail: (taskId: string) => setSelectedTaskId(taskId),
    closeTaskDetail: () => setSelectedTaskId(null),
    openDeleteConfirm: (task: Task) => setDeleteTarget(task),
    closeDeleteConfirm: () => setDeleteTarget(null),
  };
};
