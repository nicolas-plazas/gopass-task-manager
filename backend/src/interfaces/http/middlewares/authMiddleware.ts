import { Request, Response, NextFunction } from 'express';
import { JwtService } from '../../../infrastructure/auth/JwtService';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
    }
  }
}

const jwtService = new JwtService();

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Missing or malformed authorization token' });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = jwtService.verify(token);
    req.userId = payload.sub;
    req.userEmail = payload.email;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}
