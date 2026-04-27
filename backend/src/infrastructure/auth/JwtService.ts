import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { ITokenService, TokenPayload } from '../../domain/services';

export class JwtService implements ITokenService {
  sign(payload: TokenPayload): string {
    const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
    return jwt.sign(payload, env.JWT_SECRET, options);
  }

  verify(token: string): TokenPayload {
    return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
  }
}
