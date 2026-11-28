/**
 * Utilitários de Deteção de Ambiente (Node.js Tradicional vs Cloudflare Workers)
 * e Referência Segura a Bindings da Cloudflare.
 */

export interface CloudflareWorkerEnv {
  NODE_ENV?: string;
  API_BASE_URL?: string;
  ALLOWED_ORIGINS?: string;
  JWT_EXPIRES_IN?: string;
  DATABASE_URL?: string;
  JWT_SECRET?: string;
  GEMINI_API_KEY?: string;
  MAX_FILE_SIZE?: string;
  /** Binding opcional do Cloudflare Hyperdrive para pooling de ligações à Neon */
  HYPERDRIVE?: {
    connectionString: string;
  };
  /** Binding opcional de Cloudflare KV para armazenamento de comprovativos */
  KV_COMPROVATIVOS?: {
    get(key: string, options?: { type?: "text" | "arrayBuffer" }): Promise<any>;
    put(key: string, value: string | ArrayBuffer): Promise<void>;
  };
}

let bindingsAtuais: CloudflareWorkerEnv | null = null;

/**
 * Deteta se o código está a correr no runtime V8 dos Cloudflare Workers (workerd).
 */
export function ehAmbienteCloudflareWorker(): boolean {
  try {
    // Em Cloudflare Workers, navigator.userAgent é "Cloudflare-Workers" ou existe WebSocketPair
    const nav = (globalThis as any).navigator;
    if (nav && nav.userAgent === "Cloudflare-Workers") {
      return true;
    }
    if (typeof (globalThis as any).WebSocketPair !== "undefined") {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function definirBindingsWorker(env: CloudflareWorkerEnv): void {
  bindingsAtuais = env;
}

export function obterBindingsWorker(): CloudflareWorkerEnv | null {
  return bindingsAtuais;
}
