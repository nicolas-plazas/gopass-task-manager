import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, afterEach } from 'vitest';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { useLogin } from './useLogin';
import { authService } from '../services';
import { useAuthStore } from '@shared/store/authStore';

vi.mock('../services', () => ({
	authService: {
		login: vi.fn(),
		register: vi.fn(),
		me: vi.fn(),
	},
}));

function createWrapper() {
	const queryClient = new QueryClient({
		defaultOptions: { mutations: { retry: false } },
	});
	return function Wrapper({ children }: { children: ReactNode }) {
		return createElement(
			QueryClientProvider,
			{ client: queryClient },
			createElement(MemoryRouter, null, children),
		);
	};
}

describe('useLogin', () => {
	afterEach(() => {
		useAuthStore.getState().logout();
		vi.clearAllMocks();
	});

	it('calls authService.login with the provided credentials', async () => {
		vi.mocked(authService.login).mockResolvedValueOnce({
			user: {
				id: '1',
				email: 'test@example.com',
				name: 'Test User',
				createdAt: '',
				updatedAt: '',
			},
			token: 'mock-token',
		});

		const { result } = renderHook(() => useLogin(), {
			wrapper: createWrapper(),
		});

		result.current.mutate({
			email: 'test@example.com',
			password: 'password123',
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));

		const [firstArg] = vi.mocked(authService.login).mock.calls[0];
		expect(firstArg).toEqual({
			email: 'test@example.com',
			password: 'password123',
		});
	});

	it('stores user and token in the auth store on success', async () => {
		vi.mocked(authService.login).mockResolvedValueOnce({
			user: {
				id: '1',
				email: 'test@example.com',
				name: 'Test User',
				createdAt: '',
				updatedAt: '',
			},
			token: 'mock-token',
		});

		const { result } = renderHook(() => useLogin(), {
			wrapper: createWrapper(),
		});

		result.current.mutate({
			email: 'test@example.com',
			password: 'password123',
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));

		const { token, isAuthenticated, user } = useAuthStore.getState();
		expect(isAuthenticated).toBe(true);
		expect(token).toBe('mock-token');
		expect(user?.email).toBe('test@example.com');
	});

	it('exposes error state when login fails', async () => {
		vi.mocked(authService.login).mockRejectedValueOnce(
			new Error('Invalid credentials'),
		);

		const { result } = renderHook(() => useLogin(), {
			wrapper: createWrapper(),
		});

		result.current.mutate({ email: 'wrong@example.com', password: 'wrong' });

		await waitFor(() => expect(result.current.isError).toBe(true));
		expect(useAuthStore.getState().isAuthenticated).toBe(false);
	});
});
