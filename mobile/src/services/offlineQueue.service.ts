/**
 * Gerenciador de Fila Offline-First
 * Enfileira requisições críticas (como vendas e ajustes de stock) quando offline
 * e sincroniza automaticamente quando a conectividade for restaurada
 */
import { StorageService } from "./storage.service";

export interface QueuedRequest {
  id: string;
  endpoint: string;
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  payload: any;
  timestamp: number;
  retryCount: number;
}

const QUEUE_STORAGE_KEY = "@offline_request_queue";

export class OfflineQueueService {
  static async getQueue(): Promise<QueuedRequest[]> {
    const queue = await StorageService.getItem<QueuedRequest[]>(QUEUE_STORAGE_KEY);
    return queue || [];
  }

  static async enqueue(endpoint: string, method: "POST" | "PUT" | "PATCH" | "DELETE", payload: any): Promise<QueuedRequest> {
    const queue = await this.getQueue();
    const item: QueuedRequest = {
      id: `queue_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      endpoint,
      method,
      payload,
      timestamp: Date.now(),
      retryCount: 0
    };

    queue.push(item);
    await StorageService.setItem(QUEUE_STORAGE_KEY, queue);
    console.log(`[OfflineQueue] Requisição enfileirada: ${method} ${endpoint} (ID: ${item.id})`);
    return item;
  }

  static async remove(id: string): Promise<void> {
    const queue = await this.getQueue();
    const updated = queue.filter(item => item.id !== id);
    await StorageService.setItem(QUEUE_STORAGE_KEY, updated);
  }

  static async clear(): Promise<void> {
    await StorageService.setItem(QUEUE_STORAGE_KEY, []);
  }
}
