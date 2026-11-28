import { Hono } from "hono";
import { SaleController } from "../controllers/sale.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const saleRoutes = new Hono();

// Vendas são dados privados da loja — exigem sessão válida E loja associada.
saleRoutes.get("/", executarHandlers([authenticateJWT, requireLoja, SaleController.list]));
saleRoutes.post("/", executarHandlers([authenticateJWT, requireLoja, SaleController.create]));
