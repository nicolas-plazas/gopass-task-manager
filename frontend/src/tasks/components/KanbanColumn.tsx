import { STATUS_LABEL } from '@shared/constants/taskLabels';
import type { Task, TaskStatus } from '../types';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
	status: TaskStatus;
	tasks: Task[];
	onAddTask: () => void;
	onTaskClick: (task: Task) => void;
	onTaskDelete: (task: Task) => void;
}

export function KanbanColumn({
	status,
	tasks,
	onAddTask,
	onTaskClick,
	onTaskDelete,
}: KanbanColumnProps) {
	return (
		<section
			className={`kanban-column kanban-column--${status.toLowerCase().replace('_', '-')}`}
			aria-label={STATUS_LABEL[status]}
		>
			<div className='kanban-column__header'>
				<h2 className='kanban-column__title'>
					{STATUS_LABEL[status]}
					<span className='kanban-column__count'>{tasks.length}</span>
				</h2>
				<button
					className='btn btn--ghost btn--sm kanban-column__add'
					aria-label={`Add task to ${STATUS_LABEL[status]}`}
					onClick={onAddTask}
				>
					+
				</button>
			</div>

			<div className='kanban-column__cards'>
				{tasks.length === 0 ? (
					<p className='kanban-column__empty'>No tasks</p>
				) : (
					tasks.map((task) => (
						<TaskCard
							key={task.id}
							task={task}
							onClick={() => onTaskClick(task)}
							onDelete={() => onTaskDelete(task)}
						/>
					))
				)}
			</div>
		</section>
	);
}
