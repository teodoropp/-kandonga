import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Cargo } from "@prisma/client";
import { ENV } from "../config/env.config";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role?: Cargo;
  cargo?: Cargo;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
  /** Loja a que o utilizador pertence — preenchida pelo middleware `requireLoja`. */
  lojaId?: string;
}

export const authenticateJWT = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: "Autorização necessária. Token de autenticação em falta."
    });
  }

  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as AuthenticatedUser;
    req.user = decoded;
    next();
  } catch (error: any) {
    return res.status(403).json({
      error: "Token de acesso inválido ou expirado."
    });
  }
};

export const optionalAuthenticateJWT = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next();
  }

  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as AuthenticatedUser;
    req.user = decoded;
  } catch (error) {
    // Ignora se token for inválido em modo opcional
  }
  next();
};
