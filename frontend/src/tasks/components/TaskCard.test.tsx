import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { TaskCard } from './TaskCard';
import type { Task } from '../types';

const baseTask: Task = {
  id: 'task-1',
  title: 'Implement feature',
  description: 'Detailed description here',
  status: 'TODO',
  priority: 'HIGH',
  dueDate: null,
  projectId: 'proj-1',
  assigneeId: null,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

function renderCard(overrides?: Partial<Task>) {
  const onClick = vi.fn();
  const onDelete = vi.fn();
  render(
    <TaskCard
      task={{ ...baseTask, ...overrides }}
      onClick={onClick}
      onDelete={onDelete}
    />,
  );
  return { onClick, onDelete };
}

describe('TaskCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the task title', () => {
    renderCard();
    expect(screen.getByText('Implement feature')).toBeInTheDocument();
  });

  it('renders the task description when provided', () => {
    renderCard();
    expect(screen.getByText('Detailed description here')).toBeInTheDocument();
  });

  it('does not render description when null', () => {
    renderCard({ description: null });
    expect(screen.queryByText('Detailed description here')).not.toBeInTheDocument();
  });

  it('calls onClick when the card is clicked', async () => {
    const user = userEvent.setup();
    const { onClick } = renderCard();

    await user.click(screen.getByRole('button', { name: 'Implement feature' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('calls onDelete when the delete button is clicked', async () => {
    const user = userEvent.setup();
    const { onDelete } = renderCard();

    await user.click(screen.getByRole('button', { name: /delete implement feature/i }));

    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('does not call onClick when the delete button is clicked', async () => {
    const user = userEvent.setup();
    const { onClick, onDelete } = renderCard();

    await user.click(screen.getByRole('button', { name: /delete implement feature/i }));

    expect(onDelete).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders due date when provided', () => {
    renderCard({ dueDate: '2024-06-15T00:00:00.000Z' });
    expect(screen.getByText(/6\/15\/2024|15\/6\/2024|2024/)).toBeInTheDocument();
  });

  it('does not render due date when null', () => {
    renderCard({ dueDate: null });
    expect(screen.queryByText(/2024/)).not.toBeInTheDocument();
  });
});
