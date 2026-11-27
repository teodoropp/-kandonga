import { Router } from "express";
import { DashboardController } from "../controllers/dashboard.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { Cargo } from "@prisma/client";

export const dashboardRoutes = Router();

dashboardRoutes.get("/stats", authenticateJWT, authorizeRoles(Cargo.ADMINISTRADOR), DashboardController.getStats);
