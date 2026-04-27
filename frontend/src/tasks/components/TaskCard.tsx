import { PRIORITY_LABEL } from '@shared/constants/taskLabels';
import type { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onClick: () => void;
  onDelete: () => void;
}

export function TaskCard({ task, onClick, onDelete }: TaskCardProps) {
  const isOverdue =
    task.dueDate != null &&
    new Date(task.dueDate.slice(0, 10) + 'T12:00:00') < new Date() &&
    task.status !== 'DONE';

  return (
    <article
      className={`task-card task-card--${task.priority.toLowerCase()}`}
      aria-label={task.title}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onClick();
      }}
    >
      <div className="task-card__body">
        <p className="task-card__title">{task.title}</p>
        {task.description ? (
          <p className="task-card__description">{task.description}</p>
        ) : null}
      </div>

      <div className="task-card__footer">
        <span className={`task-card__priority badge badge--priority-${task.priority.toLowerCase()}`}>
          {PRIORITY_LABEL[task.priority]}
        </span>

        {task.dueDate ? (
          <span className={`task-card__due${isOverdue ? ' task-card__due--overdue' : ''}`}>
            {new Date(task.dueDate.slice(0, 10) + 'T12:00:00').toLocaleDateString()}
          </span>
        ) : null}

        <button
          className="task-card__delete btn btn--ghost btn--sm"
          aria-label={`Delete ${task.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          ✕
        </button>
      </div>
    </article>
  );
}
