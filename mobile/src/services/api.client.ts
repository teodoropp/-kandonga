/**
 * Cliente HTTP Centralizado para o App Móvel (iOS / Android)
 * - Suporta troca dinâmica da URL Base
 * - Injeta automaticamente JWT nos Headers
 * - Trata respostas, timeouts e erros de rede
 * - Fallback offline-first integrado
 */
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import { apiConfig } from "../config/api.config";
import { StorageService } from "./storage.service";
import { OfflineQueueService } from "./offlineQueue.service";

const AUTH_TOKEN_KEY = "auth_jwt_token";

export class ApiClient {
  private static axiosInstance: AxiosInstance | null = null;

  private static getInstance(): AxiosInstance {
    const baseURL = apiConfig.getBaseUrl();
    const timeout = apiConfig.getTimeout();

    if (!this.axiosInstance || this.axiosInstance.defaults.baseURL !== baseURL) {
      this.axiosInstance = axios.create({
        baseURL,
        timeout,
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        }
      });

      // Interceptor de Requisição: Injetar Token JWT
      this.axiosInstance.interceptors.request.use(
        async (config) => {
          const token = await StorageService.getSecure(AUTH_TOKEN_KEY);
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
          return config;
        },
        (error) => Promise.reject(error)
      );

      // Interceptor de Resposta: Logging e Tratamento de 401
      this.axiosInstance.interceptors.response.use(
        (response) => response,
        async (error) => {
          if (error.response && error.response.status === 401) {
            console.warn("[ApiClient] Sessão expirada ou não autorizada. Removendo token...");
            await StorageService.removeSecure(AUTH_TOKEN_KEY);
          }
          return Promise.reject(error);
        }
      );
    }

    return this.axiosInstance;
  }

  // Token Management
  static async setAuthToken(token: string): Promise<void> {
    await StorageService.saveSecure(AUTH_TOKEN_KEY, token);
  }

  static async getAuthToken(): Promise<string | null> {
    return StorageService.getSecure(AUTH_TOKEN_KEY);
  }

  static async clearAuthToken(): Promise<void> {
    await StorageService.removeSecure(AUTH_TOKEN_KEY);
  }

  // Generic HTTP Methods
  static async get<T>(endpoint: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const client = this.getInstance();
      const response: AxiosResponse<T> = await client.get(endpoint, config);
      return response.data;
    } catch (error: any) {
      this.handleNetworkError(error, endpoint);
      throw error;
    }
  }

  static async post<T>(endpoint: string, data?: any, config?: AxiosRequestConfig, queueIfOffline = false): Promise<T> {
    try {
      const client = this.getInstance();
      const response: AxiosResponse<T> = await client.post(endpoint, data, config);
      return response.data;
    } catch (error: any) {
      if (queueIfOffline && this.isNetworkError(error)) {
        await OfflineQueueService.enqueue(endpoint, "POST", data);
      }
      this.handleNetworkError(error, endpoint);
      throw error;
    }
  }

  static async put<T>(endpoint: string, data?: any, config?: AxiosRequestConfig, queueIfOffline = false): Promise<T> {
    try {
      const client = this.getInstance();
      const response: AxiosResponse<T> = await client.put(endpoint, data, config);
      return response.data;
    } catch (error: any) {
      if (queueIfOffline && this.isNetworkError(error)) {
        await OfflineQueueService.enqueue(endpoint, "PUT", data);
      }
      this.handleNetworkError(error, endpoint);
      throw error;
    }
  }

  static async delete<T>(endpoint: string, config?: AxiosRequestConfig, queueIfOffline = false): Promise<T> {
    try {
      const client = this.getInstance();
      const response: AxiosResponse<T> = await client.delete(endpoint, config);
      return response.data;
    } catch (error: any) {
      if (queueIfOffline && this.isNetworkError(error)) {
        await OfflineQueueService.enqueue(endpoint, "DELETE", undefined);
      }
      this.handleNetworkError(error, endpoint);
      throw error;
    }
  }

  // Sincronizar itens pendentes na fila offline
  static async syncOfflineQueue(): Promise<{ total: number; synced: number; failed: number }> {
    const queue = await OfflineQueueService.getQueue();
    let synced = 0;
    let failed = 0;

    for (const item of queue) {
      try {
        const client = this.getInstance();
        if (item.method === "POST") {
          await client.post(item.endpoint, item.payload);
        } else if (item.method === "PUT") {
          await client.put(item.endpoint, item.payload);
        } else if (item.method === "PATCH") {
          await client.patch(item.endpoint, item.payload);
        } else if (item.method === "DELETE") {
          await client.delete(item.endpoint);
        }
        await OfflineQueueService.remove(item.id);
        synced++;
      } catch (err) {
        failed++;
      }
    }

    return { total: queue.length, synced, failed };
  }

  private static isNetworkError(error: any): boolean {
    return !error.response || error.code === "ECONNABORTED" || error.message?.includes("Network Error");
  }

  private static handleNetworkError(error: any, endpoint: string): void {
    if (this.isNetworkError(error)) {
      console.warn(`[ApiClient] Falha de rede ao aceder ${endpoint}: ${error.message}`);
    } else {
      console.error(`[ApiClient] Erro na API (${endpoint}):`, error.response?.data || error.message);
    }
  }
}
