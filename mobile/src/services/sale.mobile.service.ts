import { ApiClient } from "./api.client";
import { StorageService } from "./storage.service";
import { Venda } from "../tipos/Modelos";
import { chaveCache } from "./cacheLoja";

const VENDAS_CACHE_KEY = "@cache_vendas_lista";

export class SaleMobileService {
  /**
   * Lista as vendas da loja autenticada.
   * Nunca devolve dados de demonstração — uma lista vazia é válida.
   */
  static async listSales(): Promise<Venda[]> {
    const chave = await chaveCache(VENDAS_CACHE_KEY);

    try {
      const vendas = await ApiClient.get<Venda[]>("/vendas");
      const lista = Array.isArray(vendas) ? vendas : [];
      await StorageService.setItem(chave, lista);
      return lista;
    } catch (error) {
      if ((error as any)?.response?.status === 401) throw error;

      const cached = await StorageService.getItem<Venda[]>(chave);
      if (cached && Array.isArray(cached)) {
        console.log("[SaleMobileService] Offline: a usar o cache local desta loja.");
        return cached;
      }
      return [];
    }
  }

  static async submitSale(dados: {
    itens: Array<{ produtoId: string; quantidade: number }>;
    metodoPagamento: Venda["metodoPagamento"];
    nomeCliente?: string;
    telefoneCliente?: string;
    observacoes?: string;
  }): Promise<any> {
    return ApiClient.post<any>("/vendas", dados, undefined, true);
  }
}
