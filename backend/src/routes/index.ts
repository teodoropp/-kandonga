import { Router, Request, Response } from "express";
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
import { obterEstadoBaseDados } from "../database/prisma";

export const mainRouter = Router();

// Health Check Central
mainRouter.get("/health", (req: Request, res: Response) => {
  const dbStatus = obterEstadoBaseDados();
  res.json({
    status: "HEALTHY",
    version: "1.0.0",
    service: "Meu Stock API / EGATE CLOUD",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: dbStatus.modo,
    databaseDetails: dbStatus,
    redis: redis.status === "ready" ? "ONLINE" : "OFFLINE"
  });
});

// Painel e Rotas Administrativas
mainRouter.use("/admin", adminRouter);

// Planos, Assinaturas e Pagamentos
mainRouter.get("/planos", AssinaturaController.listarPlanosEMetodos);
mainRouter.use("/assinaturas", assinaturaRoutes);
mainRouter.use("/pagamentos", assinaturaRoutes);

// Rotas em Português para o App Móvel e Clientes
mainRouter.use("/produtos", productRouter);
mainRouter.use("/products", productRouter);

mainRouter.use("/vendas", saleRoutes);
mainRouter.use("/sales", saleRoutes);

mainRouter.use("/fiados", fiadoRouter);

mainRouter.use("/fornecedores", fornecedorRouter);
mainRouter.use("/suppliers", fornecedorRouter);

// Publicidade e Banners Públicos para o App Móvel
mainRouter.get("/publicidade", PublicidadeController.listActive);
mainRouter.get("/banners", PublicidadeController.listActive);

// Alertas Públicos para o App Móvel
mainRouter.get("/alertas", AlertaController.listActive);

mainRouter.use("/auth", authRoutes);
mainRouter.use("/autenticacao", authRoutes);

mainRouter.use("/painel", dashboardRoutes);
mainRouter.use("/dashboard", dashboardRoutes);

mainRouter.use("/ia", aiRoutes);
mainRouter.use("/ai", aiRoutes);

mainRouter.use("/upload", uploadRoutes);
