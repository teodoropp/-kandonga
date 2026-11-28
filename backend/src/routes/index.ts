import { Hono } from "hono";
import { authRoutes } from "./auth.routes";
import { productRouter } from "./product.routes";
import { saleRoutes } from "./sale.routes";
import { fiadoRouter } from "./fiado.routes";
import { fornecedorRouter } from "./fornecedor.routes";
import { aiRoutes } from "./ai.routes";
import { dashboardRoutes } from "./dashboard.routes";
import { uploadRoutes } from "./upload.routes";
import { adminRouter } from "./admin.routes";
import { assinaturaRoutes } from "./assinatura.routes";
import { AssinaturaController } from "../controllers/assinatura.controller";
import { PublicidadeController } from "../controllers/publicidade.controller";
import { AlertaController } from "../controllers/alerta.controller";
import { redis } from "../config/redis.config";
import { ehAmbienteCloudflareWorker } from "../config/runtime.config";
import { obterEstadoBaseDados } from "../database/prisma";
import { executarHandlers } from "../utils/honoExpressBridge";

export const mainRouter = new Hono();

// Health Check Central (sem expor credenciais ou dados sensíveis)
mainRouter.get("/health", (c) => {
  const dbStatus = obterEstadoBaseDados();
  return c.json({
    status: "HEALTHY",
    version: "1.0.0",
    service: "Meu Stock API / +Kandonga",
    runtime: ehAmbienteCloudflareWorker() ? "Cloudflare Workers" : "Node.js",
    timestamp: new Date().toISOString(),
    uptime:
      typeof process !== "undefined" && typeof process.uptime === "function"
        ? process.uptime()
        : 0,
    database: dbStatus.modo,
    databaseConfigured: dbStatus.neonConfigurado,
    redis: redis.status === "ready" ? "ONLINE" : "OFFLINE",
  });
});

// Painel e Rotas Administrativas
mainRouter.route("/admin", adminRouter);

// Planos, Assinaturas e Pagamentos
mainRouter.get("/planos", executarHandlers([AssinaturaController.listarPlanosEMetodos]));
mainRouter.route("/assinaturas", assinaturaRoutes);
mainRouter.route("/pagamentos", assinaturaRoutes);

// Rotas em Português e Inglês para o App Móvel e Clientes
mainRouter.route("/produtos", productRouter);
mainRouter.route("/products", productRouter);

mainRouter.route("/vendas", saleRoutes);
mainRouter.route("/sales", saleRoutes);

mainRouter.route("/fiados", fiadoRouter);

mainRouter.route("/fornecedores", fornecedorRouter);
mainRouter.route("/suppliers", fornecedorRouter);

// Publicidade e Banners Públicos para o App Móvel
mainRouter.get("/publicidade", executarHandlers([PublicidadeController.listActive]));
mainRouter.get("/banners", executarHandlers([PublicidadeController.listActive]));

// Alertas Públicos para o App Móvel
mainRouter.get("/alertas", executarHandlers([AlertaController.listActive]));

mainRouter.route("/auth", authRoutes);
mainRouter.route("/autenticacao", authRoutes);

mainRouter.route("/painel", dashboardRoutes);
mainRouter.route("/dashboard", dashboardRoutes);

mainRouter.route("/ia", aiRoutes);
mainRouter.route("/ai", aiRoutes);

mainRouter.route("/upload", uploadRoutes);
