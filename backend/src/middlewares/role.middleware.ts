import { Response, NextFunction } from "express";
import { Cargo } from "@prisma/client";
import { AuthenticatedRequest } from "./auth.middleware";

export const authorizeRoles = (...allowedRoles: (Cargo | string)[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Utilizador não autenticado." });
    }

    const userRole = req.user.cargo || req.user.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        error: "Acesso negado: privilégios insuficientes para realizar esta ação."
      });
    }

    next();
  };
};
