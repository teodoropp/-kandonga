/**
 * Aplicação Principal Hono (+Kandonga API)
 * Compatível nativamente com Cloudflare Workers e Node.js (@hono/node-server).
 */
import { Hono } from "hono";
import { cors } from "hono/cors";
import fs from "fs";
import path from "path";
import { ENV } from "./config/env.config";
import { ehAmbienteCloudflareWorker } from "./config/runtime.config";
import { mainRouter } from "./routes";

export const app = new Hono();

// Cabeçalhos de segurança equivalentes ao Helmet
app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "SAMEORIGIN");
  c.header("Referrer-Policy", "no-referrer");
  c.header("Cross-Origin-Resource-Policy", "cross-origin");
});

// Política CORS dinâmica
app.use(
  "*",
  cors({
    origin: (origin) => {
      if (!origin) return "*";
      if (ENV.ALLOWED_ORIGINS.includes("*") || ENV.ALLOWED_ORIGINS.includes(origin)) {
        return origin;
      }
      return "";
    },
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
  })
);

// Servir diretório de uploads públicos apenas em Node.js tradicional
if (!ehAmbienteCloudflareWorker()) {
  app.get("/uploads/:filename", async (c) => {
    const filename = path.basename(c.req.param("filename"));
    const fullPath = path.join(ENV.UPLOAD_DIR, filename);
    if (!fs.existsSync(fullPath)) {
      return c.json({ error: "Ficheiro não encontrado." }, 404);
    }
    const buf = fs.readFileSync(fullPath);
    return new Response(new Uint8Array(buf), { status: 200 });
  });
}

// Rota raiz de status
app.get("/", (c) => {
  return c.json({
    name: "Meu Stock API",
    status: "ONLINE",
    version: "1.0.0",
    docs: "/api/health",
    runtime: ehAmbienteCloudflareWorker() ? "Cloudflare Workers" : "Node.js",
  });
});

// Endpoint global /health (sem expor informações sensíveis)
app.get("/health", (c) => {
  return c.json({
    status: "OK",
    service: "Meu Stock API / +Kandonga",
    runtime: ehAmbienteCloudflareWorker() ? "Cloudflare Workers" : "Node.js",
    timestamp: new Date().toISOString(),
    uptime:
      typeof process !== "undefined" && typeof process.uptime === "function"
        ? process.uptime()
        : 0,
  });
});

// Montar rotas principais sob /api
app.route("/api", mainRouter);

// Tratamento global de erros preservando o formato JSON original
app.onError((err: any, c) => {
  const statusCode = err?.statusCode || err?.status || 500;
  const message = err?.message || "Erro interno do servidor.";

  if (err?.code === "P2002") {
    return c.json(
      {
        error: "Conflito: Já existe um registo com esse valor único.",
        details: err?.meta?.target,
      },
      409
    );
  }

  if (err?.code === "P2025") {
    return c.json({ error: "Registo não encontrado na base de dados." }, 404);
  }

  console.error(`[ERROR] ${statusCode} - ${message}`);

  return c.json(
    {
      error: message,
      ...(ENV.NODE_ENV === "development" && err?.stack ? { stack: err.stack } : {}),
    },
    statusCode
  );
});
