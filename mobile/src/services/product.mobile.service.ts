import { ApiClient } from "./api.client";
import { StorageService } from "./storage.service";
import { Produto } from "../tipos/Modelos";
import { chaveCache } from "./cacheLoja";

const PRODUTOS_CACHE_KEY = "@cache_produtos_lista";

export class ProductMobileService {
  /**
   * Lista os produtos da loja autenticada.
   *
   * NÃO devolve nunca dados de demonstração: uma resposta vazia é uma
   * resposta válida e significa que a loja ainda não tem produtos.
   */
  static async getProducts(): Promise<Produto[]> {
    const chave = await chaveCache(PRODUTOS_CACHE_KEY);

    try {
      const produtos = await ApiClient.get<Produto[]>("/produtos");
      const lista = Array.isArray(produtos) ? produtos : [];

      // Guarda o resultado (mesmo vazio) para uso offline
      await StorageService.setItem(chave, lista);
      return lista;
    } catch (error) {
      const status = (error as any)?.response?.status;

      if (status === 401) {
        throw error; // sessão inválida — o contexto trata (volta ao login)
      }

      // Sem rede: devolve o cache DESTA conta (ou vazio)
      const cached = await StorageService.getItem<Produto[]>(chave);
      if (cached && Array.isArray(cached)) {
        console.log("[ProductMobileService] Offline: a usar o cache local desta loja.");
        return cached;
      }

      console.log("[ProductMobileService] Offline e sem cache. Lista vazia.");
      return [];
    }
  }

  static async createProduct(dados: Omit<Produto, "id">): Promise<Produto> {
    return ApiClient.post<Produto>("/produtos", dados, undefined, true);
  }

  static async updateProduct(id: string, dados: Partial<Produto>): Promise<Produto> {
    return ApiClient.put<Produto>(`/produtos/${id}`, dados, undefined, true);
  }

  static async deleteProduct(id: string): Promise<any> {
    return ApiClient.delete(`/produtos/${id}`, undefined, true);
  }

  static async adjustStock(produtoId: string, quantidade: number, tipo: "ENTRADA" | "SAIDA", motivo?: string): Promise<any> {
    return ApiClient.post(`/produtos/${produtoId}/stock`, { quantidade, tipo, motivo }, undefined, true);
  }
}