import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from '@router/index';
import { authService } from '@auth/services';
import { useAuthStore } from '@shared/store/authStore';
import { ErrorBoundary } from '@shared/components/ErrorBoundary';
import { Toast } from '@shared/components/Toast';

export default function App() {
  useEffect(() => {
    const { token, setAuth, logout } = useAuthStore.getState();
    if (token) {
      authService
        .me()
        .then((user) => setAuth(user, token))
        .catch(() => logout());
    }
  }, []);

  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
      <Toast />
    </ErrorBoundary>
  );
}
