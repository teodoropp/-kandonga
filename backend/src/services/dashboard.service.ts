import { prisma } from "../database/prisma";

export class DashboardService {
  static async getStats() {
    const [vendas, totalProdutos, totalVendas] = await Promise.all([
      prisma.venda.findMany({ select: { valorTotal: true, lucroTotal: true } }),
      prisma.produto.count(),
      prisma.venda.count()
    ]);

    const totalReceita = vendas.reduce((acc, curr) => acc + Number(curr.valorTotal), 0);
    const totalLucro = vendas.reduce((acc, curr) => acc + Number(curr.lucroTotal), 0);

    const produtos = await prisma.produto.findMany({
      select: {
        id: true,
        nome: true,
        quantidadeStock: true,
        limiteMinimoStock: true
      }
    });

    const alertasStockBaixo = produtos
      .filter(p => p.quantidadeStock <= p.limiteMinimoStock)
      .map(p => ({
        id: p.id,
        nome: p.nome,
        stockAtual: p.quantidadeStock,
        stockMinimo: p.limiteMinimoStock
      }));

    return {
      receita: totalReceita,
      lucro: totalLucro,
      totalVendas,
      totalProdutos,
      totalAlertasStockBaixo: alertasStockBaixo.length,
      alertasStockBaixo: alertasStockBaixo.slice(0, 5)
    };
  }
}
