import { Request, Response, NextFunction } from 'express';

export const tokenVerification = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers?.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header is required' });
  }

  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : authHeader;

  if (!token) {
    return res.status(401).json({ error: 'Token is required' });
  }

  // Add token to request object for use in subsequent middleware/routes
  (req as any).token = token;

  // Assume verify pass, and token = userId
  (req as any).userId = token;

  next();
};