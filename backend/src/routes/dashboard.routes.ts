import { Hono } from "hono";
import { DashboardController } from "../controllers/dashboard.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { Cargo } from "@prisma/client";
import { executarHandlers } from "../utils/honoExpressBridge";

export const dashboardRoutes = new Hono();

dashboardRoutes.get(
  "/stats",
  executarHandlers([authenticateJWT, authorizeRoles(Cargo.ADMINISTRADOR), DashboardController.getStats])
);
