import { usePageTitle } from '@shared/hooks/usePageTitle';
import { Modal } from '@shared/components/Modal';
import { Spinner } from '@shared/components/Spinner';
import { useProjects } from '../hooks/useProjects';
import { useDeleteProject } from '../hooks/useDeleteProject';
import { useProjectModal } from '../hooks/useProjectModal';
import { ProjectCard } from './ProjectCard';
import { ProjectForm } from './ProjectForm';
import { EmptyState } from './EmptyState';

function ProjectListSkeleton() {
	return (
		<div
			className='project-grid'
			aria-busy='true'
			aria-label='Loading projects'
		>
			{Array.from({ length: 3 }).map((_, i) => (
				<div
					key={i}
					className='project-card project-card--skeleton'
					aria-hidden='true'
				/>
			))}
		</div>
	);
}

export function ProjectList() {
	usePageTitle('Projects');
	const { data: projects, isLoading, isError } = useProjects();
	const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject();

	const {
		createOpen,
		editingProject,
		deletingId,
		openCreateModal,
		closeCreateModal,
		openEditModal,
		closeEditModal,
		openDeleteConfirm,
		closeDeleteConfirm,
	} = useProjectModal();

	const handleDeleteConfirm = () => {
		if (!deletingId) return;
		deleteProject(deletingId, { onSuccess: closeDeleteConfirm });
	};

	return (
		<div className='project-list'>
			<div className='project-list__header'>
				<h1 className='project-list__title'>Proyectos</h1>
				<button
					className='btn btn--primary btn--md'
					onClick={openCreateModal}
				>
					Nuevo proyecto
				</button>
			</div>

			{isLoading ? (
				<ProjectListSkeleton />
			) : isError ? (
				<div className='project-list__error' role='alert'>
					<p>No se han podido cargar los proyectos.</p>
					<Spinner size='sm' />
				</div>
			) : !projects?.length ? (
				<EmptyState
					title='Aún no hay proyectos'
					description='Crea tu primer proyecto para empezar a organizar tus tareas.'
					action={{
						label: 'Crear proyecto',
						onClick: openCreateModal,
					}}
				/>
			) : (
				<div className='project-grid'>
					{projects.map((project) => (
						<ProjectCard
							key={project.id}
							project={project}
							taskCount={project.taskCount}
							completionRate={project.completionRate}
							onEdit={() => openEditModal(project)}
							onDelete={() => openDeleteConfirm(project.id)}
						/>
					))}
				</div>
			)}

			{/* Create modal */}
			<Modal
				open={createOpen}
				onClose={closeCreateModal}
				title='Nuevo proyecto'
			>
				<ProjectForm
					onSuccess={closeCreateModal}
					onCancel={closeCreateModal}
				/>
			</Modal>

			{/* Edit modal */}
			<Modal
				open={!!editingProject}
				onClose={closeEditModal}
				title='Editar proyecto'
			>
				{editingProject ? (
					<ProjectForm
						project={editingProject}
						onSuccess={closeEditModal}
						onCancel={closeEditModal}
					/>
				) : null}
			</Modal>

			{/* Delete confirmation modal */}
			<Modal
				open={!!deletingId}
				onClose={closeDeleteConfirm}
				title='Eliminar proyecto'
			>
				<div className='delete-confirm'>
					<p className='delete-confirm__message'>
						¿Estás seguro? Esto eliminará definitivamente el proyecto y todas
						sus tareas.
					</p>
					<div className='delete-confirm__actions'>
						<button
							className='btn btn--secondary btn--md'
							onClick={closeDeleteConfirm}
						>
							Cancelar
						</button>
						<button
							className='btn btn--danger btn--md'
							disabled={isDeleting}
							onClick={handleDeleteConfirm}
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
