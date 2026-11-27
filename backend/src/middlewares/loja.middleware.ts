/**
 * Resolução da loja a partir do utilizador autenticado.
 *
 * SEM isto, os endpoints devolviam os dados de TODAS as lojas da base de dados.
 * Cada utilizador (dono de loja) só pode ver e mexer nos seus próprios dados.
 */

import { Response, NextFunction } from "express";
import { prisma } from "../database/prisma";
import { AuthenticatedRequest } from "./auth.middleware";

/** Erro 401/403 com código HTTP (o errorHandler lê `status`). */
class ErroAcesso extends Error {
  status: number;
  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.name = "ErroAcesso";
    this.status = status;
  }
}

/**
 * Middleware que anexa `req.lojaId` à request.
 *
 * - Exige autenticação (401 se não houver token válido).
 * - Resolve a loja do utilizador a partir do JWT.
 * - Bloqueia (403) utilizadores sem loja associada — por exemplo, contas de
 *   administrador criadas pelo painel, que não pertencem a nenhuma loja.
 *
 * A loja é procurada sempre na base de dados (e não no token) para evitar
 * trusting de informação que o cliente possa ter adulterado.
 */
export const requireLoja = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new ErroAcesso("Sessão não iniciada. Faça login novamente.", 401);
    }

    let loja = await prisma.loja.findFirst({
      where: { proprietarioId: req.user.id },
      select: { id: true, nomeLoja: true },
      orderBy: { dataCriacao: "asc" }
    });

    // Suporte a Multiutilizador (Operadores associados a uma loja do Plano Profissional)
    if (!loja) {
      const util = await prisma.utilizador.findUnique({
        where: { id: req.user.id },
        select: { lojaTrabalhadaId: true }
      });
      if (util?.lojaTrabalhadaId) {
        loja = await prisma.loja.findUnique({
          where: { id: util.lojaTrabalhadaId },
          select: { id: true, nomeLoja: true }
        });
      }
    }

    if (!loja) {
      throw new ErroAcesso(
        "A sua conta ainda não tem uma loja associada. Registe a sua loja para continuar.",
        403
      );
    }

    req.lojaId = loja.id;
    next();
  } catch (error) {
    next(error);
  }
};

export { ErroAcesso };