import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePageTitle } from '@shared/hooks/usePageTitle';
import { Modal } from '@shared/components/Modal';
import { Spinner } from '@shared/components/Spinner';
import { KanbanBoard } from '@tasks/components/KanbanBoard';
import { useProject } from '../hooks/useProject';
import { useDeleteProject } from '../hooks/useDeleteProject';
import { ProjectForm } from './ProjectForm';
import { EmptyState } from './EmptyState';

export function ProjectDetail() {
	const { projectId } = useParams<{ projectId: string }>();
	const navigate = useNavigate();

	const { data: project, isLoading, isError } = useProject(projectId ?? '');
	usePageTitle(project?.name ?? 'Project');
	const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject();

	const [editOpen, setEditOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);

	const handleDelete = () => {
		if (!projectId) return;
		deleteProject(projectId, { onSuccess: () => navigate('/projects') });
	};

	if (isLoading) {
		return (
			<div className='project-detail project-detail--loading'>
				<Spinner label='Cargando proyecto…' />
			</div>
		);
	}

	if (isError || !project) {
		return (
			<div className='project-detail project-detail--error'>
				<EmptyState
					title='No se ha encontrado el proyecto'
					description='Este proyecto no existe o no tienes acceso a él.'
					action={{
						label: 'Volver a los proyectos',
						onClick: () => navigate('/projects'),
					}}
				/>
			</div>
		);
	}

	const taskCount = project.tasks.length;
	const doneCount = project.tasks.filter((t) => t.status === 'DONE').length;
	const completionRate =
		taskCount === 0 ? 0 : Math.round((doneCount / taskCount) * 100);

	return (
		<div className='project-detail'>
			<div className='project-detail__header'>
				<button
					className='btn btn--ghost btn--sm project-detail__back'
					onClick={() => navigate('/projects')}
					aria-label='Volver a la vista proyectos'
				>
					← Regresar
				</button>

				<div className='project-detail__meta'>
					<h1 className='project-detail__name'>{project.name}</h1>
					{project.description ? (
						<p className='project-detail__description'>{project.description}</p>
					) : null}
				</div>

				<div className='project-detail__actions'>
					<button
						className='btn btn--secondary btn--sm'
						onClick={() => setEditOpen(true)}
					>
						Editar
					</button>
					<button
						className='btn btn--danger btn--sm'
						onClick={() => setDeleteOpen(true)}
					>
						Eliminar
					</button>
				</div>
			</div>

			<div className='project-detail__stats'>
				<div className='project-stat'>
					<span className='project-stat__value'>{taskCount}</span>
					<span className='project-stat__label'>Tareas</span>
				</div>
				<div className='project-stat'>
					<span className='project-stat__value'>{doneCount}</span>
					<span className='project-stat__label'>Completedas</span>
				</div>
				<div className='project-stat'>
					<span className='project-stat__value'>{completionRate}%</span>
					<span className='project-stat__label'>Índice de finalización</span>
				</div>
			</div>

			<section className='project-detail__tasks'>
				<KanbanBoard projectId={projectId ?? ''} />
			</section>

			{/* Edit modal */}
			<Modal
				open={editOpen}
				onClose={() => setEditOpen(false)}
				title='Editar proyecto'
			>
				<ProjectForm
					project={project}
					onSuccess={() => setEditOpen(false)}
					onCancel={() => setEditOpen(false)}
				/>
			</Modal>

			{/* Delete confirmation modal */}
			<Modal
				open={deleteOpen}
				onClose={() => setDeleteOpen(false)}
				title='Delete project'
			>
				<div className='delete-confirm'>
					<p className='delete-confirm__message'>
						¿Estás seguro? Esto se eliminará de forma definitiva{' '}
						<strong>{project.name}</strong> y todas sus tareas.
					</p>
					<div className='delete-confirm__actions'>
						<button
							className='btn btn--secondary btn--md'
							onClick={() => setDeleteOpen(false)}
						>
							Cancelar
						</button>
						<button
							className='btn btn--danger btn--md'
							disabled={isDeleting}
							onClick={handleDelete}
						>
							{isDeleting ? (
								<span className='btn__spinner' aria-hidden='true' />
							) : null}
							Eliminar
						</button>
					</div>
				</div>
			</Modal>
		</div>
	);
}
