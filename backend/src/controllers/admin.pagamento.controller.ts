import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { AdminPagamentoService } from "../services/admin.pagamento.service";
import { obterBindingsWorker } from "../config/runtime.config";
import { TipoMetodoPagamento } from "@prisma/client";

export class AdminPagamentoController {
  private static obterNomeAdmin(req: AuthenticatedRequest): string {
    return (
      (req.headers["x-admin-nome"] as string) ||
      req.user?.email ||
      "Weza Santos (Admin)"
    );
  }

  /** GET /api/admin/pagamentos/dashboard — 9 indicadores dinâmicos */
  static async dashboard(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const stats = await AdminPagamentoService.obterDashboardPagamentos();
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/admin/pagamentos — Lista de pagamentos com filtros */
  static async listar(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { estado, metodo, pesquisa, dataInicio, dataFim } = req.query;
      const lista = await AdminPagamentoService.listarPagamentos({
        estado: estado as string,
        metodo: metodo as string,
        pesquisa: pesquisa as string,
        dataInicio: dataInicio as string,
        dataFim: dataFim as string,
      });
      res.json(lista);
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/admin/pagamentos/:id — Detalhes completos de um pagamento */
  static async detalhes(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const item = await AdminPagamentoService.obterDetalhesPagamento(id);
      res.json(item);
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/admin/comprovativos/:comprovativoId/ficheiro — Visualização segura de comprovativo (imagem/PDF) */
  static async visualizarComprovativo(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { comprovativoId } = req.params;
      const tokenQuery = req.query.token as string | undefined;

      // Autoriza se o utilizador tiver JWT de administrador OU token temporário HMAC válido
      const temJwtAdmin = req.user && (req.user.cargo === "ADMINISTRADOR" || req.user.role === "ADMINISTRADOR");
      const temTokenHmacValido = AdminPagamentoService.validarTokenVisualizacaoComprovativo(
        comprovativoId,
        tokenQuery
      );

      if (!temJwtAdmin && !temTokenHmacValido) {
        return res.status(403).json({
          error: "Acesso negado: URL de visualização de comprovativo expirado ou sem autorização administrativa.",
        });
      }

      const comp = await AdminPagamentoService.obterFicheiroComprovativo(comprovativoId);
      res.setHeader("Content-Type", comp.mimeType);
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${encodeURIComponent(comp.nomeFicheiroOriginal)}"`
      );
      res.setHeader("Cache-Control", "private, max-age=300");

      // Suporte para comprovativos guardados na BD (Data URL) ou Cloudflare KV
      if (comp.caminhoPrivado.startsWith("data:")) {
        const match = comp.caminhoPrivado.match(/^data:[^;]+;base64,(.+)$/s);
        if (!match) {
          return res.status(500).json({ error: "Formato interno de comprovativo inválido." });
        }
        return res.send(Buffer.from(match[1], "base64"));
      }

      if (comp.caminhoPrivado.startsWith("kv:")) {
        const chaveKv = comp.caminhoPrivado.slice(3);
        const bindings = obterBindingsWorker();
        const base64Kv = await bindings?.KV_COMPROVATIVOS?.get(chaveKv, { type: "text" });
        if (!base64Kv) {
          return res.status(404).json({ error: "Comprovativo não encontrado no armazenamento KV." });
        }
        return res.send(Buffer.from(base64Kv, "base64"));
      }

      res.sendFile(comp.caminhoPrivado);
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/admin/pagamentos/:id/aprovar — Aprova pagamento e ativa assinatura automaticamente */
  static async aprovar(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { confirmacaoRecebimentoReal, adminNome } = req.body || {};

      const resultado = await AdminPagamentoService.aprovarPagamento({
        pedidoId: id,
        adminId: req.user?.id,
        adminNome: adminNome || AdminPagamentoController.obterNomeAdmin(req),
        confirmacaoRecebimentoReal: Boolean(confirmacaoRecebimentoReal),
      });

      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/admin/pagamentos/:id/rejeitar — Rejeita pagamento com motivo obrigatório */
  static async rejeitar(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { motivoRejeicao, adminNome } = req.body || {};

      const resultado = await AdminPagamentoService.rejeitarPagamento({
        pedidoId: id,
        motivoRejeicao,
        adminId: req.user?.id,
        adminNome: adminNome || AdminPagamentoController.obterNomeAdmin(req),
      });

      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/admin/metodos-pagamento — Lista configurações de Multicaixa Express e Transferência Bancária */
  static async listarMetodosPagamento(
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const metodos = await AdminPagamentoService.listarMetodosPagamentoAdmin();
      res.json(metodos);
    } catch (error) {
      next(error);
    }
  }

  /** PUT /api/admin/metodos-pagamento/:tipo — Edita configuração de Multicaixa Express ou Transferência Bancária */
  static async atualizarMetodoPagamento(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { tipo } = req.params;
      if (tipo !== "MULTICAIXA_EXPRESS" && tipo !== "TRANSFERENCIA_BANCARIA") {
        return res.status(400).json({ error: "Tipo de método de pagamento inválido." });
      }

      const atualizado = await AdminPagamentoService.atualizarMetodoPagamentoAdmin(
        tipo as TipoMetodoPagamento,
        req.body,
        AdminPagamentoController.obterNomeAdmin(req)
      );
      res.json(atualizado);
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/admin/planos — Lista planos no painel admin */
  static async listarPlanos(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const planos = await AdminPagamentoService.listarPlanosAdmin();
      res.json(planos);
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/admin/planos e PUT /api/admin/planos/:codigo — Cria ou atualiza plano */
  static async salvarPlano(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const codigo = req.params.codigo || req.body?.codigo;
      if (!codigo) {
        return res.status(400).json({ error: "O código do plano é obrigatório." });
      }

      const plano = await AdminPagamentoService.criarOuAtualizarPlanoAdmin(
        { ...req.body, codigo },
        AdminPagamentoController.obterNomeAdmin(req)
      );
      res.json(plano);
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/admin/assinaturas — Lista todas as lojas, estados de assinatura e comprovativos */
  static async listarAssinaturasClientes(
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const lista = await AdminPagamentoService.listarAssinaturasClientesAdmin();
      res.json(lista);
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/admin/assinaturas/:lojaId/gerir — Suspender, Reativar, Alterar Plano ou Conceder Gratuita */
  static async gerirAssinaturaLoja(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { lojaId } = req.params;
      const { acao, codigoPlano, diasCortesia, motivo, adminNome } = req.body || {};

      if (
        !["SUSPENDER", "REATIVAR", "ALTERAR_PLANO", "CONCEDER_GRATUITA"].includes(acao)
      ) {
        return res.status(400).json({ error: "Ação administrativa de assinatura inválida." });
      }

      const resultado = await AdminPagamentoService.gerirAssinaturaLojaAdmin({
        lojaId,
        acao,
        codigoPlano,
        diasCortesia,
        motivo,
        adminNome: adminNome || AdminPagamentoController.obterNomeAdmin(req),
      });

      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }
}
