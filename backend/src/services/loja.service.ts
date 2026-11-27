import { prisma } from "../database/prisma";
import { EstadoLoja, PlanoLoja } from "@prisma/client";

export class LojaService {
  static async listAll() {
    const lojas = await prisma.loja.findMany({
      include: {
        proprietario: {
          select: { id: true, nome: true, email: true, telefone: true, cargo: true }
        },
        _count: {
          select: { produtos: true, vendas: true }
        }
      },
      orderBy: { dataCriacao: "desc" }
    });

    return lojas.map(l => ({
      id: l.id,
      nomeLoja: l.nomeLoja,
      nif: l.nif,
      endereco: l.endereco,
      telefone: l.telefone,
      estado: l.estado,
      plano: l.plano,
      limiteProdutos: l.limiteProdutos,
      totalProdutos: l._count.produtos,
      totalVendas: l._count.vendas,
      proprietario: l.proprietario,
      dataCriacao: l.dataCriacao.toISOString(),
      dataAtualizacao: l.dataAtualizacao.toISOString()
    }));
  }

  static async getById(id: string) {
    const loja = await prisma.loja.findUnique({
      where: { id },
      include: {
        proprietario: {
          select: { id: true, nome: true, email: true, telefone: true, cargo: true }
        },
        produtos: {
          select: { id: true, nome: true, categoria: true, precoVenda: true, quantidadeStock: true },
          take: 10
        },
        vendas: {
          select: { id: true, numeroFatura: true, valorTotal: true, dataCriacao: true },
          orderBy: { dataCriacao: "desc" },
          take: 10
        },
        _count: {
          select: { produtos: true, vendas: true }
        }
      }
    });

    if (!loja) {
      throw new Error("Loja não encontrada.");
    }

    const volumeVendas = await prisma.venda.aggregate({
      where: { lojaId: id },
      _sum: { valorTotal: true }
    });

    return {
      ...loja,
      totalProdutos: loja._count.produtos,
      totalVendas: loja._count.vendas,
      faturamentoTotal: Number(volumeVendas._sum.valorTotal || 0)
    };
  }

  static async update(id: string, dados: {
    nomeLoja?: string;
    nif?: string;
    endereco?: string;
    telefone?: string;
    plano?: PlanoLoja;
    limiteProdutos?: number;
  }) {
    return prisma.loja.update({
      where: { id },
      data: {
        ...(dados.nomeLoja && { nomeLoja: dados.nomeLoja }),
        ...(dados.nif !== undefined && { nif: dados.nif }),
        ...(dados.endereco && { endereco: dados.endereco }),
        ...(dados.telefone && { telefone: dados.telefone }),
        ...(dados.plano && { plano: dados.plano }),
        ...(dados.limiteProdutos && { limiteProdutos: Number(dados.limiteProdutos) })
      }
    });
  }

  static async toggleBlock(id: string, motivo?: string, adminNome = "Administrador") {
    const loja = await prisma.loja.findUnique({ where: { id } });
    if (!loja) {
      throw new Error("Loja não encontrada.");
    }

    const novoEstado: EstadoLoja = loja.estado === EstadoLoja.BLOQUEADA ? EstadoLoja.ATIVA : EstadoLoja.BLOQUEADA;

    const atualizada = await prisma.loja.update({
      where: { id },
      data: { estado: novoEstado }
    });

    await prisma.registoAuditoria.create({
      data: {
        acao: novoEstado === EstadoLoja.BLOQUEADA ? "LOJA_BLOQUEADA" : "LOJA_DESBLOQUEADA",
        detalhes: `Loja "${loja.nomeLoja}" (${loja.id}) foi ${novoEstado === EstadoLoja.BLOQUEADA ? "bloqueada" : "desbloqueada"}. Motivo: ${motivo || "Ação administrativa manual"}.`,
        adminNome
      }
    });

    return atualizada;
  }

  static async delete(id: string, adminNome = "Administrador") {
    const loja = await prisma.loja.findUnique({ where: { id } });
    if (!loja) {
      // Idempotência: se a loja já foi eliminada anteriormente, retorna sucesso sem lançar erro 500
      return { success: true, jaEliminada: true };
    }

    // Execução sequencial via queries individuais (stateless HTTPS na Neon Cloud, sem timeout de transação WebSocket)
    // 1. Remover comprovativos e pedidos de pagamento associados à loja
    await prisma.comprovativoPagamento.deleteMany({
      where: { pedidoPagamento: { lojaId: id } }
    });
    await prisma.pedidoPagamento.deleteMany({
      where: { lojaId: id }
    });
    await prisma.historicoAssinatura.deleteMany({
      where: { lojaId: id }
    });
    await prisma.assinatura.deleteMany({
      where: { lojaId: id }
    });

    // 2. Remover itens de venda e movimentos de stock (evita bloqueio FK ItemVenda -> Produto)
    await prisma.itemVenda.deleteMany({
      where: {
        OR: [
          { venda: { lojaId: id } },
          { produto: { lojaId: id } }
        ]
      }
    });
    await prisma.movimentoStock.deleteMany({
      where: { produto: { lojaId: id } }
    });

    // 3. Remover vendas, produtos, fiados, fornecedores e demais registos dependentes
    await prisma.venda.deleteMany({ where: { lojaId: id } });
    await prisma.produto.deleteMany({ where: { lojaId: id } });
    await prisma.fiado.deleteMany({ where: { lojaId: id } });
    await prisma.fornecedor.deleteMany({ where: { lojaId: id } });
    await prisma.alertaGlobal.deleteMany({ where: { lojaId: id } });
    await prisma.documentoLoja.deleteMany({ where: { lojaId: id } });
    await prisma.pedidoSuporte.deleteMany({ where: { lojaId: id } });

    // 4. Desvincular utilizadores que trabalhavam nesta loja
    await prisma.utilizador.updateMany({
      where: { lojaTrabalhadaId: id },
      data: { lojaTrabalhadaId: null }
    });

    // 5. Eliminar a loja de forma idempotente e registar auditoria
    await prisma.loja.deleteMany({ where: { id } });
    await prisma.registoAuditoria.create({
      data: {
        acao: "LOJA_ELIMINADA",
        detalhes: `Loja "${loja.nomeLoja}" (${loja.id}) foi eliminada da plataforma pelo administrador.`,
        adminNome
      }
    });

    return { success: true };
  }
}
