import { Router, type Request, type Response } from "express";
import { findById } from "../services/user.js";

const router = Router();

// GET /api/me — Get current user profile
router.get("/me", async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  if (!userId) {
    res.status(401).json({ error: "user not found in context" });
    return;
  }

  const user = await findById(userId);
  if (!user) {
    res.status(404).json({ error: "user not found" });
    return;
  }

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    picture: user.picture,
    created_at: user.createdAt,
    updated_at: user.updatedAt,
  });
});

export default router;
