import { Router } from "express";
import { FornecedorController } from "../controllers/fornecedor.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";

export const fornecedorRouter = Router();

// Fornecedores são dados privados da loja — exigem sessão válida E loja associada.
fornecedorRouter.use(authenticateJWT, requireLoja);

fornecedorRouter.get("/", FornecedorController.list);
fornecedorRouter.post("/", FornecedorController.create);
fornecedorRouter.delete("/:id", FornecedorController.delete);