import { Link } from 'react-router-dom';
import type { DashboardMetrics } from '../types';

interface OverdueTasksProps {
	tasks: DashboardMetrics['overdueTasks'];
}

export function OverdueTasks({ tasks }: OverdueTasksProps) {
	if (tasks.length === 0) {
		return (
			<div className='overdue-tasks overdue-tasks--empty'>
				<p className='overdue-tasks__positive'>
					¡Todo al día! No hay tareas vencidas.
				</p>
			</div>
		);
	}

	return (
		<ul className='overdue-tasks__list'>
			{tasks.map((task) => (
				<li key={task.id} className='overdue-tasks__item'>
					<div className='overdue-tasks__title'>{task.title}</div>
					<div className='overdue-tasks__meta'>
						<span className='overdue-tasks__date overdue-tasks__date--overdue'>
							{new Date(task.dueDate).toLocaleDateString()}
						</span>
						<Link
							to={`/projects/${task.projectId}`}
							className='overdue-tasks__project'
						>
							{task.projectName}
						</Link>
					</div>
				</li>
			))}
		</ul>
	);
}
