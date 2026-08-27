import { Router, type IRouter } from "express";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/session", authMiddleware, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

router.post("/logout", authMiddleware, (_req, res) => {
  res.json({ ok: true });
});

export default router;
