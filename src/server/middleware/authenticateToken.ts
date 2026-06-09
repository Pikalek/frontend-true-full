import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { UserRole } from "@prisma/client";

type TokenPayload = {
  userId: string;
  role: UserRole;
};

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const [, token] = req.header("Authorization")?.split(" ") ?? [];

  if (!token) {
    return res.status(401).json({ message: "Authorization token is required" });
  }

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET ?? "dev-secret",
    ) as TokenPayload;

    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid authorization token" });
  }
};
