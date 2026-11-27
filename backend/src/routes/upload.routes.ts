import { Router } from "express";
import { UploadController } from "../controllers/upload.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { uploadMiddleware } from "../middlewares/upload.middleware";

export const uploadRoutes = Router();

uploadRoutes.post("/", authenticateJWT, uploadMiddleware.single("file"), UploadController.uploadFile);
