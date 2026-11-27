import { ApiClient } from "./api.client";
import { StorageService } from "./storage.service";
import { Fornecedor } from "../tipos/Modelos";
import { chaveCache } from "./cacheLoja";

const FORNECEDORES_CACHE_KEY = "@cache_fornecedores_lista";

export class FornecedorMobileService {
  /**
   * Lista os fornecedores da loja autenticada.
   * Nunca devolve dados de demonstração — uma lista vazia é válida.
   */
  static async listFornecedores(): Promise<Fornecedor[]> {
    const chave = await chaveCache(FORNECEDORES_CACHE_KEY);

    try {
      const fornecedores = await ApiClient.get<Fornecedor[]>("/fornecedores");
      const lista = Array.isArray(fornecedores) ? fornecedores : [];
      await StorageService.setItem(chave, lista);
      return lista;
    } catch (error) {
      if ((error as any)?.response?.status === 401) throw error;

      const cached = await StorageService.getItem<Fornecedor[]>(chave);
      if (cached && Array.isArray(cached)) {
        console.log("[FornecedorMobileService] Offline: a usar o cache local desta loja.");
        return cached;
      }
      return [];
    }
  }

  static async createFornecedor(dados: Omit<Fornecedor, "id">): Promise<Fornecedor> {
    try {
      return await ApiClient.post<Fornecedor>("/fornecedores", dados, undefined, true);
    } catch (e) {
      return {
        ...dados,
        id: `forn-${Date.now()}`
      };
    }
  }

  static async deleteFornecedor(id: string): Promise<any> {
    return ApiClient.delete(`/fornecedores/${id}`, undefined, true);
  }
}
