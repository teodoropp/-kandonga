import { prisma } from "../database/prisma";

export class PublicidadeService {
  static async listAll() {
    return prisma.bannerPublicidade.findMany({
      orderBy: { ordem: "asc" }
    });
  }

  static async listActive() {
    return prisma.bannerPublicidade.findMany({
      where: { ativo: true },
      orderBy: { ordem: "asc" }
    });
  }

  static async create(dados: {
    titulo: string;
    subtitulo: string;
    textoBotao?: string;
    etiquetaBadge?: string;
    imagemUrl: string;
    linkDestino?: string;
    tempoExibicaoSegundos?: number;
    ordem?: number;
    ativo?: boolean;
  }) {
    const total = await prisma.bannerPublicidade.count();
    return prisma.bannerPublicidade.create({
      data: {
        titulo: dados.titulo,
        subtitulo: dados.subtitulo,
        textoBotao: dados.textoBotao || "Saber Mais ➔",
        etiquetaBadge: dados.etiquetaBadge || "Patrocinado",
        imagemUrl: dados.imagemUrl,
        linkDestino: dados.linkDestino || null,
        tempoExibicaoSegundos: dados.tempoExibicaoSegundos ? Number(dados.tempoExibicaoSegundos) : 5,
        ordem: dados.ordem !== undefined ? Number(dados.ordem) : total + 1,
        ativo: dados.ativo !== undefined ? dados.ativo : true
      }
    });
  }

  static async update(id: string, dados: Partial<{
    titulo: string;
    subtitulo: string;
    textoBotao: string;
    etiquetaBadge: string;
    imagemUrl: string;
    linkDestino: string;
    tempoExibicaoSegundos: number;
    ordem: number;
    ativo: boolean;
  }>) {
    return prisma.bannerPublicidade.update({
      where: { id },
      data: {
        ...(dados.titulo && { titulo: dados.titulo }),
        ...(dados.subtitulo && { subtitulo: dados.subtitulo }),
        ...(dados.textoBotao && { textoBotao: dados.textoBotao }),
        ...(dados.etiquetaBadge && { etiquetaBadge: dados.etiquetaBadge }),
        ...(dados.imagemUrl && { imagemUrl: dados.imagemUrl }),
        ...(dados.linkDestino !== undefined && { linkDestino: dados.linkDestino }),
        ...(dados.tempoExibicaoSegundos !== undefined && { tempoExibicaoSegundos: Number(dados.tempoExibicaoSegundos) }),
        ...(dados.ordem !== undefined && { ordem: Number(dados.ordem) }),
        ...(dados.ativo !== undefined && { ativo: dados.ativo })
      }
    });
  }

  static async toggleActive(id: string) {
    const banner = await prisma.bannerPublicidade.findUnique({ where: { id } });
    if (!banner) {
      throw new Error("Banner não encontrado.");
    }

    return prisma.bannerPublicidade.update({
      where: { id },
      data: { ativo: !banner.ativo }
    });
  }

  static async delete(id: string) {
    await prisma.bannerPublicidade.delete({ where: { id } });
    return { success: true };
  }
}
