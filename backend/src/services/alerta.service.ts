import { prisma } from "../database/prisma";

export class AlertaService {
  static async listAll() {
    return prisma.alertaGlobal.findMany({
      include: {
        loja: {
          select: { id: true, nomeLoja: true }
        }
      },
      orderBy: { dataCriacao: "desc" }
    });
  }

  static async listActive() {
    return prisma.alertaGlobal.findMany({
      where: { ativo: true },
      orderBy: { dataCriacao: "desc" }
    });
  }

  static async create(dados: {
    titulo: string;
    mensagem: string;
    tipo?: string;
    lojaId?: string;
    ativo?: boolean;
  }) {
    return prisma.alertaGlobal.create({
      data: {
        titulo: dados.titulo,
        mensagem: dados.mensagem,
        tipo: dados.tipo || "INFO",
        lojaId: dados.lojaId || null,
        ativo: dados.ativo !== undefined ? dados.ativo : true
      }
    });
  }

  static async toggleActive(id: string) {
    const alerta = await prisma.alertaGlobal.findUnique({ where: { id } });
    if (!alerta) {
      throw new Error("Alerta não encontrado.");
    }

    return prisma.alertaGlobal.update({
      where: { id },
      data: { ativo: !alerta.ativo }
    });
  }

  static async delete(id: string) {
    await prisma.alertaGlobal.delete({ where: { id } });
    return { success: true };
  }
}
