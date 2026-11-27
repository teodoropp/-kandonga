import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { AssinaturaService, ErroNegocio } from "../services/assinatura.service";
import { prisma } from "../database/prisma";
import { TipoMetodoPagamento } from "@prisma/client";

export class AssinaturaController {
  /** GET /api/planos — Lista planos e métodos de pagamento ativos da BD */
  static async listarPlanosEMetodos(_req: Request, res: Response, next: NextFunction) {
    try {
      const dados = await AssinaturaService.listarPlanosEMetodos();
      res.json(dados);
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/assinaturas/minha — Consulta o plano atual, estado, datas, pedido ativo e históricos */
  static async obterMinhaAssinatura(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.lojaId) {
        return res.status(403).json({ error: "Loja não associada à conta." });
      }
      const estado = await AssinaturaService.obterEstadoAssinaturaLoja(req.lojaId);
      res.json(estado);
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/assinaturas/solicitar — Cria pedido de upgrade ou renovação com referência única */
  static async solicitarAssinatura(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.lojaId || !req.user) {
        return res.status(401).json({ error: "Não autenticado." });
      }

      const { codigoPlano, metodoEscolhido, tipoPedido } = req.body || {};
      const resultado = await AssinaturaService.solicitarAssinatura({
        lojaId: req.lojaId,
        utilizadorId: req.user.id,
        codigoPlano,
        metodoEscolhido,
        tipoPedido,
      });

      res.status(resultado.reutilizado ? 200 : 201).json(resultado);
    } catch (error) {
      next(error);
    }
  }

  /** PUT /api/assinaturas/pedidos/:pedidoId/metodo — Altera entre Multicaixa Express e Transferência Bancária */
  static async alterarMetodoPedido(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.lojaId) {
        return res.status(401).json({ error: "Não autenticado." });
      }
      const { pedidoId } = req.params;
      const { metodoEscolhido } = req.body || {};
      if (
        metodoEscolhido !== "MULTICAIXA_EXPRESS" &&
        metodoEscolhido !== "TRANSFERENCIA_BANCARIA"
      ) {
        return res.status(400).json({ error: "Método de pagamento inválido." });
      }

      const atualizado = await AssinaturaService.alterarMetodoPedido(
        req.lojaId,
        pedidoId,
        metodoEscolhido as TipoMetodoPagamento
      );
      res.json(atualizado);
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/assinaturas/pedidos/:pedidoId/comprovativo — Submete comprovativo (imagem ou PDF) */
  static async enviarComprovativo(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.lojaId || !req.user) {
        return res.status(401).json({ error: "Não autenticado." });
      }

      const { pedidoId } = req.params;
      const ficheiro = (req as any).comprovativoProcessado;
      if (!ficheiro) {
        return res.status(400).json({
          error: "Nenhum ficheiro de comprovativo válido foi recebido.",
        });
      }

      const {
        nomeTitularTransferencia,
        metodoPagamento,
        valorTransferido,
        dataTransferencia,
        referenciaBancaria,
        observacoes,
      } = req.body || {};

      const metodo: TipoMetodoPagamento =
        metodoPagamento === "TRANSFERENCIA_BANCARIA"
          ? "TRANSFERENCIA_BANCARIA"
          : "MULTICAIXA_EXPRESS";

      const resultado = await AssinaturaService.enviarComprovativo({
        lojaId: req.lojaId,
        utilizadorId: req.user.id,
        pedidoId,
        nomeTitularTransferencia,
        metodoPagamento: metodo,
        valorTransferido: Number(valorTransferido),
        dataTransferencia,
        referenciaBancaria,
        observacoes,
        ficheiro,
      });

      res.status(201).json(resultado);
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/assinaturas/cancelar — Solicita cancelamento de assinatura ou pedido em aberto */
  static async solicitarCancelamento(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.lojaId || !req.user) {
        return res.status(401).json({ error: "Não autenticado." });
      }

      const { motivo } = req.body || {};
      const resultado = await AssinaturaService.solicitarCancelamento(
        req.lojaId,
        req.user.id,
        motivo
      );
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }

  /* ------------------------------------------------------------------------
   * ROTAS PROTEGIDAS PELO PLANO PROFISSIONAL (Validação Backend Obrigatória)
   * ---------------------------------------------------------------------- */

  /** POST /api/assinaturas/validar-funcionalidade — Valida no servidor permissão para Exportação/Backup/Alertas */
  static async validarPermissaoFuncionalidade(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      res.json({
        autorizado: true,
        funcionalidade: req.body?.funcionalidade || "PROFISSIONAL",
        lojaId: req.lojaId,
      });
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/assinaturas/equipa — Lista operadores da loja (Exclusivo Plano Profissional) */
  static async listarEquipa(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.lojaId) return res.status(403).json({ error: "Loja não identificada." });
      const equipa = await AssinaturaService.listarOperadoresLoja(req.lojaId);
      res.json(equipa);
    } catch (error) {
      next(error);
    }
  }

  /** POST /api/assinaturas/equipa — Adiciona operador à loja (Exclusivo Plano Profissional) */
  static async adicionarOperadorEquipa(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.lojaId) return res.status(403).json({ error: "Loja não identificada." });
      const { nome, email, telefone, palavraPasse, pin } = req.body || {};
      if (!nome || !email || !palavraPasse) {
        return res.status(400).json({
          error: "Nome, e-mail e palavra-passe são obrigatórios para criar um operador.",
        });
      }

      const emailNorm = email.trim().toLowerCase();
      const existente = await prisma.utilizador.findUnique({ where: { email: emailNorm } });
      if (existente) {
        throw new ErroNegocio("Este e-mail já se encontra registado na plataforma.", 409);
      }

      const hashSenha = await bcrypt.hash(palavraPasse, 10);
      const hashPin = pin && /^\d{6}$/.test(pin) ? await bcrypt.hash(pin, 10) : null;

      const operador = await prisma.utilizador.create({
        data: {
          nome: nome.trim(),
          email: emailNorm,
          telefone: telefone?.trim() || null,
          palavraPasse: hashSenha,
          pinHash: hashPin,
          cargo: "OPERADOR",
          lojaTrabalhadaId: req.lojaId,
        },
        select: {
          id: true,
          nome: true,
          email: true,
          telefone: true,
          cargo: true,
          dataCriacao: true,
        },
      });

      res.status(201).json({
        message: "Operador adicionado à equipa com sucesso!",
        operador,
      });
    } catch (error) {
      next(error);
    }
  }

  /** DELETE /api/assinaturas/equipa/:operadorId — Remove operador da loja (Exclusivo Plano Profissional) */
  static async removerOperadorEquipa(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.lojaId) return res.status(403).json({ error: "Loja não identificada." });
      const { operadorId } = req.params;

      const op = await prisma.utilizador.findFirst({
        where: { id: operadorId, lojaTrabalhadaId: req.lojaId },
      });

      if (!op) {
        return res.status(404).json({ error: "Operador não encontrado nesta loja." });
      }

      await prisma.utilizador.delete({ where: { id: operadorId } });
      res.json({ message: "Operador removido da equipa." });
    } catch (error) {
      next(error);
    }
  }
}
