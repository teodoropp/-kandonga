/**
 * Configuração Central de Variáveis de Ambiente
 * Suporta ficheiro .env local (Node.js) e bindings/secrets (Cloudflare Workers).
 */
import path from "path";
import { CloudflareWorkerEnv, ehAmbienteCloudflareWorker } from "./runtime.config";

if (!ehAmbienteCloudflareWorker()) {
  try {
    // Carrega .env apenas em ambiente Node.js tradicional
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    require("dotenv").config();
  } catch {
    // Ignora se dotenv não estiver disponível
  }
}

const resolverPastaUploads = (): string => {
  if (ehAmbienteCloudflareWorker()) {
    return "/tmp/uploads";
  }
  try {
    return process.env.UPLOAD_DIR || path.resolve(__dirname, "../../uploads");
  } catch {
    return "./uploads";
  }
};

export const ENV = {
  NODE_ENV: (typeof process !== "undefined" && process.env?.NODE_ENV) || "development",
  PORT: Number((typeof process !== "undefined" && process.env?.PORT) || 3000),
  API_BASE_URL:
    (typeof process !== "undefined" && process.env?.API_BASE_URL) || "https://api.nomeapp.ao",
  DATABASE_URL: (typeof process !== "undefined" && process.env?.DATABASE_URL) || "",
  LOCAL_DATABASE_URL:
    (typeof process !== "undefined" && process.env?.LOCAL_DATABASE_URL) || "",
  REDIS_URL: (typeof process !== "undefined" && process.env?.REDIS_URL) || "redis://localhost:6379",
  JWT_SECRET:
    (typeof process !== "undefined" && process.env?.JWT_SECRET) ||
    "kandonga-super-secret-key-egate-cloud-2026-production-token",
  JWT_EXPIRES_IN: (typeof process !== "undefined" && process.env?.JWT_EXPIRES_IN) || "8h",
  UPLOAD_DIR: resolverPastaUploads(),
  MAX_FILE_SIZE:
    Number(typeof process !== "undefined" && process.env?.MAX_FILE_SIZE) || 50 * 1024 * 1024,
  ALLOWED_ORIGINS: (
    (typeof process !== "undefined" && process.env?.ALLOWED_ORIGINS) ||
    "*"
  )
    .split(",")
    .map((s) => s.trim()),
  GEMINI_API_KEY: (typeof process !== "undefined" && process.env?.GEMINI_API_KEY) || "",
};

/**
 * Atualiza os valores de configuração com as variáveis e secrets do Cloudflare Worker.
 */
export function atualizarAmbienteWorker(env: CloudflareWorkerEnv): void {
  if (env.NODE_ENV) ENV.NODE_ENV = env.NODE_ENV;
  if (env.API_BASE_URL) ENV.API_BASE_URL = env.API_BASE_URL;
  if (env.DATABASE_URL) ENV.DATABASE_URL = env.DATABASE_URL;
  if (env.JWT_SECRET) ENV.JWT_SECRET = env.JWT_SECRET;
  if (env.JWT_EXPIRES_IN) ENV.JWT_EXPIRES_IN = env.JWT_EXPIRES_IN;
  if (env.GEMINI_API_KEY) ENV.GEMINI_API_KEY = env.GEMINI_API_KEY;
  if (env.MAX_FILE_SIZE) ENV.MAX_FILE_SIZE = Number(env.MAX_FILE_SIZE);
  if (env.ALLOWED_ORIGINS) {
    ENV.ALLOWED_ORIGINS = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
  }
}
