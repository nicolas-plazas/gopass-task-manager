import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ProjectCard } from './ProjectCard';
import type { Project } from '../types';

const baseProject: Project = {
  id: 'proj-1',
  name: 'Test Project',
  description: 'A test project description',
  ownerId: 'user-1',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

function renderCard(overrides?: Partial<Parameters<typeof ProjectCard>[0]>) {
  const onEdit = vi.fn();
  const onDelete = vi.fn();
  render(
    <MemoryRouter>
      <ProjectCard
        project={baseProject}
        onEdit={onEdit}
        onDelete={onDelete}
        {...overrides}
      />
    </MemoryRouter>,
  );
  return { onEdit, onDelete };
}

describe('ProjectCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders project name and description', () => {
    renderCard();

    expect(screen.getByText('Test Project')).toBeInTheDocument();
    expect(screen.getByText('A test project description')).toBeInTheDocument();
  });

  it('shows "No description" when description is null', () => {
    renderCard({ project: { ...baseProject, description: null } });

    expect(screen.getByText('Sin descripción')).toBeInTheDocument();
  });

  it('shows task count badge when taskCount is provided', () => {
    renderCard({ taskCount: 5 });

    expect(screen.getByText('5 tareas')).toBeInTheDocument();
  });

  it('shows singular "task" for a single task', () => {
    renderCard({ taskCount: 1 });

    expect(screen.getByText('1 tarea')).toBeInTheDocument();
  });

  it('shows "— tasks" when taskCount is not provided', () => {
    renderCard();

    expect(screen.getByText('— tareas')).toBeInTheDocument();
  });

  it('shows completion rate badge when both taskCount and completionRate are provided', () => {
    renderCard({ taskCount: 10, completionRate: 75 });

    expect(screen.getByText('75% completado')).toBeInTheDocument();
  });

  it('does not show completion rate badge when stats are missing', () => {
    renderCard();

    expect(screen.queryByText(/% completado/)).not.toBeInTheDocument();
  });

  it('navigates to the project detail page via the card body link', () => {
    renderCard();

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/projects/proj-1');
  });

  it('calls onEdit when the Edit button is clicked', async () => {
    const user = userEvent.setup();
    const { onEdit } = renderCard();

    await user.click(screen.getByRole('button', { name: /editar test project/i }));

    expect(onEdit).toHaveBeenCalledOnce();
  });

  it('calls onDelete when the Delete button is clicked', async () => {
    const user = userEvent.setup();
    const { onDelete } = renderCard();

    await user.click(screen.getByRole('button', { name: /eliminar test project/i }));

    expect(onDelete).toHaveBeenCalledOnce();
  });
});
