import { Router } from "express";
import { AssinaturaController } from "../controllers/assinatura.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";
import { requireFuncionalidadePlano } from "../middlewares/plano.middleware";
import {
  comprovativoUploadMiddleware,
  processarFicheiroComprovativo,
} from "../middlewares/comprovativoUpload.middleware";

export const assinaturaRoutes = Router();

// Endpoint público/autenticado para consultar planos e métodos de pagamento da BD
assinaturaRoutes.get("/planos", AssinaturaController.listarPlanosEMetodos);

// Endpoints autenticados da loja do cliente
assinaturaRoutes.get(
  "/minha",
  authenticateJWT,
  requireLoja,
  AssinaturaController.obterMinhaAssinatura
);

assinaturaRoutes.post(
  "/solicitar",
  authenticateJWT,
  requireLoja,
  AssinaturaController.solicitarAssinatura
);

assinaturaRoutes.put(
  "/pedidos/:pedidoId/metodo",
  authenticateJWT,
  requireLoja,
  AssinaturaController.alterarMetodoPedido
);

assinaturaRoutes.post(
  "/pedidos/:pedidoId/comprovativo",
  authenticateJWT,
  requireLoja,
  comprovativoUploadMiddleware.single("comprovativo"),
  processarFicheiroComprovativo,
  AssinaturaController.enviarComprovativo
);

assinaturaRoutes.post(
  "/cancelar",
  authenticateJWT,
  requireLoja,
  AssinaturaController.solicitarCancelamento
);

/* ---------------------------------------------------------------------------
 * Endpoints Exclusivos do Plano Profissional (Validados no Backend)
 * ------------------------------------------------------------------------- */

assinaturaRoutes.post(
  "/validar-exportacao",
  authenticateJWT,
  requireLoja,
  requireFuncionalidadePlano("EXPORTACAO_EXCEL_PDF"),
  AssinaturaController.validarPermissaoFuncionalidade
);

assinaturaRoutes.post(
  "/validar-backup-nuvem",
  authenticateJWT,
  requireLoja,
  requireFuncionalidadePlano("BACKUP_NUVEM_TEMPO_REAL"),
  AssinaturaController.validarPermissaoFuncionalidade
);

assinaturaRoutes.post(
  "/validar-alerta-cobranca",
  authenticateJWT,
  requireLoja,
  requireFuncionalidadePlano("ALERTAS_COBRANCA_FIADOS"),
  AssinaturaController.validarPermissaoFuncionalidade
);

assinaturaRoutes.get(
  "/equipa",
  authenticateJWT,
  requireLoja,
  requireFuncionalidadePlano("MULTIUTILIZADOR"),
  AssinaturaController.listarEquipa
);

assinaturaRoutes.post(
  "/equipa",
  authenticateJWT,
  requireLoja,
  requireFuncionalidadePlano("MULTIUTILIZADOR"),
  AssinaturaController.adicionarOperadorEquipa
);

assinaturaRoutes.delete(
  "/equipa/:operadorId",
  authenticateJWT,
  requireLoja,
  requireFuncionalidadePlano("MULTIUTILIZADOR"),
  AssinaturaController.removerOperadorEquipa
);
