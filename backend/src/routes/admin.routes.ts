import { Hono } from "hono";
import { LojaController } from "../controllers/loja.controller";
import { AdminUtilizadorController } from "../controllers/admin.utilizador.controller";
import { PublicidadeController } from "../controllers/publicidade.controller";
import { AlertaController } from "../controllers/alerta.controller";
import { MetricasController } from "../controllers/metricas.controller";
import { AdminPagamentoController } from "../controllers/admin.pagamento.controller";
import { DefinicoesController } from "../controllers/definicoes.controller";
import { optionalAuthenticateJWT } from "../middlewares/auth.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const adminRouter = new Hono();

// 1. Métricas Globais da Plataforma
adminRouter.get(
  "/metricas",
  executarHandlers([optionalAuthenticateJWT, MetricasController.getPlatformStats])
);

// 2. Gestão de Lojas
adminRouter.get("/lojas", executarHandlers([optionalAuthenticateJWT, LojaController.list]));
adminRouter.get("/lojas/:id", executarHandlers([optionalAuthenticateJWT, LojaController.getById]));
adminRouter.put("/lojas/:id", executarHandlers([optionalAuthenticateJWT, LojaController.update]));
adminRouter.post(
  "/lojas/:id/bloqueio",
  executarHandlers([optionalAuthenticateJWT, LojaController.toggleBlock])
);
adminRouter.delete(
  "/lojas/:id",
  executarHandlers([optionalAuthenticateJWT, LojaController.delete])
);

// 3. Gestão de Utilizadores / Proprietários
adminRouter.get(
  "/utilizadores",
  executarHandlers([optionalAuthenticateJWT, AdminUtilizadorController.list])
);
adminRouter.put(
  "/utilizadores/:id",
  executarHandlers([optionalAuthenticateJWT, AdminUtilizadorController.update])
);
adminRouter.post(
  "/utilizadores/:id/redefinir-senha",
  executarHandlers([optionalAuthenticateJWT, AdminUtilizadorController.resetPassword])
);

// 4. Gestão de Publicidade & Banners
adminRouter.get(
  "/publicidade",
  executarHandlers([optionalAuthenticateJWT, PublicidadeController.listAll])
);
adminRouter.post(
  "/publicidade",
  executarHandlers([optionalAuthenticateJWT, PublicidadeController.create])
);
adminRouter.put(
  "/publicidade/:id",
  executarHandlers([optionalAuthenticateJWT, PublicidadeController.update])
);
adminRouter.post(
  "/publicidade/:id/alternar",
  executarHandlers([optionalAuthenticateJWT, PublicidadeController.toggleActive])
);
adminRouter.delete(
  "/publicidade/:id",
  executarHandlers([optionalAuthenticateJWT, PublicidadeController.delete])
);

// 5. Central de Alertas e Notificações aos Utilizadores
adminRouter.get(
  "/alertas",
  executarHandlers([optionalAuthenticateJWT, AlertaController.listAll])
);
adminRouter.post(
  "/alertas",
  executarHandlers([optionalAuthenticateJWT, AlertaController.create])
);
adminRouter.post(
  "/alertas/:id/alternar",
  executarHandlers([optionalAuthenticateJWT, AlertaController.toggleActive])
);
adminRouter.delete(
  "/alertas/:id",
  executarHandlers([optionalAuthenticateJWT, AlertaController.delete])
);

// 6. Gestão de Pagamentos & Validação Manual de Comprovativos
adminRouter.get(
  "/pagamentos/dashboard",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.dashboard])
);
adminRouter.get(
  "/pagamentos",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.listar])
);
adminRouter.get(
  "/pagamentos/:id",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.detalhes])
);
adminRouter.post(
  "/pagamentos/:id/aprovar",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.aprovar])
);
adminRouter.post(
  "/pagamentos/:id/rejeitar",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.rejeitar])
);
adminRouter.get(
  "/comprovativos/:comprovativoId/ficheiro",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.visualizarComprovativo])
);

// 7. Configuração de Métodos de Pagamento (Multicaixa Express e Transferência Bancária)
adminRouter.get(
  "/metodos-pagamento",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.listarMetodosPagamento])
);
adminRouter.put(
  "/metodos-pagamento/:tipo",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.atualizarMetodoPagamento])
);

// 8. Gestão de Planos e Preços
adminRouter.get(
  "/planos",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.listarPlanos])
);
adminRouter.post(
  "/planos",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.salvarPlano])
);
adminRouter.put(
  "/planos/:codigo",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.salvarPlano])
);

// 9. Gestão de Clientes e Assinaturas (Suspender, Reativar, Alterar Plano, Conceder Gratuita)
adminRouter.get(
  "/assinaturas",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.listarAssinaturasClientes])
);
adminRouter.post(
  "/assinaturas/:lojaId/gerir",
  executarHandlers([optionalAuthenticateJWT, AdminPagamentoController.gerirAssinaturaLoja])
);

// 10. Definições Globais
adminRouter.get(
  "/definicoes",
  executarHandlers([optionalAuthenticateJWT, DefinicoesController.get])
);
adminRouter.put(
  "/definicoes",
  executarHandlers([optionalAuthenticateJWT, DefinicoesController.update])
);
