import { Router } from "express";
import { SaleController } from "../controllers/sale.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";

export const saleRoutes = Router();

// Vendas são dados privados da loja — exigem sessão válida E loja associada.
saleRoutes.use(authenticateJWT, requireLoja);

saleRoutes.get("/", SaleController.list);
saleRoutes.post("/", SaleController.create);