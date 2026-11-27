import dns from "dns";
import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import { ENV } from "../config/env.config";

// Garante resolução IPv4 prioritária no Windows (evita bloqueios de IPv6 link-local)
dns.setDefaultResultOrder("ipv4first");

// Configura Neon Serverless:
// - poolQueryViaFetch = true: queries normais usam HTTPS stateless (imune a ECONNRESET de Wi-Fi/NAT)
// - webSocketConstructor = ws: usado automaticamente apenas para $transaction interativas
neonConfig.webSocketConstructor = ws;
neonConfig.poolQueryViaFetch = true;

export type ModoBaseDados = "NEON_CLOUD" | "LOCAL_FALLBACK" | "INDEFINIDO";

const isNeonUrl = (url: string): boolean =>
  url.includes("neon.tech") || url.includes("neon.");

function criarClienteNeon(): PrismaClient | null {
  if (!ENV.DATABASE_URL) return null;

  if (isNeonUrl(ENV.DATABASE_URL)) {
    const pool = new Pool({
      connectionString: ENV.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 5000,
      connectionTimeoutMillis: 10000,
    });
    pool.on("error", (err) => {
      console.warn("⚠️ [Neon Pool] Ligação ociosa reiniciada:", err.message);
    });
    const adapter = new PrismaNeon(pool);
    return new PrismaClient({
      adapter,
      log: ENV.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }

  return new PrismaClient({
    datasources: { db: { url: ENV.DATABASE_URL } },
    log: ENV.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function criarClienteLocal(): PrismaClient | null {
  if (!ENV.LOCAL_DATABASE_URL) return null;
  return new PrismaClient({
    datasources: { db: { url: ENV.LOCAL_DATABASE_URL } },
    log: ENV.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

async function testarCliente(cliente: PrismaClient, timeoutMs = 6000): Promise<boolean> {
  try {
    await Promise.race([
      cliente.$queryRaw`SELECT 1`,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Timeout na conexão à base de dados")), timeoutMs)
      ),
    ]);
    return true;
  } catch {
    return false;
  }
}

let clienteNeon: PrismaClient | null = null;
let clienteLocal: PrismaClient | null = null;
let clienteAtivo: PrismaClient | null = null;
let modoAtivo: ModoBaseDados = "INDEFINIDO";
let monitorIniciado = false;

function garantirClienteInicial(): PrismaClient {
  if (!clienteAtivo) {
    clienteNeon = clienteNeon || criarClienteNeon();
    clienteLocal = clienteLocal || criarClienteLocal();
    clienteAtivo = clienteNeon || clienteLocal || new PrismaClient();
  }
  return clienteAtivo;
}

/**
 * Inicializa a conexão híbrida:
 *  1. Tenta conectar à Neon Cloud (HTTPS/WSS via @prisma/adapter-neon)
 *  2. Se não houver internet ou a Neon falhar, ativa automaticamente o PostgreSQL Local
 */
export async function inicializarBaseDados(): Promise<ModoBaseDados> {
  clienteNeon = clienteNeon || criarClienteNeon();
  clienteLocal = clienteLocal || criarClienteLocal();

  if (clienteNeon) {
    console.log("🌐 A testar ligação à Neon Cloud (Serverless HTTPS)...");
    const neonOk = await testarCliente(clienteNeon, 8000);
    if (neonOk) {
      clienteAtivo = clienteNeon;
      modoAtivo = "NEON_CLOUD";
      console.log("✅ Base de dados ativa: NEON CLOUD (PostgreSQL Serverless)");
      iniciarMonitorConexao();
      return modoAtivo;
    }
    console.warn("⚠️ Neon Cloud indisponível no momento. A tentar fallback local...");
  }

  if (clienteLocal) {
    const localOk = await testarCliente(clienteLocal, 4000);
    if (localOk) {
      clienteAtivo = clienteLocal;
      modoAtivo = "LOCAL_FALLBACK";
      console.log("✅ Base de dados ativa: POSTGRESQL LOCAL (Modo Fallback Offline)");
      iniciarMonitorConexao();
      return modoAtivo;
    }
  }

  throw new Error(
    "Não foi possível conectar nem à Neon Cloud nem ao PostgreSQL Local. Verifique as credenciais em .env."
  );
}

/** Monitora periodicamente a conectividade para alternar entre Neon e Local automaticamente. */
function iniciarMonitorConexao() {
  if (monitorIniciado || !clienteNeon || !clienteLocal) return;
  monitorIniciado = true;

  setInterval(async () => {
    try {
      if (modoAtivo === "LOCAL_FALLBACK" && clienteNeon) {
        const neonVoltou = await testarCliente(clienteNeon, 6000);
        if (neonVoltou) {
          clienteAtivo = clienteNeon;
          modoAtivo = "NEON_CLOUD";
          console.log("🔄 Ligação à internet restaurada! Alternado automaticamente para NEON CLOUD.");
        }
      } else if (modoAtivo === "NEON_CLOUD" && clienteNeon && clienteLocal) {
        const neonOk = await testarCliente(clienteNeon, 6000);
        if (!neonOk) {
          const localOk = await testarCliente(clienteLocal, 3000);
          if (localOk) {
            clienteAtivo = clienteLocal;
            modoAtivo = "LOCAL_FALLBACK";
            console.warn("⚠️ Neon inacessível. Alternado automaticamente para POSTGRESQL LOCAL.");
          }
        }
      }
    } catch {
      // Ignora erros transitórios no monitor
    }
  }, 30000);
}

export function obterEstadoBaseDados() {
  return {
    modo: modoAtivo,
    neonConfigurada: !!ENV.DATABASE_URL,
    localConfigurada: !!ENV.LOCAL_DATABASE_URL,
  };
}

/**
 * Proxy transparente que delega todas as operações Prisma para o cliente ativo
 * (Neon Cloud ou PostgreSQL Local), permitindo alternância sem reiniciar o servidor.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const atual = garantirClienteInicial();
    const valor = Reflect.get(atual, prop, atual);
    return typeof valor === "function" ? valor.bind(atual) : valor;
  },
});

export default prisma;
