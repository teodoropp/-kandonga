import { Hono } from "hono";
import { FornecedorController } from "../controllers/fornecedor.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const fornecedorRouter = new Hono();

// Fornecedores são dados privados da loja — exigem sessão válida E loja associada.
fornecedorRouter.get("/", executarHandlers([authenticateJWT, requireLoja, FornecedorController.list]));
fornecedorRouter.post("/", executarHandlers([authenticateJWT, requireLoja, FornecedorController.create]));
fornecedorRouter.delete("/:id", executarHandlers([authenticateJWT, requireLoja, FornecedorController.delete]));
