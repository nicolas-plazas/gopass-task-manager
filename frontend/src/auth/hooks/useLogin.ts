import { useMutation } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import type { AxiosError } from 'axios';
import { useAuthStore } from '@shared/store/authStore';
import { authService } from '../services';
import type { LoginPayload, AuthResponse } from '../types';

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuthStore();

  return useMutation<AuthResponse, AxiosError<{ message: string }>, LoginPayload>({
    mutationFn: authService.login,
    onSuccess: ({ user, token }) => {
      setAuth(user, token);
      const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';
      navigate(from, { replace: true });
    },
  });
}
