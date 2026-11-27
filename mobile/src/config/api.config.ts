/**
 * Configuração Dinâmica da API para Mobile (iOS / Android / Web)
 * Suporta alteração dinâmica de URL base em tempo de execução
 */
import { Platform } from "react-native";

/**
 * URL base do backend.
 *
 * Predefinição de desenvolvimento:
 *   - Android emulador : 10.0.2.2 é o alias para o host da máquina
 *   - iOS / Web        : localhost
 *
 * Em produção define `EXPO_PUBLIC_API_URL` (ver `.env.example`) com o
 * endereço público do servidor. A variável é substituída pelo Metro
 * durante o build, por isso o valor fica escrito dentro do bundle.
 */
const URL_POR_OMISSAO =
  Platform.OS === "android" ? "http://10.0.2.2:5000/api" : "http://localhost:5000/api";

export const DEFAULT_API_BASE_URL =
  (process.env.EXPO_PUBLIC_API_URL ?? "").trim() || URL_POR_OMISSAO;

export interface ApiConfig {
  baseUrl: string;
  timeout: number;
}

class ApiConfigManager {
  private currentBaseUrl: string = DEFAULT_API_BASE_URL;
  private timeoutMs: number = 5000; // 5 segundos para resposta ágil e arranque instantâneo offline

  getBaseUrl(): string {
    return this.currentBaseUrl;
  }

  setBaseUrl(newUrl: string): void {
    if (newUrl && newUrl.trim().length > 0) {
      let sanitized = newUrl.trim();
      if (sanitized.endsWith("/")) {
        sanitized = sanitized.slice(0, -1);
      }
      this.currentBaseUrl = sanitized;
      console.log(`[API Config] Base URL atualizada para: ${this.currentBaseUrl}`);
    }
  }

  getTimeout(): number {
    return this.timeoutMs;
  }

  setTimeout(ms: number): void {
    this.timeoutMs = ms;
  }
}

export const apiConfig = new ApiConfigManager();
