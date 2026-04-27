import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import type { AxiosError } from 'axios';
import { authService } from '../services';
import type { RegisterPayload, User } from '../types';

export function useRegister() {
	const navigate = useNavigate();

	return useMutation<
		{ user: User },
		AxiosError<{ message: string }>,
		RegisterPayload
	>({
		mutationFn: authService.register,
		onSuccess: () => {
			navigate('/login', {
				state: { message: '¡Cuenta creada! Inicia sesión' },
			});
		},
	});
}
