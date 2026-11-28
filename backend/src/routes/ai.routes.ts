import { Hono } from "hono";
import { AIController } from "../controllers/ai.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const aiRoutes = new Hono();

aiRoutes.post("/generate", executarHandlers([authenticateJWT, AIController.generate]));
