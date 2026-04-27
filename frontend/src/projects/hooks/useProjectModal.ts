import { useState } from 'react';
import type { Project } from '../types';

export interface ProjectModalState {
  createOpen: boolean;
  editingProject: Project | null;
  deletingId: string | null;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openEditModal: (project: Project) => void;
  closeEditModal: () => void;
  openDeleteConfirm: (projectId: string) => void;
  closeDeleteConfirm: () => void;
}

export const useProjectModal = (): ProjectModalState => {
  const [createOpen, setCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return {
    createOpen,
    editingProject,
    deletingId,
    openCreateModal: () => setCreateOpen(true),
    closeCreateModal: () => setCreateOpen(false),
    openEditModal: (project: Project) => setEditingProject(project),
    closeEditModal: () => setEditingProject(null),
    openDeleteConfirm: (projectId: string) => setDeletingId(projectId),
    closeDeleteConfirm: () => setDeletingId(null),
  };
};
