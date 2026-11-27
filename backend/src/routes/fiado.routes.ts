import { Router } from "express";
import { FiadoController } from "../controllers/fiado.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";

export const fiadoRouter = Router();

// Fiados são dados privados da loja — exigem sessão válida E loja associada.
fiadoRouter.use(authenticateJWT, requireLoja);

fiadoRouter.get("/", FiadoController.list);
fiadoRouter.post("/", FiadoController.create);
fiadoRouter.put("/:id/liquidar", FiadoController.liquidar);