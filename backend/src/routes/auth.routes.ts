import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { authLimiter, pinLimiter } from "../middlewares/rateLimit.middleware";

export const authRoutes = Router();

authRoutes.post("/register", authLimiter, AuthController.register);
authRoutes.post("/registar-loja", authLimiter, AuthController.registerStore);
authRoutes.post("/login", authLimiter, AuthController.login);
authRoutes.post("/admin-login", authLimiter, AuthController.adminLogin);
authRoutes.get("/me", authenticateJWT, AuthController.me);
authRoutes.post("/verificar-pin", authenticateJWT, pinLimiter, AuthController.verifyPin);
authRoutes.put("/pin", authenticateJWT, pinLimiter, AuthController.updatePin);
