import type { ReactNode } from 'react';
import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@shared/store/authStore';
import { PageLayout } from '@shared/components/PageLayout';
import { NotFoundPage } from '@shared/components/NotFoundPage';
import { AuthLayout } from '@auth/components/AuthLayout';
import { LoginForm } from '@auth/components/LoginForm';
import { RegisterForm } from '@auth/components/RegisterForm';
import { ProjectList } from '@projects/components/ProjectList';
import { ProjectDetail } from '@projects/components/ProjectDetail';
import { DashboardPage } from '@dashboard/components/DashboardPage';

function PrivateRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();
  return isAuthenticated ? (
    <PageLayout>{children}</PageLayout>
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  );
}

function PublicRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/login',
    element: (
      <PublicRoute>
        <AuthLayout>
          <LoginForm />
        </AuthLayout>
      </PublicRoute>
    ),
  },
  {
    path: '/register',
    element: (
      <PublicRoute>
        <AuthLayout>
          <RegisterForm />
        </AuthLayout>
      </PublicRoute>
    ),
  },
  {
    path: '/dashboard',
    element: (
      <PrivateRoute>
        <DashboardPage />
      </PrivateRoute>
    ),
  },
  {
    path: '/projects',
    element: (
      <PrivateRoute>
        <ProjectList />
      </PrivateRoute>
    ),
  },
  {
    path: '/projects/:projectId',
    element: (
      <PrivateRoute>
        <ProjectDetail />
      </PrivateRoute>
    ),
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
