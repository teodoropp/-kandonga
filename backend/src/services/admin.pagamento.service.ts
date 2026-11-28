/**
 * Serviço Administrativo de Gestão de Pagamentos, Planos, Métodos e Assinaturas (+Kandonga)
 */
import crypto from "crypto";
import fs from "fs";
import bcrypt from "bcryptjs";
import { prisma } from "../database/prisma";
import { ENV } from "../config/env.config";
import { garantirDadosIniciaisAssinaturas } from "../config/permissoesPlano";
import { EstadoAssinatura, EstadoPagamento, TipoMetodoPagamento } from "@prisma/client";
import { ErroNegocio } from "./assinatura.service";

export class AdminPagamentoService {
  /**
   * Gera um token HMAC temporário (válido por 30 minutos) para permitir que o painel
   * administrativo visualize um comprovativo em <img> ou <iframe> com segurança.
   */
  static gerarTokenVisualizacaoComprovativo(comprovativoId: string): string {
    const expiraEm = Date.now() + 30 * 60 * 1000; // 30 minutos
    const payload = `${comprovativoId}:${expiraEm}`;
    const assinatura = crypto
      .createHmac("sha256", ENV.JWT_SECRET)
      .update(payload)
      .digest("hex");
    return `${expiraEm}.${assinatura}`;
  }

  static validarTokenVisualizacaoComprovativo(comprovativoId: string, token?: string): boolean {
    if (!token || !token.includes(".")) return false;
    const [expiraStr, assinaturaRecebida] = token.split(".");
    const expiraEm = Number(expiraStr);
    if (isNaN(expiraEm) || Date.now() > expiraEm) return false;

    const payload = `${comprovativoId}:${expiraEm}`;
    const assinaturaEsperada = crypto
      .createHmac("sha256", ENV.JWT_SECRET)
      .update(payload)
      .digest("hex");

    return assinaturaRecebida === assinaturaEsperada;
  }

  /**
   * 6.1. Dashboard de Pagamentos — 9 indicadores reais obtidos da base de dados
   */
  static async obterDashboardPagamentos() {
    await garantirDadosIniciaisAssinaturas();

    const agora = new Date();
    const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
    const daquiA7Dias = new Date(agora.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Atualizar primeiro eventuais assinaturas já vencidas
    await prisma.assinatura.updateMany({
      where: {
        estado: "ATIVA",
        dataExpiracao: { lt: agora },
      },
      data: { estado: "EXPIRADA" },
    });

    const [
      totalPagamentosRecebidos,
      pagamentosPendentes,
      pagamentosAprovados,
      pagamentosRejeitados,
      aguardandoComprovativo,
      somaTotalArrecadado,
      somaReceitaMensal,
      assinaturasAtivasPagas,
      assinaturasEssencialAtivas,
      assinaturasExpiradas,
      assinaturasSuspensas,
      assinaturasProximasVencimento,
    ] = await Promise.all([
      prisma.pedidoPagamento.count({
        where: {
          estado: { in: ["PENDENTE_VERIFICACAO", "APROVADO", "REJEITADO"] },
        },
      }),
      prisma.pedidoPagamento.count({
        where: { estado: "PENDENTE_VERIFICACAO" },
      }),
      prisma.pedidoPagamento.count({
        where: { estado: "APROVADO" },
      }),
      prisma.pedidoPagamento.count({
        where: { estado: "REJEITADO" },
      }),
      prisma.pedidoPagamento.count({
        where: { estado: "AGUARDANDO_COMPROVATIVO" },
      }),
      prisma.pedidoPagamento.aggregate({
        where: { estado: "APROVADO" },
        _sum: { valorEsperado: true },
      }),
      prisma.pedidoPagamento.aggregate({
        where: {
          estado: "APROVADO",
          dataDecisao: { gte: inicioMes },
        },
        _sum: { valorEsperado: true },
      }),
      prisma.assinatura.count({
        where: {
          estado: "ATIVA",
          plano: { codigo: { not: "ESSENCIAL" } },
        },
      }),
      prisma.assinatura.count({
        where: {
          estado: "ATIVA",
          plano: { codigo: "ESSENCIAL" },
        },
      }),
      prisma.assinatura.count({
        where: { estado: "EXPIRADA" },
      }),
      prisma.assinatura.count({
        where: { estado: "SUSPENSA" },
      }),
      prisma.assinatura.count({
        where: {
          estado: "ATIVA",
          dataExpiracao: {
            gte: agora,
            lte: daquiA7Dias,
          },
        },
      }),
    ]);

    return {
      totalPagamentosRecebidos,
      valorTotalArrecadado: Number(somaTotalArrecadado._sum.valorEsperado || 0),
      pagamentosPendentes,
      pagamentosAprovados,
      pagamentosRejeitados,
      aguardandoComprovativo,
      assinaturasAtivas: assinaturasAtivasPagas,
      assinaturasEssencialAtivas,
      assinaturasExpiradas,
      assinaturasSuspensas,
      assinaturasProximasVencimento,
      receitaMensal: Number(somaReceitaMensal._sum.valorEsperado || 0),
    };
  }

  /**
   * 6.2. Lista de pagamentos (pendentes e históricos) com filtros por estado, método, período e pesquisa
   */
  static async listarPagamentos(filtros: {
    estado?: string;
    metodo?: string;
    pesquisa?: string;
    dataInicio?: string;
    dataFim?: string;
  }) {
    await garantirDadosIniciaisAssinaturas();

    const where: any = {};

    if (filtros.estado && filtros.estado !== "TODOS") {
      where.estado = filtros.estado as EstadoPagamento;
    }

    if (filtros.metodo && filtros.metodo !== "TODOS") {
      where.metodoEscolhido = filtros.metodo as TipoMetodoPagamento;
    }

    if (filtros.dataInicio || filtros.dataFim) {
      where.dataCriacao = {};
      if (filtros.dataInicio) {
        where.dataCriacao.gte = new Date(filtros.dataInicio);
      }
      if (filtros.dataFim) {
        const fim = new Date(filtros.dataFim);
        fim.setHours(23, 59, 59, 999);
        where.dataCriacao.lte = fim;
      }
    }

    if (filtros.pesquisa && filtros.pesquisa.trim()) {
      const termo = filtros.pesquisa.trim();
      where.OR = [
        { referencia: { contains: termo, mode: "insensitive" } },
        { loja: { nomeLoja: { contains: termo, mode: "insensitive" } } },
        { utilizador: { nome: { contains: termo, mode: "insensitive" } } },
        { utilizador: { email: { contains: termo, mode: "insensitive" } } },
        { utilizador: { telefone: { contains: termo, mode: "insensitive" } } },
      ];
    }

    const pedidos = await prisma.pedidoPagamento.findMany({
      where,
      include: {
        loja: {
          select: { id: true, nomeLoja: true, telefone: true, nif: true, plano: true, estado: true },
        },
        utilizador: {
          select: { id: true, nome: true, email: true, telefone: true },
        },
        plano: {
          select: { id: true, codigo: true, nome: true, precoMensal: true, duracaoDias: true },
        },
        assinatura: {
          select: { id: true, estado: true, dataInicio: true, dataExpiracao: true },
        },
        comprovativos: {
          orderBy: { dataEnvio: "desc" },
        },
      },
      orderBy: [
        { dataSubmissaoComprovativo: "desc" },
        { dataCriacao: "desc" },
      ],
    });

    return pedidos.map((p) => ({
      id: p.id,
      referencia: p.referencia,
      tipoPedido: p.tipoPedido,
      valorEsperado: Number(p.valorEsperado),
      metodoEscolhido: p.metodoEscolhido,
      estado: p.estado,
      motivoRejeicao: p.motivoRejeicao,
      adminResponsavelNome: p.adminResponsavelNome,
      dataCriacao: p.dataCriacao.toISOString(),
      dataSubmissaoComprovativo: p.dataSubmissaoComprovativo
        ? p.dataSubmissaoComprovativo.toISOString()
        : null,
      dataDecisao: p.dataDecisao ? p.dataDecisao.toISOString() : null,
      loja: p.loja,
      cliente: {
        id: p.utilizador.id,
        nome: p.utilizador.nome,
        email: p.utilizador.email,
        telefone: p.utilizador.telefone || p.loja.telefone,
      },
      plano: {
        id: p.plano.id,
        codigo: p.plano.codigo,
        nome: p.plano.nome,
        precoMensal: Number(p.plano.precoMensal),
        duracaoDias: p.plano.duracaoDias,
      },
      assinatura: {
        id: p.assinatura.id,
        estado: p.assinatura.estado,
        dataInicio: p.assinatura.dataInicio ? p.assinatura.dataInicio.toISOString() : null,
        dataExpiracao: p.assinatura.dataExpiracao
          ? p.assinatura.dataExpiracao.toISOString()
          : null,
      },
      comprovativos: p.comprovativos.map((c) => {
        const tokenTemp = this.gerarTokenVisualizacaoComprovativo(c.id);
        return {
          id: c.id,
          nomeTitularTransferencia: c.nomeTitularTransferencia,
          metodoPagamento: c.metodoPagamento,
          valorTransferido: Number(c.valorTransferido),
          dataTransferencia: c.dataTransferencia.toISOString(),
          referenciaBancaria: c.referenciaBancaria,
          observacoes: c.observacoes,
          nomeFicheiroOriginal: c.nomeFicheiroOriginal,
          mimeType: c.mimeType,
          tamanhoBytes: c.tamanhoBytes,
          dataEnvio: c.dataEnvio.toISOString(),
          urlVisualizacaoSegura: `/admin/comprovativos/${c.id}/ficheiro?token=${tokenTemp}`,
        };
      }),
    }));
  }

  /**
   * 6.3. Detalhes completos de um pagamento específico + histórico de alterações da assinatura
   */
  static async obterDetalhesPagamento(pedidoId: string) {
    const pedido = await prisma.pedidoPagamento.findUnique({
      where: { id: pedidoId },
      include: {
        loja: true,
        utilizador: {
          select: { id: true, nome: true, email: true, telefone: true },
        },
        plano: true,
        assinatura: true,
        comprovativos: {
          orderBy: { dataEnvio: "desc" },
        },
      },
    });

    if (!pedido) {
      throw new ErroNegocio("Pedido de pagamento não encontrado.", 404);
    }

    const historico = await prisma.historicoAssinatura.findMany({
      where: { lojaId: pedido.lojaId },
      orderBy: { dataCriacao: "desc" },
      take: 30,
    });

    return {
      id: pedido.id,
      referencia: pedido.referencia,
      tipoPedido: pedido.tipoPedido,
      valorEsperado: Number(pedido.valorEsperado),
      metodoEscolhido: pedido.metodoEscolhido,
      estado: pedido.estado,
      motivoRejeicao: pedido.motivoRejeicao,
      adminResponsavelNome: pedido.adminResponsavelNome,
      dataCriacao: pedido.dataCriacao.toISOString(),
      dataSubmissaoComprovativo: pedido.dataSubmissaoComprovativo
        ? pedido.dataSubmissaoComprovativo.toISOString()
        : null,
      dataDecisao: pedido.dataDecisao ? pedido.dataDecisao.toISOString() : null,
      loja: pedido.loja,
      cliente: {
        id: pedido.utilizador.id,
        nome: pedido.utilizador.nome,
        email: pedido.utilizador.email,
        telefone: pedido.utilizador.telefone || pedido.loja.telefone,
      },
      plano: {
        id: pedido.plano.id,
        codigo: pedido.plano.codigo,
        nome: pedido.plano.nome,
        precoMensal: Number(pedido.plano.precoMensal),
        duracaoDias: pedido.plano.duracaoDias,
      },
      assinatura: {
        id: pedido.assinatura.id,
        estado: pedido.assinatura.estado,
        dataInicio: pedido.assinatura.dataInicio
          ? pedido.assinatura.dataInicio.toISOString()
          : null,
        dataExpiracao: pedido.assinatura.dataExpiracao
          ? pedido.assinatura.dataExpiracao.toISOString()
          : null,
      },
      comprovativos: pedido.comprovativos.map((c) => {
        const tokenTemp = this.gerarTokenVisualizacaoComprovativo(c.id);
        return {
          id: c.id,
          nomeTitularTransferencia: c.nomeTitularTransferencia,
          metodoPagamento: c.metodoPagamento,
          valorTransferido: Number(c.valorTransferido),
          dataTransferencia: c.dataTransferencia.toISOString(),
          referenciaBancaria: c.referenciaBancaria,
          observacoes: c.observacoes,
          nomeFicheiroOriginal: c.nomeFicheiroOriginal,
          mimeType: c.mimeType,
          tamanhoBytes: c.tamanhoBytes,
          dataEnvio: c.dataEnvio.toISOString(),
          urlVisualizacaoSegura: `/admin/comprovativos/${c.id}/ficheiro?token=${tokenTemp}`,
        };
      }),
      historico: historico.map((h) => ({
        id: h.id,
        planoAnteriorCodigo: h.planoAnteriorCodigo,
        planoNovoCodigo: h.planoNovoCodigo,
        estadoAnterior: h.estadoAnterior,
        estadoNovo: h.estadoNovo,
        acao: h.acao,
        detalhes: h.detalhes,
        autorNome: h.autorNome,
        dataCriacao: h.dataCriacao.toISOString(),
      })),
    };
  }

  /**
   * Obtém o ficheiro privado do comprovativo para visualização pelo administrador.
   */
  static async obterFicheiroComprovativo(comprovativoId: string) {
    const comprovativo = await prisma.comprovativoPagamento.findUnique({
      where: { id: comprovativoId },
    });

    if (!comprovativo) {
      throw new ErroNegocio("Comprovativo não encontrado.", 404);
    }

    const ehArmazenamentoSemDisco =
      comprovativo.caminhoPrivado.startsWith("data:") ||
      comprovativo.caminhoPrivado.startsWith("kv:");

    if (!ehArmazenamentoSemDisco && !fs.existsSync(comprovativo.caminhoPrivado)) {
      throw new ErroNegocio("O ficheiro físico do comprovativo não foi encontrado no servidor.", 404);
    }

    return comprovativo;
  }

  /**
   * APROVAR PAGAMENTO (Transacional, Atómico e Protegido contra Aprovação Duplicada)
   */
  static async aprovarPagamento(dados: {
    pedidoId: string;
    adminId?: string;
    adminNome: string;
    confirmacaoRecebimentoReal: boolean;
  }) {
    if (!dados.confirmacaoRecebimentoReal) {
      throw new ErroNegocio(
        "É obrigatório confirmar manualmente que o valor deu entrada efetiva na conta bancária ou Multicaixa Express antes de aprovar.",
        400
      );
    }

    const pedido = await prisma.pedidoPagamento.findUnique({
      where: { id: dados.pedidoId },
      include: {
        plano: true,
        assinatura: { include: { plano: true } },
        loja: true,
        comprovativos: true,
      },
    });

    if (!pedido) {
      throw new ErroNegocio("Pedido de pagamento não encontrado.", 404);
    }

    // Proteção rigorosa contra aprovação duplicada
    if (pedido.estado === "APROVADO") {
      throw new ErroNegocio(
        `Este pagamento (${pedido.referencia}) já foi aprovado anteriormente por ${pedido.adminResponsavelNome || "Administrador"}. Operação duplicada bloqueada.`,
        409
      );
    }

    if (pedido.estado !== "PENDENTE_VERIFICACAO") {
      throw new ErroNegocio(
        `Apenas pagamentos com comprovativo submetido (PENDENTE_VERIFICACAO) podem ser aprovados. Estado atual: ${pedido.estado}.`,
        400
      );
    }

    if (pedido.comprovativos.length === 0) {
      throw new ErroNegocio(
        "Não é possível aprovar um pedido que não possui comprovativo anexado.",
        400
      );
    }

    const agora = new Date();
    const duracaoDias = pedido.plano.duracaoDias > 0 ? pedido.plano.duracaoDias : 30;

    // Lógica inteligente de datas:
    // Se a loja já tem uma assinatura ativa do mesmo plano com dataExpiracao no futuro (renovação antecipada),
    // somamos os 30 dias à dataExpiracao existente para não prejudicar o cliente!
    const assinaturaAtual = pedido.assinatura;
    const temPeriodoFuturoAtivo =
      assinaturaAtual.estado === "ATIVA" &&
      assinaturaAtual.plano.codigo === pedido.plano.codigo &&
      assinaturaAtual.dataExpiracao &&
      assinaturaAtual.dataExpiracao.getTime() > agora.getTime();

    const dataBaseRenovacao = temPeriodoFuturoAtivo
      ? new Date(assinaturaAtual.dataExpiracao!.getTime())
      : agora;

    const dataInicio = temPeriodoFuturoAtivo && assinaturaAtual.dataInicio
      ? assinaturaAtual.dataInicio
      : agora;

    const dataExpiracao = new Date(
      dataBaseRenovacao.getTime() + duracaoDias * 24 * 60 * 60 * 1000
    );

    const resultado = await prisma.$transaction(async (tx) => {
      // 1. Atualização atómica do pedido verificando que ainda está PENDENTE_VERIFICACAO
      const updateCount = await tx.pedidoPagamento.updateMany({
        where: {
          id: pedido.id,
          estado: "PENDENTE_VERIFICACAO",
        },
        data: {
          estado: "APROVADO",
          adminResponsavelId: dados.adminId || null,
          adminResponsavelNome: dados.adminNome,
          dataDecisao: agora,
          motivoRejeicao: null,
        },
      });

      if (updateCount.count === 0) {
        throw new ErroNegocio(
          "Este pagamento já foi processado por outro administrador.",
          409
        );
      }

      // 2. Ativar automaticamente a assinatura com as novas datas
      const assinaturaAtivada = await tx.assinatura.update({
        where: { id: pedido.assinaturaId },
        data: {
          planoId: pedido.planoId,
          estado: "ATIVA",
          dataInicio,
          dataExpiracao,
          proximaRenovacao: dataExpiracao,
          motivoSuspensao: null,
          ultimoAlertaVencimentoDias: null,
        },
        include: { plano: true },
      });

      // 3. Atualizar o plano e limites na Loja para libertar imediatamente as funcionalidades
      await tx.loja.update({
        where: { id: pedido.lojaId },
        data: {
          plano: pedido.plano.codigo === "ESSENCIAL" ? "GRATIS" : "PRO",
          limiteProdutos: pedido.plano.limiteProdutos,
        },
      });

      // 4. Registar no histórico de assinaturas
      await tx.historicoAssinatura.create({
        data: {
          assinaturaId: pedido.assinaturaId,
          lojaId: pedido.lojaId,
          planoAnteriorCodigo: assinaturaAtual.plano.codigo,
          planoNovoCodigo: pedido.plano.codigo,
          estadoAnterior: assinaturaAtual.estado,
          estadoNovo: "ATIVA",
          acao: "APROVACAO_PAGAMENTO",
          detalhes: `Pagamento ${pedido.referencia} (${Number(pedido.valorEsperado).toLocaleString("pt-PT")} Kz) aprovado por ${dados.adminNome}. ${pedido.plano.nome} ativo até ${dataExpiracao.toLocaleDateString("pt-PT")}.`,
          autorNome: dados.adminNome,
          pedidoPagamentoId: pedido.id,
        },
      });

      // 5. Registar na trilha de auditoria administrativa
      await tx.registoAuditoria.create({
        data: {
          acao: "PAGAMENTO_APROVADO",
          detalhes: `Aprovado pagamento ${pedido.referencia} da loja "${pedido.loja.nomeLoja}" (${Number(pedido.valorEsperado).toLocaleString("pt-PT")} Kz). Assinatura ${pedido.plano.nome} ativada até ${dataExpiracao.toLocaleDateString("pt-PT")}.`,
          adminNome: dados.adminNome,
        },
      });

      // 6. Notificar o cliente na aplicação mobile
      await tx.alertaGlobal.create({
        data: {
          lojaId: pedido.lojaId,
          titulo: `🎉 ${pedido.plano.nome} Ativado!`,
          mensagem: `O seu pagamento (${pedido.referencia}) foi confirmado. Todas as funcionalidades do ${pedido.plano.nome} estão agora ativas até ${dataExpiracao.toLocaleDateString("pt-PT")}.`,
          tipo: "INFO",
          ativo: true,
        },
      });

      return assinaturaAtivada;
    });

    return {
      message: `Pagamento ${pedido.referencia} aprovado com sucesso! O ${pedido.plano.nome} foi ativado automaticamente para a loja "${pedido.loja.nomeLoja}".`,
      assinatura: {
        id: resultado.id,
        estado: resultado.estado,
        planoNome: resultado.plano.nome,
        dataInicio: resultado.dataInicio?.toISOString() || null,
        dataExpiracao: resultado.dataExpiracao?.toISOString() || null,
      },
    };
  }

  /**
   * REJEITAR PAGAMENTO (Exige motivo obrigatório, notifica o cliente e permite reenvio)
   */
  static async rejeitarPagamento(dados: {
    pedidoId: string;
    motivoRejeicao: string;
    adminId?: string;
    adminNome: string;
  }) {
    const motivo = (dados.motivoRejeicao || "").trim();
    if (!motivo || motivo.length < 5) {
      throw new ErroNegocio(
        "É obrigatório indicar um motivo claro para a rejeição do pagamento (mínimo de 5 caracteres).",
        400
      );
    }

    const pedido = await prisma.pedidoPagamento.findUnique({
      where: { id: dados.pedidoId },
      include: {
        plano: true,
        assinatura: { include: { plano: true } },
        loja: true,
      },
    });

    if (!pedido) {
      throw new ErroNegocio("Pedido de pagamento não encontrado.", 404);
    }

    if (pedido.estado === "APROVADO") {
      throw new ErroNegocio("Não é possível rejeitar um pagamento que já foi aprovado.", 409);
    }

    if (pedido.estado === "REJEITADO") {
      throw new ErroNegocio("Este pagamento já foi rejeitado anteriormente.", 409);
    }

    const agora = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.pedidoPagamento.update({
        where: { id: pedido.id },
        data: {
          estado: "REJEITADO",
          motivoRejeicao: motivo,
          adminResponsavelId: dados.adminId || null,
          adminResponsavelNome: dados.adminNome,
          dataDecisao: agora,
        },
      });

      await tx.historicoAssinatura.create({
        data: {
          assinaturaId: pedido.assinaturaId,
          lojaId: pedido.lojaId,
          planoAnteriorCodigo: pedido.assinatura.plano.codigo,
          planoNovoCodigo: pedido.assinatura.plano.codigo,
          estadoAnterior: pedido.assinatura.estado,
          estadoNovo: pedido.assinatura.estado,
          acao: "REJEICAO_PAGAMENTO",
          detalhes: `Comprovativo do pedido ${pedido.referencia} rejeitado por ${dados.adminNome}. Motivo: ${motivo}`,
          autorNome: dados.adminNome,
          pedidoPagamentoId: pedido.id,
        },
      });

      await tx.registoAuditoria.create({
        data: {
          acao: "PAGAMENTO_REJEITADO",
          detalhes: `Rejeitado pagamento ${pedido.referencia} da loja "${pedido.loja.nomeLoja}". Motivo: ${motivo}`,
          adminNome: dados.adminNome,
        },
      });

      await tx.alertaGlobal.create({
        data: {
          lojaId: pedido.lojaId,
          titulo: `Atenção: Comprovativo Não Validado (${pedido.referencia})`,
          mensagem: `O comprovativo do pedido ${pedido.referencia} não pôde ser validado. Motivo: "${motivo}". Pode enviar um novo comprovativo em Planos & Assinaturas.`,
          tipo: "URGENTE",
          ativo: true,
        },
      });
    });

    return {
      message: `Pagamento ${pedido.referencia} rejeitado. O cliente foi notificado com o motivo e poderá submeter um novo comprovativo.`,
    };
  }

  /**
   * 5.1. Configuração dos Métodos de Pagamento no Admin
   */
  static async listarMetodosPagamentoAdmin() {
    await garantirDadosIniciaisAssinaturas();
    return prisma.metodoPagamentoConfig.findMany({
      orderBy: { tipo: "asc" },
    });
  }

  static async atualizarMetodoPagamentoAdmin(
    tipo: TipoMetodoPagamento,
    dados: {
      nomeExibicao?: string;
      telefoneExpress?: string | null;
      nomeBanco?: string | null;
      nomeTitular?: string;
      iban?: string | null;
      numeroConta?: string | null;
      instrucoes?: string | null;
      ativo?: boolean;
    },
    adminNome: string
  ) {
    await garantirDadosIniciaisAssinaturas();

    const atualizado = await prisma.metodoPagamentoConfig.update({
      where: { tipo },
      data: {
        ...(dados.nomeExibicao !== undefined && { nomeExibicao: dados.nomeExibicao }),
        ...(dados.telefoneExpress !== undefined && { telefoneExpress: dados.telefoneExpress }),
        ...(dados.nomeBanco !== undefined && { nomeBanco: dados.nomeBanco }),
        ...(dados.nomeTitular !== undefined && { nomeTitular: dados.nomeTitular }),
        ...(dados.iban !== undefined && { iban: dados.iban }),
        ...(dados.numeroConta !== undefined && { numeroConta: dados.numeroConta }),
        ...(dados.instrucoes !== undefined && { instrucoes: dados.instrucoes }),
        ...(dados.ativo !== undefined && { ativo: Boolean(dados.ativo) }),
      },
    });

    await prisma.registoAuditoria.create({
      data: {
        acao: "CONFIG_METODO_PAGAMENTO",
        detalhes: `Método de pagamento "${atualizado.nomeExibicao}" (${tipo}) atualizado. Estado: ${atualizado.ativo ? "ATIVO" : "INATIVO"} • Titular: ${atualizado.nomeTitular}.`,
        adminNome,
      },
    });

    return atualizado;
  }

  /**
   * 3. Gestão de Planos pelo Painel Administrativo
   */
  static async listarPlanosAdmin() {
    await garantirDadosIniciaisAssinaturas();
    const planos = await prisma.plano.findMany({
      include: {
        _count: {
          select: { assinaturas: true },
        },
      },
      orderBy: { ordem: "asc" },
    });

    return planos.map((p) => ({
      id: p.id,
      codigo: p.codigo,
      nome: p.nome,
      descricao: p.descricao,
      precoMensal: Number(p.precoMensal),
      moeda: p.moeda,
      duracaoDias: p.duracaoDias,
      limiteProdutos: p.limiteProdutos,
      limiteUtilizadores: p.limiteUtilizadores,
      funcionalidades: Array.isArray(p.funcionalidades) ? p.funcionalidades : [],
      destaque: p.destaque,
      ativo: p.ativo,
      ordem: p.ordem,
      totalAssinaturas: p._count.assinaturas,
    }));
  }

  static async criarOuAtualizarPlanoAdmin(
    dados: {
      id?: string;
      codigo: string;
      nome: string;
      descricao: string;
      precoMensal: number;
      duracaoDias?: number;
      limiteProdutos?: number;
      limiteUtilizadores?: number;
      funcionalidades?: any[];
      destaque?: boolean;
      ativo?: boolean;
      ordem?: number;
    },
    adminNome: string
  ) {
    const codigoNorm = dados.codigo.trim().toUpperCase();
    const preco = Number(dados.precoMensal);
    if (isNaN(preco) || preco < 0) {
      throw new ErroNegocio("O preço mensal do plano deve ser um número igual ou superior a 0.", 400);
    }

    const plano = await prisma.plano.upsert({
      where: { codigo: codigoNorm },
      update: {
        nome: dados.nome,
        descricao: dados.descricao,
        precoMensal: preco,
        ...(dados.duracaoDias !== undefined && { duracaoDias: Number(dados.duracaoDias) }),
        ...(dados.limiteProdutos !== undefined && { limiteProdutos: Number(dados.limiteProdutos) }),
        ...(dados.limiteUtilizadores !== undefined && {
          limiteUtilizadores: Number(dados.limiteUtilizadores),
        }),
        ...(dados.funcionalidades !== undefined && { funcionalidades: dados.funcionalidades }),
        ...(dados.destaque !== undefined && { destaque: Boolean(dados.destaque) }),
        ...(dados.ativo !== undefined && { ativo: Boolean(dados.ativo) }),
        ...(dados.ordem !== undefined && { ordem: Number(dados.ordem) }),
      },
      create: {
        codigo: codigoNorm,
        nome: dados.nome,
        descricao: dados.descricao,
        precoMensal: preco,
        duracaoDias: dados.duracaoDias !== undefined ? Number(dados.duracaoDias) : 30,
        limiteProdutos: dados.limiteProdutos !== undefined ? Number(dados.limiteProdutos) : 1000,
        limiteUtilizadores:
          dados.limiteUtilizadores !== undefined ? Number(dados.limiteUtilizadores) : 1,
        funcionalidades: dados.funcionalidades || [],
        destaque: Boolean(dados.destaque),
        ativo: dados.ativo !== undefined ? Boolean(dados.ativo) : true,
        ordem: dados.ordem !== undefined ? Number(dados.ordem) : 99,
      },
    });

    await prisma.registoAuditoria.create({
      data: {
        acao: "GESTAO_PLANO",
        detalhes: `Plano "${plano.nome}" (${plano.codigo}) configurado com preço de ${Number(plano.precoMensal).toLocaleString("pt-PT")} Kz.`,
        adminNome,
      },
    });

    return {
      ...plano,
      precoMensal: Number(plano.precoMensal),
    };
  }

  /**
   * 10. Gestão de Clientes e Assinaturas no Admin (Suspender, Reativar, Alterar Plano, Conceder Gratuita)
   */
  static async listarAssinaturasClientesAdmin() {
    await garantirDadosIniciaisAssinaturas();

    const lojas = await prisma.loja.findMany({
      include: {
        proprietario: {
          select: { id: true, nome: true, email: true, telefone: true },
        },
        assinaturas: {
          include: { plano: true },
          orderBy: { dataCriacao: "desc" },
          take: 1,
        },
        pedidosPagamento: {
          include: {
            plano: { select: { codigo: true, nome: true } },
            comprovativos: true,
          },
          orderBy: { dataCriacao: "desc" },
          take: 10,
        },
        _count: {
          select: { produtos: true, vendas: true },
        },
      },
      orderBy: { dataCriacao: "desc" },
    });

    return lojas.map((l) => {
      const ass = l.assinaturas[0] || null;
      return {
        lojaId: l.id,
        nomeLoja: l.nomeLoja,
        nif: l.nif,
        telefone: l.telefone,
        endereco: l.endereco,
        estadoLoja: l.estado,
        limiteProdutos: l.limiteProdutos,
        totalProdutos: l._count.produtos,
        totalVendas: l._count.vendas,
        proprietario: l.proprietario,
        assinatura: ass
          ? {
              id: ass.id,
              estado: ass.estado,
              planoId: ass.planoId,
              planoCodigo: ass.plano.codigo,
              planoNome: ass.plano.nome,
              precoMensal: Number(ass.plano.precoMensal),
              dataInicio: ass.dataInicio ? ass.dataInicio.toISOString() : null,
              dataExpiracao: ass.dataExpiracao ? ass.dataExpiracao.toISOString() : null,
              motivoSuspensao: ass.motivoSuspensao,
              criadoPorAdmin: ass.criadoPorAdmin,
            }
          : null,
        historicoPagamentos: l.pedidosPagamento.map((p) => ({
          id: p.id,
          referencia: p.referencia,
          planoNome: p.plano.nome,
          valorEsperado: Number(p.valorEsperado),
          metodoEscolhido: p.metodoEscolhido,
          estado: p.estado,
          motivoRejeicao: p.motivoRejeicao,
          dataCriacao: p.dataCriacao.toISOString(),
          dataDecisao: p.dataDecisao ? p.dataDecisao.toISOString() : null,
          comprovativos: p.comprovativos.map((c) => ({
            id: c.id,
            nomeTitularTransferencia: c.nomeTitularTransferencia,
            valorTransferido: Number(c.valorTransferido),
            nomeFicheiroOriginal: c.nomeFicheiroOriginal,
            mimeType: c.mimeType,
            urlVisualizacaoSegura: `/admin/comprovativos/${c.id}/ficheiro?token=${this.gerarTokenVisualizacaoComprovativo(c.id)}`,
          })),
        })),
      };
    });
  }

  static async gerirAssinaturaLojaAdmin(dados: {
    lojaId: string;
    acao: "SUSPENDER" | "REATIVAR" | "ALTERAR_PLANO" | "CONCEDER_GRATUITA";
    codigoPlano?: string;
    diasCortesia?: number;
    motivo?: string;
    adminNome: string;
  }) {
    await garantirDadosIniciaisAssinaturas();

    const loja = await prisma.loja.findUnique({
      where: { id: dados.lojaId },
      include: {
        assinaturas: {
          include: { plano: true },
          orderBy: { dataCriacao: "desc" },
          take: 1,
        },
      },
    });

    if (!loja) {
      throw new ErroNegocio("Loja não encontrada.", 404);
    }

    const assinaturaAtual = loja.assinaturas[0];
    if (!assinaturaAtual) {
      throw new ErroNegocio("A loja não possui registo de assinatura.", 404);
    }

    const agora = new Date();

    if (dados.acao === "SUSPENDER") {
      const motivo = dados.motivo?.trim() || "Suspensão administrativa.";
      const planoEssencial = await prisma.plano.findUnique({ where: { codigo: "ESSENCIAL" } });

      await prisma.$transaction([
        prisma.assinatura.update({
          where: { id: assinaturaAtual.id },
          data: {
            estado: "SUSPENSA",
            motivoSuspensao: motivo,
          },
        }),
        prisma.loja.update({
          where: { id: loja.id },
          data: {
            plano: "GRATIS",
            limiteProdutos: planoEssencial?.limiteProdutos || 200,
          },
        }),
        prisma.historicoAssinatura.create({
          data: {
            assinaturaId: assinaturaAtual.id,
            lojaId: loja.id,
            planoAnteriorCodigo: assinaturaAtual.plano.codigo,
            planoNovoCodigo: "ESSENCIAL",
            estadoAnterior: assinaturaAtual.estado,
            estadoNovo: "SUSPENSA",
            acao: "SUSPENSAO",
            detalhes: `Assinatura suspensa pelo administrador ${dados.adminNome}. Motivo: ${motivo}`,
            autorNome: dados.adminNome,
          },
        }),
        prisma.registoAuditoria.create({
          data: {
            acao: "ASSINATURA_SUSPENSA",
            detalhes: `Assinatura da loja "${loja.nomeLoja}" suspensa por ${dados.adminNome}. Motivo: ${motivo}`,
            adminNome: dados.adminNome,
          },
        }),
        prisma.alertaGlobal.create({
          data: {
            lojaId: loja.id,
            titulo: "Assinatura Suspensa",
            mensagem: `A sua assinatura foi temporariamente suspensa pela administração. Motivo: ${motivo}`,
            tipo: "URGENTE",
            ativo: true,
          },
        }),
      ]);

      return { message: `Assinatura da loja "${loja.nomeLoja}" suspensa com sucesso.` };
    }

    if (dados.acao === "REATIVAR") {
      // Ao reativar, verifica se a data de expiração ainda é válida ou concede 30 dias se era plano pago
      const expiracaoValida =
        assinaturaAtual.dataExpiracao && assinaturaAtual.dataExpiracao.getTime() > agora.getTime()
          ? assinaturaAtual.dataExpiracao
          : assinaturaAtual.plano.codigo !== "ESSENCIAL"
            ? new Date(agora.getTime() + 30 * 24 * 60 * 60 * 1000)
            : null;

      await prisma.$transaction([
        prisma.assinatura.update({
          where: { id: assinaturaAtual.id },
          data: {
            estado: "ATIVA",
            motivoSuspensao: null,
            dataExpiracao: expiracaoValida,
            proximaRenovacao: expiracaoValida,
          },
        }),
        prisma.loja.update({
          where: { id: loja.id },
          data: {
            plano: assinaturaAtual.plano.codigo === "ESSENCIAL" ? "GRATIS" : "PRO",
            limiteProdutos: assinaturaAtual.plano.limiteProdutos,
          },
        }),
        prisma.historicoAssinatura.create({
          data: {
            assinaturaId: assinaturaAtual.id,
            lojaId: loja.id,
            planoAnteriorCodigo: assinaturaAtual.plano.codigo,
            planoNovoCodigo: assinaturaAtual.plano.codigo,
            estadoAnterior: assinaturaAtual.estado,
            estadoNovo: "ATIVA",
            acao: "REATIVACAO",
            detalhes: `Assinatura do ${assinaturaAtual.plano.nome} reativada por ${dados.adminNome}.`,
            autorNome: dados.adminNome,
          },
        }),
        prisma.registoAuditoria.create({
          data: {
            acao: "ASSINATURA_REATIVADA",
            detalhes: `Assinatura da loja "${loja.nomeLoja}" (${assinaturaAtual.plano.nome}) reativada por ${dados.adminNome}.`,
            adminNome: dados.adminNome,
          },
        }),
      ]);

      return { message: `Assinatura da loja "${loja.nomeLoja}" reativada com sucesso.` };
    }

    // ALTERAR_PLANO ou CONCEDER_GRATUITA
    const codigoAlvo = (dados.codigoPlano || "PROFISSIONAL").toUpperCase();
    const planoAlvo = await prisma.plano.findUnique({ where: { codigo: codigoAlvo } });
    if (!planoAlvo) {
      throw new ErroNegocio(`Plano "${codigoAlvo}" não encontrado.`, 404);
    }

    const dias =
      planoAlvo.codigo === "ESSENCIAL"
        ? 0
        : Number(dados.diasCortesia) > 0
          ? Number(dados.diasCortesia)
          : planoAlvo.duracaoDias || 30;

    const novaExpiracao =
      dias > 0 ? new Date(agora.getTime() + dias * 24 * 60 * 60 * 1000) : null;

    const acaoHistorico =
      dados.acao === "CONCEDER_GRATUITA" ? "CONCESSAO_GRATUITA_ADMIN" : "ATRIBUICAO_ADMIN";

    await prisma.$transaction([
      prisma.assinatura.update({
        where: { id: assinaturaAtual.id },
        data: {
          planoId: planoAlvo.id,
          estado: "ATIVA",
          dataInicio: agora,
          dataExpiracao: novaExpiracao,
          proximaRenovacao: novaExpiracao,
          motivoSuspensao: null,
          criadoPorAdmin: dados.adminNome,
          ultimoAlertaVencimentoDias: null,
        },
      }),
      prisma.loja.update({
        where: { id: loja.id },
        data: {
          plano: planoAlvo.codigo === "ESSENCIAL" ? "GRATIS" : "PRO",
          limiteProdutos: planoAlvo.limiteProdutos,
        },
      }),
      prisma.historicoAssinatura.create({
        data: {
          assinaturaId: assinaturaAtual.id,
          lojaId: loja.id,
          planoAnteriorCodigo: assinaturaAtual.plano.codigo,
          planoNovoCodigo: planoAlvo.codigo,
          estadoAnterior: assinaturaAtual.estado,
          estadoNovo: "ATIVA",
          acao: acaoHistorico,
          detalhes:
            dados.acao === "CONCEDER_GRATUITA"
              ? `Assinatura administrativa gratuita do ${planoAlvo.nome} concedida por ${dados.adminNome} por ${dias} dias. Motivo: ${dados.motivo || "Cortesia administrativa"}.`
              : `Plano alterado manualmente para ${planoAlvo.nome} por ${dados.adminNome}. Motivo: ${dados.motivo || "Ajuste administrativo"}.`,
          autorNome: dados.adminNome,
        },
      }),
      prisma.registoAuditoria.create({
        data: {
          acao: dados.acao === "CONCEDER_GRATUITA" ? "ASSINATURA_CORTESIA" : "ALTERACAO_PLANO_ADMIN",
          detalhes: `Loja "${loja.nomeLoja}" atualizada para ${planoAlvo.nome} por ${dados.adminNome}${novaExpiracao ? ` (válido até ${novaExpiracao.toLocaleDateString("pt-PT")})` : ""}.`,
          adminNome: dados.adminNome,
        },
      }),
      prisma.alertaGlobal.create({
        data: {
          lojaId: loja.id,
          titulo: `Plano Atualizado: ${planoAlvo.nome}`,
          mensagem:
            dados.acao === "CONCEDER_GRATUITA"
              ? `A administração +Kandonga concedeu-lhe acesso gratuito ao ${planoAlvo.nome} por ${dias} dias!`
              : `O plano da sua loja foi atualizado para ${planoAlvo.nome}.`,
          tipo: "INFO",
          ativo: true,
        },
      }),
    ]);

    return {
      message: `Plano da loja "${loja.nomeLoja}" atualizado para ${planoAlvo.nome} com sucesso!`,
    };
  }
}
