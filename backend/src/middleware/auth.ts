import type { Request, Response, NextFunction } from "express";
import { validateToken } from "../services/jwt.js";

export function authRequired(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = req.cookies?.access_token;
  if (!token) {
    res.status(401).json({ error: "authentication required" });
    return;
  }

  try {
    const claims = validateToken(token, "access");
    (req as any).userId = claims.sub;
    (req as any).email = claims.email;
    next();
  } catch {
    res.status(401).json({ error: "token invalid or expired" });
  }
}
