import { prisma } from "../database/prisma";
import bcrypt from "bcryptjs";

export class AdminUtilizadorService {
  static async listUsers() {
    const users = await prisma.utilizador.findMany({
      include: {
        lojas: {
          select: { id: true, nomeLoja: true, estado: true }
        },
        _count: {
          select: { vendas: true }
        }
      },
      orderBy: { dataCriacao: "desc" }
    });

    return users.map(u => ({
      id: u.id,
      nome: u.nome,
      email: u.email,
      telefone: u.telefone,
      cargo: u.cargo,
      lojas: u.lojas,
      totalVendas: u._count.vendas,
      dataCriacao: u.dataCriacao.toISOString()
    }));
  }

  static async updateUser(id: string, dados: {
    nome?: string;
    email?: string;
    telefone?: string;
  }) {
    return prisma.utilizador.update({
      where: { id },
      data: {
        ...(dados.nome && { nome: dados.nome }),
        ...(dados.email && { email: dados.email }),
        ...(dados.telefone !== undefined && { telefone: dados.telefone })
      },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        cargo: true
      }
    });
  }

  static async resetPassword(userId: string, novaSenhaPersonalizada?: string, adminNome = "Administrador") {
    const user = await prisma.utilizador.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error("Utilizador não encontrado.");
    }

    // Gerar palavra-passe temporária caso não tenha sido fornecida
    const senhaTemporaria = novaSenhaPersonalizada || `Kandonga@${Math.floor(100000 + Math.random() * 900000)}`;
    const hash = await bcrypt.hash(senhaTemporaria, 10);

    await prisma.$transaction([
      prisma.utilizador.update({
        where: { id: userId },
        data: { palavraPasse: hash }
      }),
      prisma.registoAuditoria.create({
        data: {
          acao: "SENHA_REDEFINIDA",
          detalhes: `Palavra-passe do utilizador "${user.nome}" (${user.email}) foi redefinida pelo administrador.`,
          adminNome
        }
      })
    ]);

    return {
      success: true,
      usuarioId: user.id,
      nome: user.nome,
      email: user.email,
      senhaTemporaria
    };
  }
}
