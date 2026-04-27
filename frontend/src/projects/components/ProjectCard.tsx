import { Link } from 'react-router-dom';
import type { Project } from '../types';

interface ProjectCardProps {
	project: Project;
	taskCount?: number;
	completionRate?: number;
	onEdit: () => void;
	onDelete: () => void;
}

function completionVariant(rate: number): string {
	if (rate >= 70) return 'project-card__rate--high';
	if (rate >= 30) return 'project-card__rate--mid';
	return 'project-card__rate--low';
}

export function ProjectCard({
	project,
	taskCount,
	completionRate,
	onEdit,
	onDelete,
}: ProjectCardProps) {
	const hasStats = taskCount !== undefined && completionRate !== undefined;

	return (
		<article className='project-card'>
			<Link to={`/projects/${project.id}`} className='project-card__body'>
				<h3 className='project-card__name'>{project.name}</h3>
				{project.description ? (
					<p className='project-card__description'>{project.description}</p>
				) : (
					<p className='project-card__description project-card__description--empty'>
						Sin descripción
					</p>
				)}
				<div className='project-card__badges'>
					<span className='project-card__task-count'>
						{taskCount !== undefined
							? `${taskCount} ${taskCount === 1 ? 'tarea' : 'tareas'}`
							: '— tareas'}
					</span>
					{hasStats ? (
						<span
							className={`project-card__rate ${completionVariant(completionRate!)}`}
						>
							{completionRate}% completado
						</span>
					) : null}
				</div>
			</Link>
			<div className='project-card__actions'>
				<button
					className='btn btn--ghost btn--sm'
					onClick={onEdit}
					aria-label={`Editar ${project.name}`}
				>
					Editar
				</button>
				<button
					className='btn btn--ghost btn--sm project-card__delete-btn'
					onClick={onDelete}
					aria-label={`Eliminar ${project.name}`}
				>
					Eliminar
				</button>
			</div>
		</article>
	);
}
