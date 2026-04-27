import { useState } from 'react';
import { PRIORITY_LABEL, STATUS_LABEL } from '@shared/constants/taskLabels';
import type { Task, TaskFilterParams } from '../types';
import { useUpdateTask } from '../hooks/useUpdateTask';
import { TaskForm } from './TaskForm';

interface TaskDetailProps {
	task: Task;
	filters?: TaskFilterParams;
	onClose: () => void;
}

export function TaskDetail({ task, filters, onClose }: TaskDetailProps) {
	const [editing, setEditing] = useState(false);
	const { mutate: updateTask, isPending, error } = useUpdateTask();

	const serverError = error?.response?.data?.message ?? null;

	if (editing) {
		return (
			<TaskForm
				task={task}
				onSubmit={(values) => {
					updateTask(
						{
							id: task.id,
							projectId: task.projectId,
							payload: {
								title: values.title,
								description: values.description ?? null,
								status: values.status,
								priority: values.priority,
								dueDate: values.dueDate ?? null,
							},
							filters,
						},
						{ onSuccess: () => setEditing(false) },
					);
				}}
				onCancel={() => setEditing(false)}
				isSubmitting={isPending}
				serverError={serverError}
			/>
		);
	}

	return (
		<div className='task-detail'>
			<h2 className='task-detail__title'>{task.title}</h2>

			{task.description ? (
				<p className='task-detail__description'>{task.description}</p>
			) : (
				<p className='task-detail__empty'>Sin descripción</p>
			)}

			<dl className='task-detail__meta'>
				<div className='task-detail__meta-item'>
					<dt>Estado</dt>
					<dd>{STATUS_LABEL[task.status]}</dd>
				</div>
				<div className='task-detail__meta-item'>
					<dt>Prioridad</dt>
					<dd>{PRIORITY_LABEL[task.priority]}</dd>
				</div>
				{task.dueDate ? (
					<div className='task-detail__meta-item'>
						<dt>Fecha de vencimiento</dt>
						<dd>{new Date(task.dueDate.slice(0, 10) + 'T12:00:00').toLocaleDateString()}</dd>
					</div>
				) : null}
			</dl>

			<div className='task-detail__actions'>
				<button
					className='btn btn--secondary btn--md'
					onClick={() => setEditing(true)}
				>
					Editar
				</button>
				<button className='btn btn--ghost btn--md' onClick={onClose}>
					Cerrar
				</button>
			</div>
		</div>
	);
}
