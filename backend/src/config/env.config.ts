import dotenv from "dotenv";
import path from "path";

dotenv.config();

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 3000,
  API_BASE_URL: process.env.API_BASE_URL || "https://api.nomeapp.ao",
  DATABASE_URL: process.env.DATABASE_URL || "",
  LOCAL_DATABASE_URL: process.env.LOCAL_DATABASE_URL || "",
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
  JWT_SECRET: process.env.JWT_SECRET || "kandonga-super-secret-key-egate-cloud-2026-production-token",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "8h",
  UPLOAD_DIR: process.env.UPLOAD_DIR || path.resolve(__dirname, "../../uploads"),
  MAX_FILE_SIZE: Number(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024, // 50MB
  ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS || "*").split(",").map(s => s.trim()),
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || ""
};
