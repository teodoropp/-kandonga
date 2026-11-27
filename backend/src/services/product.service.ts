import { prisma } from "../database/prisma";
import { getCache, setCache } from "../config/redis.config";

export class ProductService {
  static async listAll(lojaId: string) {
    // Cache com a loja no nome: sem isto, uma loja via o stock de outra
    const cacheKey = `produtos:loja:${lojaId}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }

    const produtos = await prisma.produto.findMany({
      where: { lojaId },
      include: {
        movimentosStock: {
          orderBy: { dataCriacao: "desc" },
          take: 5
        }
      },
      orderBy: { nome: "asc" }
    });

    // Mapear para o formato do app se necessário
    const formatados = produtos.map(p => ({
      id: p.id,
      nome: p.nome,
      categoria: p.categoria,
      precoVenda: Number(p.precoVenda),
      precoCusto: Number(p.precoCusto),
      quantidadeStock: p.quantidadeStock,
      limiteMinimoStock: p.limiteMinimoStock,
      unidade: p.unidade,
      codigoBarras: p.codigoBarras || undefined,
      imagemUri: p.imagemUri || undefined,
    }));

    await setCache(cacheKey, JSON.stringify(formatados), 60);
    return formatados;
  }

  static async getById(lojaId: string, id: string) {
    const produto = await prisma.produto.findFirst({
      where: { id, lojaId },
      include: { movimentosStock: true }
    });

    if (!produto) {
      throw Object.assign(new Error("Produto não encontrado."), { status: 404 });
    }

    return {
      ...produto,
      precoVenda: Number(produto.precoVenda),
      precoCusto: Number(produto.precoCusto)
    };
  }

  static async create(lojaId: string, data: {
    nome: string;
    codigoBarras?: string;
    descricao?: string;
    categoria: string;
    precoVenda: number;
    precoCusto: number;
    limiteMinimoStock?: number;
    unidade?: string;
    quantidadeStock?: number;
    imagemUri?: string;
  }) {
    const produto = await prisma.produto.create({
      data: {
        lojaId,
        nome: data.nome,
        codigoBarras: data.codigoBarras || null,
        descricao: data.descricao || null,
        categoria: data.categoria,
        precoVenda: data.precoVenda,
        precoCusto: data.precoCusto,
        quantidadeStock: data.quantidadeStock ? Number(data.quantidadeStock) : 0,
        limiteMinimoStock: data.limiteMinimoStock ? Number(data.limiteMinimoStock) : 5,
        unidade: data.unidade || "un",
        imagemUri: data.imagemUri || null
      }
    });

    if (data.quantidadeStock && Number(data.quantidadeStock) > 0) {
      await prisma.movimentoStock.create({
        data: {
          produtoId: produto.id,
          quantidade: Number(data.quantidadeStock),
          tipo: "ENTRADA",
          motivo: "Stock Inicial"
        }
      });
    }

    return {
      ...produto,
      precoVenda: Number(produto.precoVenda),
      precoCusto: Number(produto.precoCusto)
    };
  }

  static async update(lojaId: string, id: string, data: Partial<{
    nome: string;
    categoria: string;
    precoVenda: number;
    precoCusto: number;
    quantidadeStock: number;
    limiteMinimoStock: number;
    unidade: string;
    codigoBarras?: string;
    imagemUri?: string;
  }>) {
    // updateMany + filtro por loja: não deixa editar produtos de outra loja
    const { count } = await prisma.produto.updateMany({
      where: { id, lojaId },
      data: {
        ...(data.nome && { nome: data.nome }),
        ...(data.categoria && { categoria: data.categoria }),
        ...(data.precoVenda !== undefined && { precoVenda: data.precoVenda }),
        ...(data.precoCusto !== undefined && { precoCusto: data.precoCusto }),
        ...(data.quantidadeStock !== undefined && { quantidadeStock: data.quantidadeStock }),
        ...(data.limiteMinimoStock !== undefined && { limiteMinimoStock: data.limiteMinimoStock }),
        ...(data.unidade && { unidade: data.unidade }),
        ...(data.codigoBarras !== undefined && { codigoBarras: data.codigoBarras }),
        ...(data.imagemUri !== undefined && { imagemUri: data.imagemUri })
      }
    });

    if (count === 0) {
      throw Object.assign(new Error("Produto não encontrado."), { status: 404 });
    }

    const produto = await prisma.produto.findFirst({ where: { id, lojaId } });

    return {
      ...produto,
      precoVenda: Number(produto!.precoVenda),
      precoCusto: Number(produto!.precoCusto)
    };
  }

  static async delete(lojaId: string, id: string) {
    // deleteMany + filtro: não deixa apagar produtos de outra loja
    const { count } = await prisma.produto.deleteMany({ where: { id, lojaId } });
    if (count === 0) {
      throw Object.assign(new Error("Produto não encontrado."), { status: 404 });
    }
    return { success: true };
  }

  static async updateStock(lojaId: string, produtoId: string, quantidade: number, tipo: "ENTRADA" | "SAIDA", motivo?: string) {
    // Filtro por loja: impede mexer no stock de produtos alheios
    const produto = await prisma.produto.findFirst({ where: { id: produtoId, lojaId } });
    if (!produto) {
      throw Object.assign(new Error("Produto não encontrado."), { status: 404 });
    }

    const alteracao = tipo === "SAIDA" ? -Math.abs(quantidade) : Math.abs(quantidade);
    const novoStock = Math.max(0, produto.quantidadeStock + alteracao);

    const [movimento] = await prisma.$transaction([
      prisma.movimentoStock.create({
        data: {
          produtoId,
          quantidade: alteracao,
          tipo,
          motivo: motivo || (tipo === "ENTRADA" ? "Entrada Manual" : "Saída Manual")
        }
      }),
      prisma.produto.updateMany({
        where: { id: produtoId, lojaId },
        data: { quantidadeStock: novoStock }
      })
    ]);

    return movimento;
  }
}
