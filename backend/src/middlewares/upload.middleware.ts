/**
 * Middleware de Upload Geral de Ficheiros
 * Usa disco em Node.js tradicional e memória em Cloudflare Workers.
 */
import multer from "multer";
import path from "path";
import fs from "fs";
import { ENV } from "../config/env.config";
import { ehAmbienteCloudflareWorker } from "../config/runtime.config";

// Garantir que a pasta de uploads existe apenas em Node.js tradicional
if (!ehAmbienteCloudflareWorker() && !fs.existsSync(ENV.UPLOAD_DIR)) {
  try {
    fs.mkdirSync(ENV.UPLOAD_DIR, { recursive: true });
  } catch (err) {
    console.warn("Aviso ao criar UPLOAD_DIR:", err);
  }
}

const storage = ehAmbienteCloudflareWorker()
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => {
        const targetDir = fs.existsSync(ENV.UPLOAD_DIR) ? ENV.UPLOAD_DIR : "./uploads";
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true });
        }
        cb(null, targetDir);
      },
      filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `file-${uniqueSuffix}${ext}`);
      },
    });

export const uploadMiddleware = multer({
  storage,
  limits: { fileSize: ENV.MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|pdf|csv|xlsx|xls/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error("Tipo de ficheiro não suportado. Permitido: Imagens, PDF, CSV, Excel."));
  },
});
