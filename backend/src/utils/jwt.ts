import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const secret = process.env.JWT_SECRET || 'dev-secret';

export function signJwt(payload: any) {
  return jwt.sign(payload, secret, { expiresIn: '8h' });
}

export function requireAdmin(req: Request & { user?: any }, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'unauthorized' });
  const token = auth.split(' ')[1];
  try {
    const decoded = jwt.verify(token, secret) as any;
    if (!decoded || !decoded.isAdmin) return res.status(403).json({ error: 'forbidden' });
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'invalid token' });
  }
}
