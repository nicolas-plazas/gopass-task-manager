import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation } from 'react-router-dom';
import { useLogin } from '../hooks/useLogin';

const loginSchema = z.object({
	email: z.string().email('Correo electrónico no válido'),
	password: z.string().min(1, 'Se requiere contraseña'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
	const { mutate, isPending, error } = useLogin();
	const location = useLocation();

	const serverError = error?.response?.data?.message;
	const successMessage = (location.state as { message?: string } | null)
		?.message;

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<LoginFormData>({
		resolver: zodResolver(loginSchema),
	});

	const onSubmit = (data: LoginFormData) => mutate(data);

	return (
		<form className='auth-form' onSubmit={handleSubmit(onSubmit)} noValidate>
			<h2 className='auth-form__title'>Iniciar sesión</h2>

			{successMessage ? (
				<p className='auth-form__success' role='status'>
					{successMessage}
				</p>
			) : null}

			{serverError ? (
				<p className='auth-form__server-error' role='alert'>
					{serverError}
				</p>
			) : null}

			<div className='auth-form__field'>
				<label htmlFor='login-email' className='auth-form__label'>
					Email
				</label>
				<input
					id='login-email'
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
				<label htmlFor='login-password' className='auth-form__label'>
					Contraseña
				</label>
				<input
					id='login-password'
					type='password'
					autoComplete='current-password'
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

			<button
				type='submit'
				disabled={isPending}
				className='auth-form__submit btn btn--primary btn--md'
			>
				{isPending ? (
					<span className='btn__spinner' aria-hidden='true' />
				) : null}
				Iniciar sesión
			</button>

			<p className='auth-form__footer'>
				{'¿No tienes una cuenta? '}
				<Link to='/register' className='auth-form__link'>
					Crear cuenta
				</Link>
			</p>
		</form>
	);
}
