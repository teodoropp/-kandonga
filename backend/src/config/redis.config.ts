/**
 * Configuração de Cache Redis (Opcional em Node.js; desativado automaticamente em Cloudflare Workers)
 */
import Redis from "ioredis";
import { ENV } from "./env.config";
import { ehAmbienteCloudflareWorker } from "./runtime.config";

const criarClienteRedis = (): any => {
  if (ehAmbienteCloudflareWorker()) {
    return {
      status: "disabled",
      get: async () => null,
      set: async () => undefined,
    };
  }

  const cliente = new Redis(ENV.REDIS_URL, {
    lazyConnect: true,
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
  });

  cliente.on("error", () => {
    // Trata graciosamente erros de ligação Redis em modo offline/local
  });

  cliente
    .connect()
    .then(() => {
      console.log("✅ Conectado ao Redis com sucesso.");
    })
    .catch((err) => {
      console.warn("⚠️ Conexão ao Redis indisponível (Modo sem cache/offline):", err.message);
    });

  return cliente;
};

export const redis = criarClienteRedis();

export const getCache = async (key: string): Promise<string | null> => {
  try {
    if (redis.status === "ready") {
      return await redis.get(key);
    }
  } catch (error) {
    console.warn(`Erro ao ler cache [${key}]:`, error);
  }
  return null;
};

export const setCache = async (
  key: string,
  value: string,
  ttlSeconds: number = 300
): Promise<void> => {
  try {
    if (redis.status === "ready") {
      await redis.set(key, value, "EX", ttlSeconds);
    }
  } catch (error) {
    console.warn(`Erro ao salvar cache [${key}]:`, error);
  }
};
