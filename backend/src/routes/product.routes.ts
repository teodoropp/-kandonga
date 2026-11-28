import { Hono } from "hono";
import { ProductController } from "../controllers/product.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const productRouter = new Hono();

// Todos os produtos são privados: exigem sessão válida E uma loja associada.
productRouter.get("/", executarHandlers([authenticateJWT, requireLoja, ProductController.list]));
productRouter.get("/:id", executarHandlers([authenticateJWT, requireLoja, ProductController.getById]));
productRouter.post("/", executarHandlers([authenticateJWT, requireLoja, ProductController.create]));
productRouter.put("/:id", executarHandlers([authenticateJWT, requireLoja, ProductController.update]));
productRouter.delete("/:id", executarHandlers([authenticateJWT, requireLoja, ProductController.delete]));
productRouter.post("/:id/stock", executarHandlers([authenticateJWT, requireLoja, ProductController.adjustStock]));
