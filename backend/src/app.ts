import express, { Request, Response } from "express";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { ENV } from "./config/env.config";
import { corsMiddleware } from "./middlewares/cors.middleware";
import { apiLimiter } from "./middlewares/rateLimit.middleware";
import { errorHandler } from "./middlewares/errorHandler.middleware";
import { mainRouter } from "./routes";

export const app = express();

// Middlewares essenciais de segurança e utilitários
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(corsMiddleware);
app.use(apiLimiter);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

if (ENV.NODE_ENV !== "test") {
  app.use(morgan("combined"));
}

// Servir diretório de uploads públicos
app.use("/uploads", express.static(ENV.UPLOAD_DIR));

// Rota raiz de status
app.get("/", (req: Request, res: Response) => {
  res.json({
    name: "Meu Stock API",
    status: "ONLINE",
    version: "1.0.0",
    docs: "/api/health",
    cloud: "EGATE CLOUD"
  });
});

// Endpoint global /health
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "OK",
    service: "Meu Stock API / EGATE CLOUD",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Montar rotas principais sob /api
app.use("/api", mainRouter);

// Middleware global de tratamento de erros
app.use(errorHandler);
