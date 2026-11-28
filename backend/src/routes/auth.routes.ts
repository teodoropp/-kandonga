import { Hono } from "hono";
import { AuthController } from "../controllers/auth.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const authRoutes = new Hono();

authRoutes.post("/register", executarHandlers([AuthController.register]));
authRoutes.post("/registar-loja", executarHandlers([AuthController.registerStore]));
authRoutes.post("/login", executarHandlers([AuthController.login]));
authRoutes.post("/admin-login", executarHandlers([AuthController.adminLogin]));
authRoutes.get("/me", executarHandlers([authenticateJWT, AuthController.me]));
authRoutes.post("/verificar-pin", executarHandlers([authenticateJWT, AuthController.verifyPin]));
authRoutes.put("/pin", executarHandlers([authenticateJWT, AuthController.updatePin]));
