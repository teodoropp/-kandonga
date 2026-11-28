/**
 * Configuração da Base de Dados PostgreSQL (Neon Serverless + Hyperdrive + Fallback Local Node)
 */
import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import { ENV } from "../config/env.config";
import { ehAmbienteCloudflareWorker } from "../config/runtime.config";

// Em Cloudflare Workers o WebSocket é nativo; em Node.js tradicional usamos o pacote 'ws'
if (!ehAmbienteCloudflareWorker()) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    neonConfig.webSocketConstructor = require("ws");
  } catch {
    // Ignora se 'ws' não estiver disponível
  }
}

// Consultas normais usam HTTPS stateless (compatível com Workers e imune a ECONNRESET)
neonConfig.poolQueryViaFetch = true;

export type ModoBaseDados = "NEON_CLOUD" | "CLOUDFLARE_HYPERDRIVE" | "LOCAL_FALLBACK" | "INDEFINIDO";

const isNeonUrl = (url: string): boolean =>
  url.includes("neon.tech") || url.includes("neon.");

function criarClienteComUrl(connectionString: string): PrismaClient | null {
  if (!connectionString) return null;

  if (isNeonUrl(connectionString) || ehAmbienteCloudflareWorker()) {
    const pool = new Pool({
      connectionString,
      max: ehAmbienteCloudflareWorker() ? 1 : 5,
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
    datasources: { db: { url: connectionString } },
    log: ENV.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function criarClienteLocal(): PrismaClient | null {
  if (ehAmbienteCloudflareWorker() || !ENV.LOCAL_DATABASE_URL) return null;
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
let urlAtivaWorker = "";
let modoAtivo: ModoBaseDados = "INDEFINIDO";
let monitorIniciado = false;

function garantirClienteInicial(): PrismaClient {
  if (!clienteAtivo) {
    clienteNeon = clienteNeon || criarClienteComUrl(ENV.DATABASE_URL);
    clienteLocal = clienteLocal || criarClienteLocal();
    clienteAtivo = clienteNeon || clienteLocal || new PrismaClient();
  }
  return clienteAtivo;
}

/**
 * Configura a ligação à Neon PostgreSQL no contexto de Cloudflare Workers.
 * Prioriza a string do Hyperdrive (se configurada) e faz fallback para DATABASE_URL da Neon.
 */
export function configurarBaseDadosWorker(
  connectionString: string,
  usandoHyperdrive = false
): void {
  if (!connectionString) return;

  // Reutiliza o cliente se a connection string do isolado não mudou
  if (clienteAtivo && urlAtivaWorker === connectionString) {
    return;
  }

  const novoCliente = criarClienteComUrl(connectionString);
  if (novoCliente) {
    clienteAtivo = novoCliente;
    urlAtivaWorker = connectionString;
    modoAtivo = usandoHyperdrive ? "CLOUDFLARE_HYPERDRIVE" : "NEON_CLOUD";
  }
}

/**
 * Inicializa a conexão híbrida em ambiente Node.js tradicional:
 *  1. Tenta conectar à Neon Cloud (HTTPS/WSS via @prisma/adapter-neon)
 *  2. Se não houver internet ou a Neon falhar, ativa automaticamente o PostgreSQL Local
 */
export async function inicializarBaseDados(): Promise<ModoBaseDados> {
  clienteNeon = clienteNeon || criarClienteComUrl(ENV.DATABASE_URL);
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

/**
 * Verifica periodicamente (apenas em Node.js tradicional) se a ligação primária voltou.
 */
function iniciarMonitorConexao() {
  if (monitorIniciado || ehAmbienteCloudflareWorker()) return;
  monitorIniciado = true;

  setInterval(async () => {
    if (modoAtivo === "LOCAL_FALLBACK" && clienteNeon) {
      const neonVoltou = await testarCliente(clienteNeon, 4000);
      if (neonVoltou) {
        clienteAtivo = clienteNeon;
        modoAtivo = "NEON_CLOUD";
        console.log("🔄 Ligação à internet restaurada! Base de dados comutada para NEON CLOUD.");
      }
    } else if (modoAtivo === "NEON_CLOUD" && clienteNeon && clienteLocal) {
      const neonOk = await testarCliente(clienteNeon, 4000);
      if (!neonOk) {
        const localOk = await testarCliente(clienteLocal, 3000);
        if (localOk) {
          clienteAtivo = clienteLocal;
          modoAtivo = "LOCAL_FALLBACK";
          console.warn("⚠️ Ligação à Neon Cloud perdida. A operar em POSTGRESQL LOCAL (Offline).");
        }
      }
    }
  }, 30000);
}

export function obterEstadoBaseDados() {
  return {
    modo: modoAtivo,
    neonConfigurado: Boolean(ENV.DATABASE_URL),
    localConfigurado: Boolean(ENV.LOCAL_DATABASE_URL),
  };
}

/**
 * Proxy transparente que encaminha todas as chamadas `prisma.tabela.*`
 * para o cliente ativo no momento (Neon Cloud, Hyperdrive ou PostgreSQL Local).
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const cliente = garantirClienteInicial() as any;
    const valor = cliente[prop];
    return typeof valor === "function" ? valor.bind(cliente) : valor;
  },
});
