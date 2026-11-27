import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { ENV } from "../config/env.config";

export class UploadController {
  static async uploadFile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Nenhum ficheiro foi enviado." });
      }

      const fileUrl = `${ENV.API_BASE_URL}/uploads/${req.file.filename}`;

      res.status(201).json({
        message: "Ficheiro carregado com sucesso.",
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        url: fileUrl
      });
    } catch (error) {
      next(error);
    }
  }
}
