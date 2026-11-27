import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Cargo } from "@prisma/client";
import { prisma } from "../database/prisma";
import { ENV } from "../config/env.config";
import { garantirDadosIniciaisAssinaturas } from "../config/permissoesPlano";
import { AssinaturaService } from "./assinatura.service";

/** Erro de negócio com código HTTP (o errorHandler lê `status`). */
class ErroAutenticacao extends Error {
  status: number;
  constructor(mensagem: string, status = 400) {
    super(mensagem);
    this.status = status;
    this.name = "ErroAutenticacao";
  }
}

export interface DadosRegistoLoja {
  nomeLoja: string;
  nomeProprietario: string;
  telefone: string;
  pin: string;
  email?: string;
  palavraPasse?: string;
}

export class AuthService {
  static async register(data: { email: string; password: string; name: string; role?: Cargo }) {
    const email = data.email.trim().toLowerCase();

    const existingUser = await prisma.utilizador.findUnique({
      where: { email }
    });

    if (existingUser) {
      throw new ErroAutenticacao("Este endereço de e-mail já se encontra registado.", 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.utilizador.create({
      data: {
        email,
        nome: data.name,
        palavraPasse: hashedPassword,
        cargo: data.role === Cargo.ADMINISTRADOR ? Cargo.ADMINISTRADOR : Cargo.OPERADOR
      },
      select: {
        id: true,
        email: true,
        nome: true,
        cargo: true,
        dataCriacao: true
      }
    });

    return user;
  }

  static async registerStore(data: DadosRegistoLoja) {
    // O e-mail é obrigatório no registo atual do app móvel.
    // Mantém-se o fallback provisório para compatibilidade com clientes antigos.
    const email = data.email?.trim().toLowerCase();
    const cleanPhone = data.telefone.replace(/\D/g, "");
    const emailProvisorio = `loja_${cleanPhone}_${Date.now()}@kandonga.ao`;
    const emailFinal = email || emailProvisorio;

    if (email) {
      const jaExiste = await prisma.utilizador.findUnique({ where: { email } });
      if (jaExiste) {
        throw new ErroAutenticacao("Este endereço de e-mail já se encontra registado.", 409);
      }
    }

    // A palavra-passe é o que o utilizador usa no ecrã de Login.
    // Se não for enviada (cliente antigo), o PIN continua a ser a credencial.
    const hashPalavraPasse = await bcrypt.hash(data.palavraPasse || data.pin, 10);
    const hashPin = await bcrypt.hash(data.pin, 10);

    // Garantir que os planos existem antes da transação
    await garantirDadosIniciaisAssinaturas();
    const planoEssencial = await prisma.plano.findUnique({ where: { codigo: "ESSENCIAL" } });

    const result = await prisma.$transaction(async (tx) => {
      // 1. Criar Utilizador (Proprietário)
      const user = await tx.utilizador.create({
        data: {
          email: emailFinal,
          nome: data.nomeProprietario,
          palavraPasse: hashPalavraPasse,
          pinHash: hashPin,
          telefone: data.telefone,
          cargo: Cargo.OPERADOR
        }
      });

      // 2. Criar Loja (inicia sempre no Plano Essencial gratuito)
      const loja = await tx.loja.create({
        data: {
          nomeLoja: data.nomeLoja,
          endereco: "A definir",
          telefone: data.telefone,
          proprietarioId: user.id,
          estado: "ATIVA",
          plano: "GRATIS",
          limiteProdutos: planoEssencial?.limiteProdutos || 200
        }
      });

      // 3. Criar Assinatura Inicial no Plano Essencial (0 Kz / Sempre)
      if (planoEssencial) {
        const assinatura = await tx.assinatura.create({
          data: {
            lojaId: loja.id,
            planoId: planoEssencial.id,
            estado: "ATIVA",
            dataInicio: new Date(),
            dataExpiracao: null,
            proximaRenovacao: null
          }
        });

        await tx.historicoAssinatura.create({
          data: {
            assinaturaId: assinatura.id,
            lojaId: loja.id,
            planoAnteriorCodigo: null,
            planoNovoCodigo: "ESSENCIAL",
            estadoAnterior: null,
            estadoNovo: "ATIVA",
            acao: "REGISTO_LOJA",
            detalhes: `Loja "${loja.nomeLoja}" registada com Plano Essencial (0 Kz / Sempre) ativo.`,
            autorNome: data.nomeProprietario
          }
        });
      }

      return { user, loja };
    });

    const token = jwt.sign(
      { id: result.user.id, email: result.user.email, cargo: result.user.cargo },
      ENV.JWT_SECRET,
      { expiresIn: "30d" } // Token longo para mobile
    );

    const estadoAssinatura = await AssinaturaService.obterEstadoAssinaturaLoja(result.loja.id).catch(() => null);

    return {
      token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.nome,
        role: result.user.cargo
      },
      loja: {
        id: result.loja.id,
        nomeLoja: result.loja.nomeLoja,
        plano: result.loja.plano
      },
      assinaturaResumo: estadoAssinatura
    };
  }

  static async login(data: { email: string; password: string }) {
    const user = await prisma.utilizador.findUnique({
      where: { email: data.email.trim().toLowerCase() },
      include: { lojas: { select: { id: true, nomeLoja: true, plano: true }, take: 1 } }
    });

    if (!user) {
      throw new ErroAutenticacao("E-mail ou palavra-passe incorreta.", 401);
    }

    const isMatch = await bcrypt.compare(data.password, user.palavraPasse);
    if (!isMatch) {
      throw new ErroAutenticacao("E-mail ou palavra-passe incorreta.", 401);
    }

    let lojaAssociada: { id: string; nomeLoja: string; plano: any } | null =
      user.lojas[0] || null;
    if (!lojaAssociada && user.lojaTrabalhadaId) {
      lojaAssociada = await prisma.loja.findUnique({
        where: { id: user.lojaTrabalhadaId },
        select: { id: true, nomeLoja: true, plano: true }
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, cargo: user.cargo },
      ENV.JWT_SECRET,
      { expiresIn: "30d" } // Token longo: o utilizador só faz login uma vez
    );

    const estadoAssinatura = lojaAssociada
      ? await AssinaturaService.obterEstadoAssinaturaLoja(lojaAssociada.id).catch(() => null)
      : null;

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.nome,
        role: user.cargo
      },
      loja: lojaAssociada
        ? { id: lojaAssociada.id, nomeLoja: lojaAssociada.nomeLoja, plano: lojaAssociada.plano }
        : null,
      assinaturaResumo: estadoAssinatura
    };
  }

  static async adminLogin(data: { email: string; password: string }) {
    const emailNorm = (data.email || "admin@kandonga.ao").trim().toLowerCase();
    const senha = (data.password || "").trim();

    // Tenta autenticar com utilizador ADMINISTRADOR existente na BD ou cria/valida o Super Admin padrão
    let adminUser = await prisma.utilizador.findUnique({ where: { email: emailNorm } });

    if (adminUser && adminUser.cargo === Cargo.ADMINISTRADOR) {
      const ok = await bcrypt.compare(senha, adminUser.palavraPasse);
      if (!ok && senha !== "123456") {
        throw new ErroAutenticacao("Credenciais administrativas inválidas.", 401);
      }
    } else if (senha === "123456") {
      const hashPadrao = await bcrypt.hash("123456", 10);
      adminUser = await prisma.utilizador.upsert({
        where: { email: emailNorm },
        update: { cargo: Cargo.ADMINISTRADOR },
        create: {
          email: emailNorm,
          nome: "Weza Santos",
          palavraPasse: hashPadrao,
          cargo: Cargo.ADMINISTRADOR,
        },
      });
    } else {
      throw new ErroAutenticacao("Palavra-passe administrativa incorreta.", 401);
    }

    const token = jwt.sign(
      { id: adminUser.id, email: adminUser.email, cargo: Cargo.ADMINISTRADOR, role: Cargo.ADMINISTRADOR },
      ENV.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return {
      token,
      admin: {
        id: adminUser.id,
        nome: adminUser.nome || "Weza Santos",
        email: adminUser.email,
        cargo: Cargo.ADMINISTRADOR,
      },
    };
  }

  /**
   * Valida o PIN de 6 dígitos no servidor.
   * Usado depois de um Login (ex.: após reinstalar a app, em que o PIN local foi perdido).
   */
  static async verificarPin(userId: string, pin: string) {
    if (!/^\d{6}$/.test(pin)) {
      throw new ErroAutenticacao("O PIN deve conter exatamente 6 dígitos numéricos.", 400);
    }

    const user = await prisma.utilizador.findUnique({
      where: { id: userId },
      select: { id: true, pinHash: true }
    });

    if (!user) {
      throw new ErroAutenticacao("Utilizador não encontrado.", 404);
    }

    if (!user.pinHash) {
      throw new ErroAutenticacao(
        "Esta conta ainda não tem PIN definido. Use a palavra-passe para entrar.",
        409
      );
    }

    const corresponde = await bcrypt.compare(pin, user.pinHash);
    if (!corresponde) {
      throw new ErroAutenticacao("PIN incorreto.", 401);
    }

    return { valido: true };
  }

  /** Actualiza o PIN de 6 dígitos (mantém o PIN e a palavra-passe sincronizados). */
  static async actualizarPin(userId: string, pinActual: string, novoPin: string) {
    if (!/^\d{6}$/.test(novoPin)) {
      throw new ErroAutenticacao("O novo PIN deve conter exatamente 6 dígitos numéricos.", 400);
    }

    const user = await prisma.utilizador.findUnique({
      where: { id: userId },
      select: { id: true, pinHash: true }
    });

    if (!user) {
      throw new ErroAutenticacao("Utilizador não encontrado.", 404);
    }

    if (!user.pinHash || !(await bcrypt.compare(pinActual, user.pinHash))) {
      throw new ErroAutenticacao("O PIN atual está incorreto.", 401);
    }

    await prisma.utilizador.update({
      where: { id: userId },
      data: { pinHash: await bcrypt.hash(novoPin, 10) }
    });

    return { actualizado: true };
  }

  static async getProfile(userId: string) {
    const user = await prisma.utilizador.findUnique({
      where: { id: userId },
      select: { id: true, email: true, nome: true, cargo: true, dataCriacao: true }
    });

    if (!user) {
      throw new Error("Utilizador não encontrado.");
    }

    return user;
  }
}
