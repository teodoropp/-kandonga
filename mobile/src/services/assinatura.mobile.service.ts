/**
 * Serviço Mobile para Gestão de Planos, Assinaturas e Submissão de Comprovativos
 */
import { ApiClient } from "./api.client";
import {
  EstadoAssinaturaResumo,
  MetodoPagamentoSistema,
  PlanoSubscricao,
  TipoMetodoPagamentoSistema,
} from "../tipos/Modelos";

export class AssinaturaMobileService {
  static async listarPlanosEMetodos(): Promise<{
    planos: PlanoSubscricao[];
    metodosPagamento: MetodoPagamentoSistema[];
  }> {
    return ApiClient.get("/planos");
  }

  static async obterMinhaAssinatura(): Promise<EstadoAssinaturaResumo> {
    return ApiClient.get<EstadoAssinaturaResumo>("/assinaturas/minha");
  }

  static async solicitarAssinatura(dados: {
    codigoPlano?: string;
    metodoEscolhido: TipoMetodoPagamentoSistema;
    tipoPedido?: "UPGRADE" | "RENOVACAO";
  }): Promise<{
    pedido: {
      id: string;
      referencia: string;
      tipoPedido: string;
      valorEsperado: number;
      metodoEscolhido: TipoMetodoPagamentoSistema;
      estado: string;
      planoNome: string;
      planoCodigo: string;
      dataCriacao: string;
    };
    reutilizado: boolean;
  }> {
    return ApiClient.post("/assinaturas/solicitar", dados);
  }

  static async alterarMetodoPedido(
    pedidoId: string,
    metodoEscolhido: TipoMetodoPagamentoSistema
  ) {
    return ApiClient.put(`/assinaturas/pedidos/${pedidoId}/metodo`, {
      metodoEscolhido,
    });
  }

  static async enviarComprovativo(
    pedidoId: string,
    dados: {
      nomeTitularTransferencia: string;
      metodoPagamento: TipoMetodoPagamentoSistema;
      valorTransferido: number;
      dataTransferencia: string;
      referenciaBancaria?: string;
      observacoes?: string;
      ficheiroBase64: string;
      nomeFicheiro: string;
      mimeType: string;
    }
  ): Promise<{
    message: string;
    pedido: {
      id: string;
      referencia: string;
      estado: string;
      dataSubmissaoComprovativo: string | null;
    };
    comprovativoId: string;
  }> {
    return ApiClient.post(`/assinaturas/pedidos/${pedidoId}/comprovativo`, dados);
  }

  static async solicitarCancelamento(motivo?: string): Promise<{ message: string }> {
    return ApiClient.post("/assinaturas/cancelar", { motivo });
  }

  static async validarExportacaoNoServidor(): Promise<{ autorizado: boolean }> {
    return ApiClient.post("/assinaturas/validar-exportacao", {
      funcionalidade: "EXPORTACAO_EXCEL_PDF",
    });
  }

  static async validarAlertaCobrancaNoServidor(): Promise<{ autorizado: boolean }> {
    return ApiClient.post("/assinaturas/validar-alerta-cobranca", {
      funcionalidade: "ALERTAS_COBRANCA_FIADOS",
    });
  }

  static async listarEquipa(): Promise<{
    proprietario: any;
    operadores: Array<{
      id: string;
      nome: string;
      email: string;
      telefone?: string;
      cargo: string;
      dataCriacao: string;
    }>;
  }> {
    return ApiClient.get("/assinaturas/equipa");
  }

  static async adicionarOperadorEquipa(dados: {
    nome: string;
    email: string;
    telefone?: string;
    palavraPasse: string;
    pin?: string;
  }): Promise<{ message: string; operador: any }> {
    return ApiClient.post("/assinaturas/equipa", dados);
  }

  static async removerOperadorEquipa(operadorId: string): Promise<{ message: string }> {
    return ApiClient.delete(`/assinaturas/equipa/${operadorId}`);
  }
}
