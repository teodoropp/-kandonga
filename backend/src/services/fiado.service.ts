import { prisma } from "../database/prisma";

export class FiadoService {
  static async listAll(lojaId: string) {
    const fiados = await prisma.fiado.findMany({
      where: { lojaId },
      orderBy: { dataCriacao: "desc" }
    });

    return fiados.map(f => ({
      id: f.id,
      nomeCliente: f.nomeCliente,
      telefoneCliente: f.telefoneCliente || undefined,
      valorOriginal: Number(f.valorOriginal),
      valorLiquidado: Number(f.valorLiquidado),
      valorPendente: Number(f.valorPendente),
      dataEmissao: f.dataEmissao.getTime(),
      dataVencimento: f.dataVencimento.toISOString().split("T")[0],
      estaLiquidado: f.estaLiquidado,
      observacoes: f.observacoes || undefined
    }));
  }

  static async create(lojaId: string, dados: {
    nomeCliente: string;
    telefoneCliente?: string;
    valor: number;
    dataVencimento: string;
    observacoes?: string;
  }) {
    const novo = await prisma.fiado.create({
      data: {
        lojaId,
        nomeCliente: dados.nomeCliente,
        telefoneCliente: dados.telefoneCliente || null,
        valorOriginal: dados.valor,
        valorLiquidado: 0,
        valorPendente: dados.valor,
        dataVencimento: new Date(dados.dataVencimento),
        estaLiquidado: false,
        observacoes: dados.observacoes || null
      }
    });

    return {
      id: novo.id,
      nomeCliente: novo.nomeCliente,
      telefoneCliente: novo.telefoneCliente || undefined,
      valorOriginal: Number(novo.valorOriginal),
      valorLiquidado: Number(novo.valorLiquidado),
      valorPendente: Number(novo.valorPendente),
      dataEmissao: novo.dataEmissao.getTime(),
      dataVencimento: novo.dataVencimento.toISOString().split("T")[0],
      estaLiquidado: novo.estaLiquidado,
      observacoes: novo.observacoes || undefined
    };
  }

  static async liquidar(lojaId: string, id: string, valorPago: number) {
    // O filtro por loja impede liquidar fiados de outra loja
    const fiado = await prisma.fiado.findFirst({ where: { id, lojaId } });
    if (!fiado) {
      throw Object.assign(new Error("Fiado não encontrado."), { status: 404 });
    }

    const novoLiquidado = Number(fiado.valorLiquidado) + valorPago;
    const novoPendente = Math.max(0, Number(fiado.valorOriginal) - novoLiquidado);
    const estaLiquidado = novoPendente <= 0;

    const atualizado = await prisma.fiado.update({
      where: { id },
      data: {
        valorLiquidado: novoLiquidado,
        valorPendente: novoPendente,
        estaLiquidado
      }
    });

    return {
      id: atualizado.id,
      nomeCliente: atualizado.nomeCliente,
      telefoneCliente: atualizado.telefoneCliente || undefined,
      valorOriginal: Number(atualizado.valorOriginal),
      valorLiquidado: Number(atualizado.valorLiquidado),
      valorPendente: Number(atualizado.valorPendente),
      dataEmissao: atualizado.dataEmissao.getTime(),
      dataVencimento: atualizado.dataVencimento.toISOString().split("T")[0],
      estaLiquidado: atualizado.estaLiquidado,
      observacoes: atualizado.observacoes || undefined
    };
  }
}
