import { useSearchParams } from 'react-router-dom';
import { Modal } from '@shared/components/Modal';
import { Spinner } from '@shared/components/Spinner';
import { useTasks } from '../hooks/useTasks';
import { useCreateTask } from '../hooks/useCreateTask';
import { useDeleteTask } from '../hooks/useDeleteTask';
import { useKanbanModal } from '../hooks/useKanbanModal';
import { BOARD_COLUMNS } from '../constants/boardColumns';
import type { TaskPriority, TaskFilterParams } from '../types';
import { KanbanColumn } from './KanbanColumn';
import { TaskFilters as TaskFiltersPanel } from './TaskFilters';
import { TaskForm } from './TaskForm';
import { TaskDetail } from './TaskDetail';

interface KanbanBoardProps {
	projectId: string;
}

export function KanbanBoard({ projectId }: KanbanBoardProps) {
	const [searchParams] = useSearchParams();
	const priorityParam = searchParams.get('priority') as TaskPriority | null;

	const filters: TaskFilterParams = priorityParam
		? { priority: priorityParam }
		: {};

	const { data: tasks, isLoading, isError } = useTasks(projectId, filters);
	const {
		mutate: createTask,
		isPending: isCreating,
		error: createError,
	} = useCreateTask();
	const { mutate: deleteTask } = useDeleteTask();

	const {
		createStatus,
		selectedTaskId,
		deleteTarget,
		openCreateModal,
		closeCreateModal,
		openTaskDetail,
		closeTaskDetail,
		openDeleteConfirm,
		closeDeleteConfirm,
	} = useKanbanModal();

	if (isLoading) {
		return (
			<div className='kanban-board kanban-board--loading'>
				<Spinner size='lg' label='Loading tasks' />
			</div>
		);
	}

	if (isError) {
		return (
			<div className='kanban-board kanban-board--error' role='alert'>
				No se han podido cargar las tareas. Inténtalo de nuevo..
			</div>
		);
	}

	const allTasks = tasks ?? [];

	const selectedTask = selectedTaskId
		? (allTasks.find((t) => t.id === selectedTaskId) ?? null)
		: null;

	const tasksByStatus = (status: string) =>
		allTasks.filter((t) => t.status === status);

	const serverError = createError?.response?.data?.message ?? null;

	return (
		<div className='kanban-board'>
			<div className='kanban-board__toolbar'>
				<TaskFiltersPanel />
			</div>

			<div className='kanban-board__columns'>
				{BOARD_COLUMNS.map(({ status }) => (
					<KanbanColumn
						key={status}
						status={status}
						tasks={tasksByStatus(status)}
						onAddTask={() => openCreateModal(status)}
						onTaskClick={(task) => openTaskDetail(task.id)}
						onTaskDelete={(task) => openDeleteConfirm(task)}
					/>
				))}
			</div>

			{/* Create task modal */}
			<Modal
				open={createStatus !== null}
				onClose={closeCreateModal}
				title='Nueva tarea'
			>
				{createStatus !== null ? (
					<TaskForm
						defaultStatus={createStatus}
						onSubmit={(values) => {
							createTask(
								{
									projectId,
									payload: {
										title: values.title,
										description: values.description ?? null,
										status: values.status,
										priority: values.priority,
										dueDate: values.dueDate ?? null,
									},
									filters,
								},
								{ onSuccess: closeCreateModal },
							);
						}}
						onCancel={closeCreateModal}
						isSubmitting={isCreating}
						serverError={serverError}
					/>
				) : null}
			</Modal>

			{/* Task detail modal */}
			<Modal
				open={selectedTaskId !== null}
				onClose={closeTaskDetail}
				title={selectedTask?.title ?? ''}
			>
				{selectedTask !== null ? (
					<TaskDetail
						task={selectedTask}
						filters={filters}
						onClose={closeTaskDetail}
					/>
				) : null}
			</Modal>

			{/* Delete confirmation modal */}
			<Modal
				open={deleteTarget !== null}
				onClose={closeDeleteConfirm}
				title='Delete task'
			>
				{deleteTarget !== null ? (
					<div className='delete-confirm'>
						<p className='delete-confirm__message'>
							¿Estás seguro? Esto se eliminará de forma definitiva{' '}
							<strong>{deleteTarget.title}</strong>.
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
								onClick={() => {
									deleteTask(
										{ id: deleteTarget.id, projectId, filters },
										{ onSuccess: closeDeleteConfirm },
									);
								}}
							>
								Eliminar
							</button>
						</div>
					</div>
				) : null}
			</Modal>
		</div>
	);
}
