import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validate } from '../middlewares/validate';
import { authMiddleware } from '../middlewares/authMiddleware';
import { LoginDto, RegisterDto } from '../dtos/auth.dto';

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();

  router.post('/register', validate(RegisterDto), (req, res, next) =>
    controller.register(req, res, next),
  );
  router.post('/login', validate(LoginDto), (req, res, next) =>
    controller.login(req, res, next),
  );
  router.get('/me', authMiddleware, (req, res, next) =>
    controller.me(req, res, next),
  );

  return router;
}
