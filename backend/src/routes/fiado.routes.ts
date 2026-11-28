import { Hono } from "hono";
import { FiadoController } from "../controllers/fiado.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const fiadoRouter = new Hono();

// Fiados são dados privados da loja — exigem sessão válida E loja associada.
fiadoRouter.get("/", executarHandlers([authenticateJWT, requireLoja, FiadoController.list]));
fiadoRouter.post("/", executarHandlers([authenticateJWT, requireLoja, FiadoController.create]));
fiadoRouter.put("/:id/liquidar", executarHandlers([authenticateJWT, requireLoja, FiadoController.liquidar]));
