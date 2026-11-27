import Redis from "ioredis";
import { ENV } from "./env.config";

export const redis = new Redis(ENV.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 2,
  enableOfflineQueue: false
});

redis.on("error", (err) => {
  // Gracefully handle redis connection errors in offline/local mode
});

redis.connect()
  .then(() => {
    console.log("✅ Conectado ao Redis com sucesso.");
  })
  .catch((err) => {
    console.warn("⚠️ Conexão ao Redis indisponível (Modo sem cache/offline):", err.message);
  });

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

export const setCache = async (key: string, value: string, ttlSeconds: number = 300): Promise<void> => {
  try {
    if (redis.status === "ready") {
      await redis.set(key, value, "EX", ttlSeconds);
    }
  } catch (error) {
    console.warn(`Erro ao salvar cache [${key}]:`, error);
  }
};
