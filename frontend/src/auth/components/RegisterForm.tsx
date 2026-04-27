import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useRegister } from '../hooks/useRegister';

const registerSchema = z
	.object({
		name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
		email: z.string().email('Correo electrónico no válido'),
		password: z
			.string()
			.min(8, 'La contraseña debe tener al menos 8 caracteres'),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: 'Las contraseñas no coinciden',
		path: ['confirmPassword'],
	});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
	const { mutate, isPending, error } = useRegister();
	const serverError = error?.response?.data?.message;

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<RegisterFormData>({
		resolver: zodResolver(registerSchema),
	});

	const onSubmit = (data: RegisterFormData) => {
		mutate({ name: data.name, email: data.email, password: data.password });
	};

	return (
		<form className='auth-form' onSubmit={handleSubmit(onSubmit)} noValidate>
			<h2 className='auth-form__title'>Crear cuenta</h2>

			{serverError ? (
				<p className='auth-form__server-error' role='alert'>
					{serverError}
				</p>
			) : null}

			<div className='auth-form__field'>
				<label htmlFor='register-name' className='auth-form__label'>
					Nombre
				</label>
				<input
					id='register-name'
					type='text'
					autoComplete='name'
					aria-invalid={!!errors.name}
					className={`auth-form__input${errors.name ? ' auth-form__input--error' : ''}`}
					{...register('name')}
				/>
				{errors.name ? (
					<span className='auth-form__error' role='alert'>
						{errors.name.message}
					</span>
				) : null}
			</div>

			<div className='auth-form__field'>
				<label htmlFor='register-email' className='auth-form__label'>
					Email
				</label>
				<input
					id='register-email'
					type='email'
					autoComplete='email'
					aria-invalid={!!errors.email}
					className={`auth-form__input${errors.email ? ' auth-form__input--error' : ''}`}
					{...register('email')}
				/>
				{errors.email ? (
					<span className='auth-form__error' role='alert'>
						{errors.email.message}
					</span>
				) : null}
			</div>

			<div className='auth-form__field'>
				<label htmlFor='register-password' className='auth-form__label'>
					Contraseña
				</label>
				<input
					id='register-password'
					type='password'
					autoComplete='new-password'
					aria-invalid={!!errors.password}
					className={`auth-form__input${errors.password ? ' auth-form__input--error' : ''}`}
					{...register('password')}
				/>
				{errors.password ? (
					<span className='auth-form__error' role='alert'>
						{errors.password.message}
					</span>
				) : null}
			</div>

			<div className='auth-form__field'>
				<label htmlFor='register-confirm' className='auth-form__label'>
					Confirmar contraseña
				</label>
				<input
					id='register-confirm'
					type='password'
					autoComplete='new-password'
					aria-invalid={!!errors.confirmPassword}
					className={`auth-form__input${errors.confirmPassword ? ' auth-form__input--error' : ''}`}
					{...register('confirmPassword')}
				/>
				{errors.confirmPassword ? (
					<span className='auth-form__error' role='alert'>
						{errors.confirmPassword.message}
					</span>
				) : null}
			</div>

			<button
				type='submit'
				disabled={isPending}
				className='auth-form__submit btn btn--primary btn--md'
			>
				{isPending ? (
					<span className='btn__spinner' aria-hidden='true' />
				) : null}
				Crear cuenta
			</button>

			<p className='auth-form__footer'>
				{'¿Ya tienes una cuenta? '}
				<Link to='/login' className='auth-form__link'>
					Iniciar sesión
				</Link>
			</p>
		</form>
	);
}
