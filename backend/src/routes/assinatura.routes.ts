import { Hono } from "hono";
import { AssinaturaController } from "../controllers/assinatura.controller";
import { authenticateJWT } from "../middlewares/auth.middleware";
import { requireLoja } from "../middlewares/loja.middleware";
import { requireFuncionalidadePlano } from "../middlewares/plano.middleware";
import { processarFicheiroComprovativo } from "../middlewares/comprovativoUpload.middleware";
import { executarHandlers } from "../utils/honoExpressBridge";

export const assinaturaRoutes = new Hono();

// Endpoint público/autenticado para consultar planos e métodos de pagamento da BD
assinaturaRoutes.get("/planos", executarHandlers([AssinaturaController.listarPlanosEMetodos]));

// Endpoints autenticados da loja do cliente
assinaturaRoutes.get(
  "/minha",
  executarHandlers([authenticateJWT, requireLoja, AssinaturaController.obterMinhaAssinatura])
);

assinaturaRoutes.post(
  "/solicitar",
  executarHandlers([authenticateJWT, requireLoja, AssinaturaController.solicitarAssinatura])
);

assinaturaRoutes.put(
  "/pedidos/:pedidoId/metodo",
  executarHandlers([authenticateJWT, requireLoja, AssinaturaController.alterarMetodoPedido])
);

assinaturaRoutes.post(
  "/pedidos/:pedidoId/comprovativo",
  executarHandlers(
    [
      authenticateJWT,
      requireLoja,
      processarFicheiroComprovativo,
      AssinaturaController.enviarComprovativo,
    ],
    { campoFicheiro: "comprovativo" }
  )
);

assinaturaRoutes.post(
  "/cancelar",
  executarHandlers([authenticateJWT, requireLoja, AssinaturaController.solicitarCancelamento])
);

/* ---------------------------------------------------------------------------
 * Endpoints Exclusivos do Plano Profissional (Validados no Backend)
 * ------------------------------------------------------------------------- */

assinaturaRoutes.post(
  "/validar-exportacao",
  executarHandlers([
    authenticateJWT,
    requireLoja,
    requireFuncionalidadePlano("EXPORTACAO_EXCEL_PDF"),
    AssinaturaController.validarPermissaoFuncionalidade,
  ])
);

assinaturaRoutes.post(
  "/validar-backup-nuvem",
  executarHandlers([
    authenticateJWT,
    requireLoja,
    requireFuncionalidadePlano("BACKUP_NUVEM_TEMPO_REAL"),
    AssinaturaController.validarPermissaoFuncionalidade,
  ])
);

assinaturaRoutes.post(
  "/validar-alerta-cobranca",
  executarHandlers([
    authenticateJWT,
    requireLoja,
    requireFuncionalidadePlano("ALERTAS_COBRANCA_FIADOS"),
    AssinaturaController.validarPermissaoFuncionalidade,
  ])
);

assinaturaRoutes.get(
  "/equipa",
  executarHandlers([
    authenticateJWT,
    requireLoja,
    requireFuncionalidadePlano("MULTIUTILIZADOR"),
    AssinaturaController.listarEquipa,
  ])
);

assinaturaRoutes.post(
  "/equipa",
  executarHandlers([
    authenticateJWT,
    requireLoja,
    requireFuncionalidadePlano("MULTIUTILIZADOR"),
    AssinaturaController.adicionarOperadorEquipa,
  ])
);

assinaturaRoutes.delete(
  "/equipa/:operadorId",
  executarHandlers([
    authenticateJWT,
    requireLoja,
    requireFuncionalidadePlano("MULTIUTILIZADOR"),
    AssinaturaController.removerOperadorEquipa,
  ])
);
