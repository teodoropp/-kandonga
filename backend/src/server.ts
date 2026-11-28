/**
 * Ponto de Entrada Local (Node.js) para Desenvolvimento e Servidor Tradicional
 */
import dns from "dns";
dns.setDefaultResultOrder("ipv4first");

import { serve } from "@hono/node-server";
import { app } from "./app";
import { ENV } from "./config/env.config";
import { inicializarBaseDados } from "./database/prisma";
import { garantirDadosIniciaisAssinaturas } from "./config/permissoesPlano";

const startServer = async () => {
  try {
    // Testar conexão híbrida (Neon Cloud -> Fallback PostgreSQL Local)
    const modoDb = await inicializarBaseDados();
    await garantirDadosIniciaisAssinaturas();

    serve(
      {
        fetch: app.fetch,
        port: ENV.PORT,
      },
      () => {
        console.log("====================================================");
        console.log(`🚀 Servidor +Kandonga API a correr na porta ${ENV.PORT}`);
        console.log(`🌐 Base URL: ${ENV.API_BASE_URL}`);
        console.log(`🗄️  Base de Dados: ${modoDb}`);
        console.log(`📡 Modo: ${ENV.NODE_ENV}`);
        console.log(`🏥 Health Check: http://localhost:${ENV.PORT}/health`);
        console.log("====================================================");
      }
    );
  } catch (error: any) {
    console.error("❌ Falha crítica ao inicializar o servidor:", error.message);
    process.exit(1);
  }
};

startServer();
