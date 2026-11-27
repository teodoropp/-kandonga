import { Router } from "express";
import { AIController } from "../controllers/ai.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";

export const aiRoutes = Router();

aiRoutes.post("/generate", authenticateJWT, AIController.generate);
