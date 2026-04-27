import type { LoginPayload, RegisterPayload, AuthResponse, User } from '../types';

export interface IAuthService {
  login(payload: LoginPayload): Promise<AuthResponse>;
  register(payload: RegisterPayload): Promise<{ user: User }>;
  me(): Promise<User>;
}
