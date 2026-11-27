import { Router } from "express";
import { LojaController } from "../controllers/loja.controller";
import { AdminUtilizadorController } from "../controllers/admin.utilizador.controller";
import { PublicidadeController } from "../controllers/publicidade.controller";
import { AlertaController } from "../controllers/alerta.controller";
import { MetricasController } from "../controllers/metricas.controller";
import { AdminPagamentoController } from "../controllers/admin.pagamento.controller";
import { DefinicoesController } from "../controllers/definicoes.controller";
import { optionalAuthenticateJWT } from "../middlewares/auth.middleware";

export const adminRouter = Router();

// Middleware de autenticação JWT
adminRouter.use(optionalAuthenticateJWT);

// 1. Métricas Globais da Plataforma
adminRouter.get("/metricas", MetricasController.getPlatformStats);

// 2. Gestão de Lojas
adminRouter.get("/lojas", LojaController.list);
adminRouter.get("/lojas/:id", LojaController.getById);
adminRouter.put("/lojas/:id", LojaController.update);
adminRouter.post("/lojas/:id/bloqueio", LojaController.toggleBlock);
adminRouter.delete("/lojas/:id", LojaController.delete);

// 3. Gestão de Utilizadores / Proprietários
adminRouter.get("/utilizadores", AdminUtilizadorController.list);
adminRouter.put("/utilizadores/:id", AdminUtilizadorController.update);
adminRouter.post("/utilizadores/:id/redefinir-senha", AdminUtilizadorController.resetPassword);

// 4. Gestão de Publicidade & Banners
adminRouter.get("/publicidade", PublicidadeController.listAll);
adminRouter.post("/publicidade", PublicidadeController.create);
adminRouter.put("/publicidade/:id", PublicidadeController.update);
adminRouter.post("/publicidade/:id/alternar", PublicidadeController.toggleActive);
adminRouter.delete("/publicidade/:id", PublicidadeController.delete);

// 5. Central de Alertas e Notificações aos Utilizadores
adminRouter.get("/alertas", AlertaController.listAll);
adminRouter.post("/alertas", AlertaController.create);
adminRouter.post("/alertas/:id/alternar", AlertaController.toggleActive);
adminRouter.delete("/alertas/:id", AlertaController.delete);

// 6. Gestão de Pagamentos & Validação Manual de Comprovativos
adminRouter.get("/pagamentos/dashboard", AdminPagamentoController.dashboard);
adminRouter.get("/pagamentos", AdminPagamentoController.listar);
adminRouter.get("/pagamentos/:id", AdminPagamentoController.detalhes);
adminRouter.post("/pagamentos/:id/aprovar", AdminPagamentoController.aprovar);
adminRouter.post("/pagamentos/:id/rejeitar", AdminPagamentoController.rejeitar);
adminRouter.get(
  "/comprovativos/:comprovativoId/ficheiro",
  AdminPagamentoController.visualizarComprovativo
);

// 7. Configuração de Métodos de Pagamento (Multicaixa Express e Transferência Bancária)
adminRouter.get("/metodos-pagamento", AdminPagamentoController.listarMetodosPagamento);
adminRouter.put("/metodos-pagamento/:tipo", AdminPagamentoController.atualizarMetodoPagamento);

// 8. Gestão de Planos e Preços
adminRouter.get("/planos", AdminPagamentoController.listarPlanos);
adminRouter.post("/planos", AdminPagamentoController.salvarPlano);
adminRouter.put("/planos/:codigo", AdminPagamentoController.salvarPlano);

// 9. Gestão de Clientes e Assinaturas (Suspender, Reativar, Alterar Plano, Conceder Gratuita)
adminRouter.get("/assinaturas", AdminPagamentoController.listarAssinaturasClientes);
adminRouter.post("/assinaturas/:lojaId/gerir", AdminPagamentoController.gerirAssinaturaLoja);

// 10. Definições Globais
adminRouter.get("/definicoes", DefinicoesController.get);
adminRouter.put("/definicoes", DefinicoesController.update);
