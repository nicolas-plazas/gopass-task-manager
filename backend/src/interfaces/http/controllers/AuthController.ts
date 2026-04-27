import { Request, Response, NextFunction } from 'express';
import { RegisterUserUseCase } from '../../../domain/use-cases/auth/RegisterUserUseCase';
import { LoginUserUseCase } from '../../../domain/use-cases/auth/LoginUserUseCase';
import { GetCurrentUserUseCase } from '../../../domain/use-cases/auth/GetCurrentUserUseCase';

export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUserUseCase,
    private readonly loginUseCase: LoginUserUseCase,
    private readonly getMeUseCase: GetCurrentUserUseCase,
  ) {}

  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await this.registerUseCase.execute(req.body);
      res.status(201).json({ success: true, data: { user } });
    } catch (err) {
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await this.loginUseCase.execute(req.body);
      res.status(200).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await this.getMeUseCase.execute(req.userId!);
      res.status(200).json({ success: true, data: { user } });
    } catch (err) {
      next(err);
    }
  }
}
