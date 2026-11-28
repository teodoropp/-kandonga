import { Hono } from "hono";
import { UploadController } from "../controllers/upload.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const uploadRoutes = new Hono();

uploadRoutes.post(
  "/",
  executarHandlers([authenticateJWT, UploadController.uploadFile], { campoFicheiro: "file" })
);
