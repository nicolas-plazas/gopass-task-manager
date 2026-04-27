import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Task, TaskStatus, TaskPriority } from '../types';

const taskSchema = z.object({
	title: z
		.string()
		.min(1, 'El título es obligatorio')
		.max(200, 'El título es demasiado largo'),
	description: z
		.string()
		.max(1000, 'La descripción es demasiado larga')
		.nullable()
		.optional(),
	status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'] as const),
	priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const),
	dueDate: z.string().nullable().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskFormProps {
	defaultStatus?: TaskStatus;
	task?: Task;
	onSubmit: (values: TaskFormValues) => void;
	onCancel: () => void;
	isSubmitting?: boolean;
	serverError?: string | null;
}

const STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
	{ value: 'TODO', label: 'Por hacer' },
	{ value: 'IN_PROGRESS', label: 'En curso' },
	{ value: 'DONE', label: 'Completado' },
	{ value: 'CANCELLED', label: 'Cancelado' },
];

const PRIORITY_OPTIONS: Array<{ value: TaskPriority; label: string }> = [
	{ value: 'LOW', label: 'Bajo' },
	{ value: 'MEDIUM', label: 'Medio' },
	{ value: 'HIGH', label: 'Alto' },
	{ value: 'URGENT', label: 'Urgente' },
];

export function TaskForm({
	defaultStatus = 'TODO',
	task,
	onSubmit,
	onCancel,
	isSubmitting = false,
	serverError,
}: TaskFormProps) {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<TaskFormValues>({
		resolver: zodResolver(taskSchema),
		defaultValues: {
			title: task?.title ?? '',
			description: task?.description ?? null,
			status: task?.status ?? defaultStatus,
			priority: task?.priority ?? 'MEDIUM',
			dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : null,
		},
	});

	return (
		<form className='task-form' onSubmit={handleSubmit(onSubmit)} noValidate>
			{serverError ? (
				<p className='task-form__error' role='alert'>
					{serverError}
				</p>
			) : null}

			<div className='task-form__field'>
				<label className='task-form__label' htmlFor='task-title'>
					Título <span aria-hidden='true'>*</span>
				</label>
				<input
					id='task-title'
					className={`task-form__input${errors.title ? ' task-form__input--error' : ''}`}
					type='text'
					placeholder='Título'
					{...register('title')}
				/>
				{errors.title ? (
					<span className='task-form__field-error' role='alert'>
						{errors.title.message}
					</span>
				) : null}
			</div>

			<div className='task-form__field'>
				<label className='task-form__label' htmlFor='task-description'>
					Descripción
				</label>
				<textarea
					id='task-description'
					className='task-form__textarea'
					rows={3}
					placeholder='Descripción opcional'
					{...register('description')}
				/>
				{errors.description ? (
					<span className='task-form__field-error' role='alert'>
						{errors.description.message}
					</span>
				) : null}
			</div>

			<div className='task-form__row'>
				<div className='task-form__field'>
					<label className='task-form__label' htmlFor='task-status'>
						Estado
					</label>
					<select
						id='task-status'
						className='task-form__select'
						{...register('status')}
					>
						{STATUS_OPTIONS.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</select>
				</div>

				<div className='task-form__field'>
					<label className='task-form__label' htmlFor='task-priority'>
						Prioridad
					</label>
					<select
						id='task-priority'
						className='task-form__select'
						{...register('priority')}
					>
						{PRIORITY_OPTIONS.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</select>
				</div>
			</div>

			<div className='task-form__field'>
				<label className='task-form__label' htmlFor='task-due-date'>
					Fecha de vencimiento
				</label>
				<input
					id='task-due-date'
					className='task-form__input'
					type='date'
					{...register('dueDate')}
				/>
			</div>

			<div className='task-form__actions'>
				<button
					type='button'
					className='btn btn--secondary btn--md'
					onClick={onCancel}
					disabled={isSubmitting}
				>
					Cancelar
				</button>
				<button
					type='submit'
					className='btn btn--primary btn--md'
					disabled={isSubmitting}
				>
					{isSubmitting ? (
						<span className='btn__spinner' aria-hidden='true' />
					) : null}
					{task ? 'Guardar cambios' : 'Crear tarea'}
				</button>
			</div>
		</form>
	);
}
