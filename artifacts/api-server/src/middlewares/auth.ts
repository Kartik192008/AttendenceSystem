import { type Request, type Response, type NextFunction } from "express";
import { supabase } from "../lib/supabase";

export interface AuthRequest extends Request {
  user?: { id: string; email?: string };
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing Authorization header." });
  }

  const token = header.slice("Bearer ".length).trim();
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }

  req.user = { id: data.user.id, email: data.user.email ?? undefined };
  next();
}
