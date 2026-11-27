import { prisma } from "../database/prisma";

export class FornecedorService {
  static async listAll(lojaId: string) {
    return prisma.fornecedor.findMany({
      where: { lojaId },
      orderBy: { nomeEmpresa: "asc" }
    });
  }

  static async create(lojaId: string, dados: {
    nomeEmpresa: string;
    contacto: string;
    categoriaFornecida: string;
    localizacao: string;
    descricao?: string;
    horarioFuncionamento?: string;
  }) {
    return prisma.fornecedor.create({
      data: {
        lojaId,
        nomeEmpresa: dados.nomeEmpresa,
        contacto: dados.contacto,
        categoriaFornecida: dados.categoriaFornecida,
        localizacao: dados.localizacao,
        descricao: dados.descricao || null,
        horarioFuncionamento: dados.horarioFuncionamento || null
      }
    });
  }

  static async delete(lojaId: string, id: string) {
    // Filtro por loja: não deixa apagar fornecedores de outra loja
    const { count } = await prisma.fornecedor.deleteMany({ where: { id, lojaId } });
    if (count === 0) {
      throw Object.assign(new Error("Fornecedor não encontrado."), { status: 404 });
    }
    return { success: true };
  }
}
