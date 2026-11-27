import { Router } from "express";
import { ProductController } from "../controllers/product.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";

export const productRouter = Router();

// Todos os produtos são privados: exigem sessão válida E uma loja associada.
productRouter.use(authenticateJWT, requireLoja);

productRouter.get("/", ProductController.list);
productRouter.get("/:id", ProductController.getById);
productRouter.post("/", ProductController.create);
productRouter.put("/:id", ProductController.update);
productRouter.delete("/:id", ProductController.delete);
productRouter.post("/:id/stock", ProductController.adjustStock);
