import { prisma } from "../database/prisma";
import { EstadoLoja } from "@prisma/client";

export class MetricasService {
  static async getPlatformStats() {
    const [
      totalLojas,
      lojasAtivas,
      lojasBloqueadas,
      totalUtilizadores,
      totalProdutos,
      totalVendas,
      totalBanners,
      bannersAtivos,
      totalAlertas,
      alertasAtivos,
      vendasAgregadas,
      ultimosRegistosAuditoria
    ] = await Promise.all([
      prisma.loja.count(),
      prisma.loja.count({ where: { estado: EstadoLoja.ATIVA } }),
      prisma.loja.count({ where: { estado: EstadoLoja.BLOQUEADA } }),
      prisma.utilizador.count(),
      prisma.produto.count(),
      prisma.venda.count(),
      prisma.bannerPublicidade.count(),
      prisma.bannerPublicidade.count({ where: { ativo: true } }),
      prisma.alertaGlobal.count(),
      prisma.alertaGlobal.count({ where: { ativo: true } }),
      prisma.venda.aggregate({
        _sum: { valorTotal: true, lucroTotal: true }
      }),
      prisma.registoAuditoria.findMany({
        orderBy: { dataCriacao: "desc" },
        take: 15
      })
    ]);

    const volumeTotalKz = Number(vendasAgregadas._sum.valorTotal || 0);
    const lucroTotalKz = Number(vendasAgregadas._sum.lucroTotal || 0);

    return {
      lojas: {
        total: totalLojas,
        ativas: lojasAtivas,
        bloqueadas: lojasBloqueadas
      },
      utilizadores: {
        total: totalUtilizadores
      },
      catalogo: {
        totalProdutos
      },
      financeiro: {
        totalVendas,
        volumeTotalKz,
        lucroTotalKz
      },
      marketing: {
        totalBanners,
        bannersAtivos
      },
      alertas: {
        totalAlertas,
        alertasAtivos
      },
      auditoria: ultimosRegistosAuditoria
    };
  }
}
