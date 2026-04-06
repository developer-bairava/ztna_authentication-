import type { Request, Response, NextFunction } from "express";

export function csrfProtection(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (
    req.method === "GET" ||
    req.method === "OPTIONS" ||
    req.method === "HEAD"
  ) {
    next();
    return;
  }

  const cookie = req.cookies?.csrf_token;
  const header = req.headers["x-csrf-token"];

  if (!cookie || !header || cookie !== header) {
    res.status(403).json({ error: "CSRF validation failed" });
    return;
  }

  next();
}
