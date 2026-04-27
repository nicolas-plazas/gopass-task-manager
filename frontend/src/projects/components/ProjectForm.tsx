import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateProject } from '../hooks/useCreateProject';
import { useUpdateProject } from '../hooks/useUpdateProject';
import type { Project } from '../types';

const projectSchema = z.object({
	name: z
		.string()
		.min(3, 'Name must be at least 3 characters')
		.max(100, 'Name must be at most 100 characters'),
	description: z
		.string()
		.max(500, 'Description must be at most 500 characters')
		.nullable()
		.optional(),
});

type ProjectFormData = z.infer<typeof projectSchema>;

interface ProjectFormProps {
	project?: Project;
	onSuccess: () => void;
	onCancel: () => void;
}

export function ProjectForm({
	project,
	onSuccess,
	onCancel,
}: ProjectFormProps) {
	const isEditing = !!project;

	const createMutation = useCreateProject();
	const updateMutation = useUpdateProject();
	const isPending = createMutation.isPending || updateMutation.isPending;
	const serverError = (createMutation.error ?? updateMutation.error)?.response
		?.data?.message;

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<ProjectFormData>({
		resolver: zodResolver(projectSchema),
		defaultValues: {
			name: project?.name ?? '',
			description: project?.description,
		},
	});

	useEffect(() => {
		reset({ name: project?.name ?? '', description: project?.description });
	}, [project, reset]);

	const onSubmit = (data: ProjectFormData) => {
		if (isEditing) {
			updateMutation.mutate(
				{
					id: project.id,
					payload: { name: data.name, description: data.description },
				},
				{ onSuccess },
			);
		} else {
			createMutation.mutate(
				{ name: data.name, description: data.description },
				{ onSuccess },
			);
		}
	};

	return (
		<form className='project-form' onSubmit={handleSubmit(onSubmit)} noValidate>
			{serverError ? (
				<p className='project-form__server-error' role='alert'>
					{serverError}
				</p>
			) : null}

			<div className='project-form__field'>
				<label htmlFor='project-name' className='project-form__label'>
					Nombre <span aria-hidden='true'>*</span>
				</label>
				<input
					id='project-name'
					type='text'
					aria-invalid={!!errors.name}
					className={`project-form__input${errors.name ? ' project-form__input--error' : ''}`}
					{...register('name')}
				/>
				{errors.name ? (
					<span className='project-form__error' role='alert'>
						{errors.name.message}
					</span>
				) : null}
			</div>

			<div className='project-form__field'>
				<label htmlFor='project-description' className='project-form__label'>
					Descripción
				</label>
				<textarea
					id='project-description'
					rows={3}
					aria-invalid={!!errors.description}
					className={`project-form__textarea${errors.description ? ' project-form__input--error' : ''}`}
					{...register('description')}
				/>
				{errors.description ? (
					<span className='project-form__error' role='alert'>
						{errors.description.message}
					</span>
				) : null}
			</div>

			<div className='project-form__actions'>
				<button
					type='button'
					className='btn btn--secondary btn--md'
					onClick={onCancel}
				>
					Cancelar
				</button>
				<button
					type='submit'
					disabled={isPending}
					className='btn btn--primary btn--md'
				>
					{isPending ? (
						<span className='btn__spinner' aria-hidden='true' />
					) : null}
					{isEditing ? 'Guardar cambios' : 'Crear proyecto'}
				</button>
			</div>
		</form>
	);
}
