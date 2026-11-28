/**
 * Ponto de Entrada (Entry Point) para Cloudflare Workers (+Kandonga API)
 *
 * Injeta as variáveis e secrets do Worker, configura a ligação à Neon PostgreSQL
 * (via Hyperdrive quando configurado, ou HTTPS Serverless) e encaminha a requisição
 * diretamente para a aplicação Hono (100% compatível com o runtime V8).
 */
import { app } from "./app";
import { atualizarAmbienteWorker } from "./config/env.config";
import { CloudflareWorkerEnv, definirBindingsWorker } from "./config/runtime.config";
import { configurarBaseDadosWorker } from "./database/prisma";

const worker: ExportedHandler<CloudflareWorkerEnv> = {
  async fetch(request, env, ctx): Promise<Response> {
    try {
      // 1. Disponibilizar bindings e secrets do Worker para o pedido atual
      definirBindingsWorker(env);
      atualizarAmbienteWorker(env);

      // 2. Configurar acesso à Neon PostgreSQL (prioriza Hyperdrive se configurado)
      const connectionString = env.HYPERDRIVE?.connectionString || env.DATABASE_URL || "";
      if (connectionString) {
        configurarBaseDadosWorker(connectionString, Boolean(env.HYPERDRIVE?.connectionString));
      }

      // 3. Encaminhar a requisição HTTP para o Hono preservando todas as rotas e contratos JSON
      return await app.fetch(request, env as any, ctx);
    } catch (erro: any) {
      console.error("[Worker Error]", erro?.message || erro);
      return new Response(
        JSON.stringify({
          error: "Erro interno no servidor Cloudflare Worker.",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        }
      );
    }
  },
};

export default worker;
