import { Link } from 'react-router-dom';
import type { DashboardMetrics } from '../types';

interface RecentProjectsProps {
	projects: DashboardMetrics['recentProjects'];
}

export function RecentProjects({ projects }: RecentProjectsProps) {
	const shown = projects.slice(0, 5);

	return (
		<div className='recent-projects'>
			{shown.length === 0 ? (
				<p className='recent-projects__empty'>No hay proyectos aún.</p>
			) : (
				<ul className='recent-projects__list'>
					{shown.map((project) => (
						<li key={project.id} className='recent-projects__item'>
							<div className='recent-projects__info'>
								<Link
									to={`/projects/${project.id}`}
									className='recent-projects__name'
								>
									{project.name}
								</Link>
								<span className='recent-projects__count badge'>
									{project.taskCount}{' '}
									{project.taskCount === 1 ? 'tarea' : 'tareas'}
								</span>
							</div>
							<div
								className='recent-projects__progress'
								role='progressbar'
								aria-valuenow={project.completionRate}
								aria-valuemin={0}
								aria-valuemax={100}
								aria-label={`${project.name} completion`}
							>
								<div
									className='recent-projects__progress-bar'
									style={{ width: `${project.completionRate}%` }}
								/>
							</div>
							<span className='recent-projects__rate'>
								{project.completionRate}%
							</span>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
