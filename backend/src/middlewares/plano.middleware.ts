/**
 * Middleware de Controlo Centralizado de Funcionalidades por Plano
 *
 * Verifica na base de dados se a loja autenticada possui acesso à funcionalidade
 * solicitada. Se a assinatura tiver expirado, atualiza automaticamente o estado
 * para EXPIRADA e bloqueia o acesso às funcionalidades exclusivas do Plano Profissional.
 */
import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth.middleware";
import { CodigoFuncionalidade } from "../config/permissoesPlano";
import { AssinaturaService } from "../services/assinatura.service";

export const requireFuncionalidadePlano = (funcionalidade: CodigoFuncionalidade) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const lojaId = req.lojaId;
      if (!lojaId) {
        return res.status(403).json({
          error: "Loja não identificada para verificação de plano.",
        });
      }

      const resumo = await AssinaturaService.obterEstadoAssinaturaLoja(lojaId);
      const autorizada = resumo.funcionalidadesAtivas.includes(funcionalidade);

      if (!autorizada) {
        return res.status(403).json({
          error: `Esta funcionalidade (${funcionalidade}) é exclusiva do Plano Profissional. Atualize o seu plano para desbloquear.`,
          codigo: "PLANO_PROFISSIONAL_REQUERIDO",
          funcionalidade,
          planoAtual: resumo.planoAtual.codigo,
          estadoAssinatura: resumo.assinatura.estado,
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
