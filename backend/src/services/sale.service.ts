import { prisma } from "../database/prisma";

export interface ItemVendaEntrada {
  produtoId: string;
  quantidade: number;
}

export class SaleService {
  static async listSales(lojaId: string, limite = 50) {
    const vendas = await prisma.venda.findMany({
      where: { lojaId },
      include: {
        itens: {
          include: {
            produto: { select: { nome: true, categoria: true } }
          }
        },
        utilizador: {
          select: { id: true, nome: true, email: true }
        }
      },
      orderBy: { dataCriacao: "desc" },
      take: limite
    });

    return vendas.map(v => ({
      id: v.id,
      numeroFatura: v.numeroFatura,
      dataHora: v.dataCriacao.getTime(),
      nomeCliente: v.nomeCliente || "Consumidor Geral",
      telefoneCliente: v.telefoneCliente || undefined,
      metodoPagamento: v.metodoPagamento,
      valorTotal: Number(v.valorTotal),
      lucroTotal: Number(v.lucroTotal),
      observacoes: v.observacoes || undefined,
      itens: v.itens.map(it => ({
        id: it.id,
        produtoId: it.produtoId,
        nomeProduto: it.nomeProduto,
        quantidade: it.quantidade,
        precoUnitario: Number(it.precoUnitario),
        subtotal: Number(it.subtotal),
        lucroItem: Number(it.lucroItem)
      }))
    }));
  }

  static async createSale(utilizadorId: string | null, lojaId: string, data: {
    itens: ItemVendaEntrada[];
    metodoPagamento: string;
    nomeCliente?: string;
    telefoneCliente?: string;
    observacoes?: string;
  }) {
    if (!data.itens || data.itens.length === 0) {
      throw new Error("A venda deve conter pelo menos um produto.");
    }

    let valorTotalGeral = 0;
    let lucroTotalGeral = 0;
    const itensValidados: {
      produtoId: string;
      nomeProduto: string;
      quantidade: number;
      precoUnitario: number;
      subtotal: number;
      lucroItem: number;
      novoStock: number;
    }[] = [];

    // Validar existência de produtos, stock e calcular totais
    for (const item of data.itens) {
      // O produto tem de pertencer a esta loja — impede vender stock alheio
      const produto = await prisma.produto.findFirst({
        where: { id: item.produtoId, lojaId }
      });

      if (!produto) {
        throw new Error(`Produto ${item.produtoId} não encontrado nesta loja.`);
      }

      const precoVenda = Number(produto.precoVenda);
      const precoCusto = Number(produto.precoCusto);
      const subtotal = precoVenda * item.quantidade;
      const lucroItem = (precoVenda - precoCusto) * item.quantidade;

      valorTotalGeral += subtotal;
      lucroTotalGeral += lucroItem;

      itensValidados.push({
        produtoId: item.produtoId,
        nomeProduto: produto.nome,
        quantidade: item.quantidade,
        precoUnitario: precoVenda,
        subtotal,
        lucroItem,
        novoStock: Math.max(0, produto.quantidadeStock - item.quantidade)
      });
    }

    // Numeração sequencial por loja (cada loja tem a sua série de faturas)
    const totalVendasExistentes = await prisma.venda.count({ where: { lojaId } });
    const numeroFatura = `FAC-2026-${String(totalVendasExistentes + 1).padStart(3, "0")}`;

    // Transação Atómica
    const venda = await prisma.$transaction(async (tx) => {
      const novaVenda = await tx.venda.create({
        data: {
          numeroFatura,
          lojaId,
          utilizadorId: utilizadorId || null,
          valorTotal: valorTotalGeral,
          lucroTotal: lucroTotalGeral,
          metodoPagamento: data.metodoPagamento || "DINHEIRO",
          nomeCliente: data.nomeCliente || "Consumidor Geral",
          telefoneCliente: data.telefoneCliente || null,
          observacoes: data.observacoes || null,
          itens: {
            create: itensValidados.map((it) => ({
              produtoId: it.produtoId,
              nomeProduto: it.nomeProduto,
              quantidade: it.quantidade,
              precoUnitario: it.precoUnitario,
              subtotal: it.subtotal,
              lucroItem: it.lucroItem
            }))
          }
        },
        include: {
          itens: true
        }
      });

      // Abater stock para cada item e registrar movimento
      for (const it of itensValidados) {
        await tx.movimentoStock.create({
          data: {
            produtoId: it.produtoId,
            quantidade: -Math.abs(it.quantidade),
            tipo: "SAIDA",
            motivo: `Venda ${numeroFatura}`
          }
        });

        await tx.produto.update({
          where: { id: it.produtoId },
          data: { quantidadeStock: it.novoStock }
        });
      }

      // Se for fiado, regista automaticamente no módulo de Fiados
      if (data.metodoPagamento === "FIADO") {
        const dataVencimento = new Date(Date.now() + 15 * 86400000);
        await tx.fiado.create({
          data: {
            lojaId,
            nomeCliente: data.nomeCliente || "Consumidor Geral",
            telefoneCliente: data.telefoneCliente || null,
            valorOriginal: valorTotalGeral,
            valorLiquidado: 0,
            valorPendente: valorTotalGeral,
            dataVencimento,
            estaLiquidado: false,
            observacoes: `Referente à fatura ${numeroFatura}`
          }
        });
      }

      return novaVenda;
    });

    return {
      id: venda.id,
      numeroFatura: venda.numeroFatura,
      dataHora: venda.dataCriacao.getTime(),
      nomeCliente: venda.nomeCliente || "Consumidor Geral",
      telefoneCliente: venda.telefoneCliente || undefined,
      metodoPagamento: venda.metodoPagamento,
      valorTotal: Number(venda.valorTotal),
      lucroTotal: Number(venda.lucroTotal),
      observacoes: venda.observacoes || undefined,
      itens: venda.itens.map(it => ({
        id: it.id,
        produtoId: it.produtoId,
        nomeProduto: it.nomeProduto,
        quantidade: it.quantidade,
        precoUnitario: Number(it.precoUnitario),
        subtotal: Number(it.subtotal),
        lucroItem: Number(it.lucroItem)
      }))
    };
  }
}
