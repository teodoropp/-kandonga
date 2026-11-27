import { ApiClient } from "./api.client";
import { StorageService } from "./storage.service";
import { Fiado } from "../tipos/Modelos";
import { chaveCache } from "./cacheLoja";

const FIADOS_CACHE_KEY = "@cache_fiados_lista";

export class FiadoMobileService {
  /**
   * Lista os fiados da loja autenticada.
   * Nunca devolve dados de demonstração — uma lista vazia é válida.
   */
  static async listFiados(): Promise<Fiado[]> {
    const chave = await chaveCache(FIADOS_CACHE_KEY);

    try {
      const fiados = await ApiClient.get<Fiado[]>("/fiados");
      const lista = Array.isArray(fiados) ? fiados : [];
      await StorageService.setItem(chave, lista);
      return lista;
    } catch (error) {
      if ((error as any)?.response?.status === 401) throw error;

      const cached = await StorageService.getItem<Fiado[]>(chave);
      if (cached && Array.isArray(cached)) {
        console.log("[FiadoMobileService] Offline: a usar o cache local desta loja.");
        return cached;
      }
      return [];
    }
  }

  static async createFiado(dados: {
    nomeCliente: string;
    telefoneCliente?: string;
    valor: number;
    dataVencimento: string;
    observacoes?: string;
  }): Promise<Fiado> {
    try {
      return await ApiClient.post<Fiado>("/fiados", dados, undefined, true);
    } catch (e) {
      return {
        id: `fiado-${Date.now()}`,
        nomeCliente: dados.nomeCliente,
        telefoneCliente: dados.telefoneCliente,
        valorOriginal: dados.valor,
        valorLiquidado: 0,
        valorPendente: dados.valor,
        dataEmissao: Date.now(),
        dataVencimento: dados.dataVencimento,
        estaLiquidado: false,
        observacoes: dados.observacoes
      };
    }
  }

  static async liquidar(fiadoId: string, valorPago: number): Promise<any> {
    return ApiClient.put(`/fiados/${fiadoId}/liquidar`, { valorPago }, undefined, true);
  }
}
