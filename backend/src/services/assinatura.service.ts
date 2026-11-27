/**
 * Serviço de Planos, Assinaturas e Pagamentos para Lojistas (+Kandonga)
 */
import crypto from "crypto";
import { prisma } from "../database/prisma";
import {
  CodigoFuncionalidade,
  extrairCodigosFuncionalidades,
  FUNCIONALIDADES_ESSENCIAL,
  garantirDadosIniciaisAssinaturas,
} from "../config/permissoesPlano";
import { TipoMetodoPagamento } from "@prisma/client";

class ErroNegocio extends Error {
  status: number;
  constructor(mensagem: string, status = 400) {
    super(mensagem);
    this.status = status;
    this.name = "ErroNegocio";
  }
}

export class AssinaturaService {
  /**
   * Gera um código/referência única legível para o pedido de pagamento.
   * Formato: KDG-AAAAMMDD-XXXX (ex: KDG-20261126-7F3A)
   */
  static gerarReferenciaUnica(lojaId: string): string {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    const sufixoLoja = lojaId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase();
    const sufixoRandom = crypto.randomBytes(2).toString("hex").toUpperCase();
    return `KDG-${ano}${mes}${dia}-${sufixoLoja}${sufixoRandom}`;
  }

  /**
   * Lista todos os planos ativos e os métodos de pagamento ativos configurados no sistema.
   */
  static async listarPlanosEMetodos() {
    await garantirDadosIniciaisAssinaturas();

    const [planos, metodosPagamento] = await Promise.all([
      prisma.plano.findMany({
        where: { ativo: true },
        orderBy: { ordem: "asc" },
      }),
      prisma.metodoPagamentoConfig.findMany({
        where: { ativo: true },
        orderBy: { tipo: "asc" },
      }),
    ]);

    return {
      planos: planos.map((p) => ({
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
      })),
      metodosPagamento: metodosPagamento.map((m) => ({
        id: m.id,
        tipo: m.tipo,
        nomeExibicao: m.nomeExibicao,
        telefoneExpress: m.telefoneExpress,
        nomeBanco: m.nomeBanco,
        nomeTitular: m.nomeTitular,
        iban: m.iban,
        numeroConta: m.numeroConta,
        instrucoes: m.instrucoes,
        ativo: m.ativo,
      })),
    };
  }

  /**
   * Verifica expiração e avisos de vencimento (7, 3 e 0 dias) de uma assinatura,
   * devolvendo o estado atualizado da assinatura, funcionalidades autorizadas,
   * pedido pendente e históricos da loja.
   */
  static async obterEstadoAssinaturaLoja(lojaId: string) {
    await garantirDadosIniciaisAssinaturas();

    const [planoEssencial, planoProfissional] = await Promise.all([
      prisma.plano.findUnique({ where: { codigo: "ESSENCIAL" } }),
      prisma.plano.findUnique({ where: { codigo: "PROFISSIONAL" } }),
    ]);

    if (!planoEssencial) {
      throw new ErroNegocio("Configuração de planos não encontrada.", 500);
    }

    // Procurar a assinatura mais recente da loja
    let assinatura = await prisma.assinatura.findFirst({
      where: { lojaId },
      include: { plano: true },
      orderBy: { dataCriacao: "desc" },
    });

    if (!assinatura) {
      assinatura = await prisma.assinatura.create({
        data: {
          lojaId,
          planoId: planoEssencial.id,
          estado: "ATIVA",
          dataInicio: new Date(),
        },
        include: { plano: true },
      });
    }

    const agora = new Date();
    let diasRestantes: number | null = null;
    let alertaVencimento: string | null = null;

    // Verificar expiração automática ou proximidade de vencimento
    if (assinatura.dataExpiracao) {
      const diffMs = assinatura.dataExpiracao.getTime() - agora.getTime();
      diasRestantes = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      if (diffMs <= 0 && assinatura.estado === "ATIVA") {
        // Assinatura expirou! Retira acesso às funcionalidades exclusivas do Profissional
        const planoAnterior = assinatura.plano.codigo;
        const [assinaturaExpirada] = await prisma.$transaction([
          prisma.assinatura.update({
            where: { id: assinatura.id },
            data: { estado: "EXPIRADA" },
            include: { plano: true },
          }),
          prisma.loja.update({
            where: { id: lojaId },
            data: {
              plano: "GRATIS",
              limiteProdutos: planoEssencial.limiteProdutos,
            },
          }),
          prisma.historicoAssinatura.create({
            data: {
              assinaturaId: assinatura.id,
              lojaId,
              planoAnteriorCodigo: planoAnterior,
              planoNovoCodigo: "ESSENCIAL",
              estadoAnterior: "ATIVA",
              estadoNovo: "EXPIRADA",
              acao: "EXPIRACAO",
              detalhes: `O período da assinatura do ${assinatura.plano.nome} expirou em ${assinatura.dataExpiracao.toLocaleDateString("pt-PT")}. A loja passou automaticamente a operar com as funcionalidades do Plano Essencial.`,
              autorNome: "Sistema Automático +Kandonga",
            },
          }),
          prisma.alertaGlobal.create({
            data: {
              lojaId,
              titulo: "Assinatura Expirada",
              mensagem: `A sua assinatura do ${assinatura.plano.nome} expirou. As funcionalidades básicas do Plano Essencial continuam disponíveis. Renove a sua assinatura para reativar os recursos profissionais.`,
              tipo: "AVISO",
              ativo: true,
            },
          }),
        ]);

        assinatura = assinaturaExpirada;
        diasRestantes = 0;
      } else if (assinatura.estado === "ATIVA" && diasRestantes !== null && diasRestantes <= 7) {
        // Notificações aos 7 dias, 3 dias e no próprio dia do vencimento (0/1 dia)
        let marcoAlerta: number | null = null;
        if (diasRestantes <= 1) marcoAlerta = 0;
        else if (diasRestantes <= 3) marcoAlerta = 3;
        else if (diasRestantes <= 7) marcoAlerta = 7;

        if (
          marcoAlerta !== null &&
          (assinatura.ultimoAlertaVencimentoDias === null ||
            assinatura.ultimoAlertaVencimentoDias > marcoAlerta)
        ) {
          const msgAlerta =
            marcoAlerta === 0
              ? `A sua assinatura do ${assinatura.plano.nome} vence hoje (${assinatura.dataExpiracao.toLocaleDateString("pt-PT")}). Inicie a renovação para manter todas as funcionalidades profissionais ativas.`
              : `A sua assinatura do ${assinatura.plano.nome} vence em ${diasRestantes} dia(s) (${assinatura.dataExpiracao.toLocaleDateString("pt-PT")}). Pode renovar antecipadamente sem perder dias do seu ciclo atual.`;

          await prisma.$transaction([
            prisma.assinatura.update({
              where: { id: assinatura.id },
              data: { ultimoAlertaVencimentoDias: marcoAlerta },
            }),
            prisma.alertaGlobal.create({
              data: {
                lojaId,
                titulo:
                  marcoAlerta === 0
                    ? "Assinatura vence hoje!"
                    : `Renovação de Assinatura (${diasRestantes} dias)`,
                mensagem: msgAlerta,
                tipo: marcoAlerta === 0 ? "URGENTE" : "AVISO",
                ativo: true,
              },
            }),
          ]);
        }

        alertaVencimento =
          diasRestantes <= 1
            ? "A sua assinatura vence hoje. Renove agora para evitar interrupção das funcionalidades profissionais."
            : `A sua assinatura vence em ${diasRestantes} dia(s). Renove a qualquer momento para adicionar +30 dias sem perder o período restante.`;
      }
    }

    // Determinar o plano efetivamente ativo (se a assinatura não estiver ATIVA, o cliente opera no ESSENCIAL)
    const temAcessoPagoAtivo =
      assinatura.estado === "ATIVA" &&
      assinatura.plano.codigo !== "ESSENCIAL" &&
      (!assinatura.dataExpiracao || assinatura.dataExpiracao.getTime() > agora.getTime());

    const planoEfetivo = temAcessoPagoAtivo ? assinatura.plano : planoEssencial;
    const funcionalidadesAtivas: CodigoFuncionalidade[] = temAcessoPagoAtivo
      ? extrairCodigosFuncionalidades(assinatura.plano.funcionalidades, assinatura.plano.codigo)
      : FUNCIONALIDADES_ESSENCIAL.filter((f) => f.incluida).map((f) => f.codigo);

    // Buscar pedidos de pagamento e histórico
    const [pedidosPagamento, historicoAssinatura, metodosPagamento, planosDisponiveis] =
      await Promise.all([
        prisma.pedidoPagamento.findMany({
          where: { lojaId },
          include: {
            plano: { select: { id: true, codigo: true, nome: true, precoMensal: true } },
            comprovativos: {
              orderBy: { dataEnvio: "desc" },
              select: {
                id: true,
                nomeTitularTransferencia: true,
                metodoPagamento: true,
                valorTransferido: true,
                dataTransferencia: true,
                referenciaBancaria: true,
                observacoes: true,
                nomeFicheiroOriginal: true,
                mimeType: true,
                tamanhoBytes: true,
                dataEnvio: true,
              },
            },
          },
          orderBy: { dataCriacao: "desc" },
          take: 25,
        }),
        prisma.historicoAssinatura.findMany({
          where: { lojaId },
          orderBy: { dataCriacao: "desc" },
          take: 30,
        }),
        prisma.metodoPagamentoConfig.findMany({
          where: { ativo: true },
          orderBy: { tipo: "asc" },
        }),
        prisma.plano.findMany({
          where: { ativo: true },
          orderBy: { ordem: "asc" },
        }),
      ]);

    const pedidoAtivo =
      pedidosPagamento.find(
        (p) =>
          p.estado === "AGUARDANDO_COMPROVATIVO" ||
          p.estado === "PENDENTE_VERIFICACAO" ||
          p.estado === "REJEITADO"
      ) || null;

    return {
      planoAtual: {
        id: planoEfetivo.id,
        codigo: planoEfetivo.codigo,
        nome: planoEfetivo.nome,
        precoMensal: Number(planoEfetivo.precoMensal),
        moeda: planoEfetivo.moeda,
        limiteProdutos: planoEfetivo.limiteProdutos,
        limiteUtilizadores: planoEfetivo.limiteUtilizadores,
      },
      assinatura: {
        id: assinatura.id,
        estado: assinatura.estado,
        planoContratadoCodigo: assinatura.plano.codigo,
        planoContratadoNome: assinatura.plano.nome,
        dataInicio: assinatura.dataInicio ? assinatura.dataInicio.toISOString() : null,
        dataExpiracao: assinatura.dataExpiracao ? assinatura.dataExpiracao.toISOString() : null,
        proximaRenovacao: assinatura.proximaRenovacao
          ? assinatura.proximaRenovacao.toISOString()
          : assinatura.dataExpiracao
            ? assinatura.dataExpiracao.toISOString()
            : null,
        diasRestantes,
        alertaVencimento,
        motivoSuspensao: assinatura.motivoSuspensao,
      },
      funcionalidadesAtivas,
      pedidoAtivo: pedidoAtivo
        ? {
            id: pedidoAtivo.id,
            referencia: pedidoAtivo.referencia,
            tipoPedido: pedidoAtivo.tipoPedido,
            valorEsperado: Number(pedidoAtivo.valorEsperado),
            metodoEscolhido: pedidoAtivo.metodoEscolhido,
            estado: pedidoAtivo.estado,
            motivoRejeicao: pedidoAtivo.motivoRejeicao,
            dataCriacao: pedidoAtivo.dataCriacao.toISOString(),
            dataSubmissaoComprovativo: pedidoAtivo.dataSubmissaoComprovativo
              ? pedidoAtivo.dataSubmissaoComprovativo.toISOString()
              : null,
            dataDecisao: pedidoAtivo.dataDecisao ? pedidoAtivo.dataDecisao.toISOString() : null,
            plano: {
              id: pedidoAtivo.plano.id,
              codigo: pedidoAtivo.plano.codigo,
              nome: pedidoAtivo.plano.nome,
              precoMensal: Number(pedidoAtivo.plano.precoMensal),
            },
            ultimoComprovativo: pedidoAtivo.comprovativos[0]
              ? {
                  ...pedidoAtivo.comprovativos[0],
                  valorTransferido: Number(pedidoAtivo.comprovativos[0].valorTransferido),
                  dataTransferencia:
                    pedidoAtivo.comprovativos[0].dataTransferencia.toISOString(),
                  dataEnvio: pedidoAtivo.comprovativos[0].dataEnvio.toISOString(),
                }
              : null,
          }
        : null,
      historicoPagamentos: pedidosPagamento.map((p) => ({
        id: p.id,
        referencia: p.referencia,
        tipoPedido: p.tipoPedido,
        planoNome: p.plano.nome,
        planoCodigo: p.plano.codigo,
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
        comprovativosCount: p.comprovativos.length,
      })),
      historicoAlteracoes: historicoAssinatura.map((h) => ({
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
      planosDisponiveis: planosDisponiveis.map((p) => ({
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
      })),
      metodosPagamento: metodosPagamento.map((m) => ({
        id: m.id,
        tipo: m.tipo,
        nomeExibicao: m.nomeExibicao,
        telefoneExpress: m.telefoneExpress,
        nomeBanco: m.nomeBanco,
        nomeTitular: m.nomeTitular,
        iban: m.iban,
        numeroConta: m.numeroConta,
        instrucoes: m.instrucoes,
        ativo: m.ativo,
      })),
    };
  }

  /**
   * Cria ou atualiza uma solicitação de assinatura / renovação para um plano pago.
   * O valor a pagar é SEMPRE obtido da base de dados (tabela Plano), nunca do cliente.
   */
  static async solicitarAssinatura(dados: {
    lojaId: string;
    utilizadorId: string;
    codigoPlano?: string;
    metodoEscolhido?: TipoMetodoPagamento;
    tipoPedido?: "UPGRADE" | "RENOVACAO";
  }) {
    await garantirDadosIniciaisAssinaturas();

    const codigoAlvo = (dados.codigoPlano || "PROFISSIONAL").toUpperCase();
    const planoAlvo = await prisma.plano.findUnique({ where: { codigo: codigoAlvo } });

    if (!planoAlvo || !planoAlvo.ativo) {
      throw new ErroNegocio("O plano selecionado não existe ou não se encontra disponível.", 404);
    }

    if (Number(planoAlvo.precoMensal) <= 0) {
      throw new ErroNegocio("O Plano Essencial é gratuito e já está incluído na sua conta.", 400);
    }

    const metodo: TipoMetodoPagamento =
      dados.metodoEscolhido === "TRANSFERENCIA_BANCARIA"
        ? "TRANSFERENCIA_BANCARIA"
        : "MULTICAIXA_EXPRESS";

    // Verificar se já existe um pedido em aberto para esta loja
    const pedidoEmAberto = await prisma.pedidoPagamento.findFirst({
      where: {
        lojaId: dados.lojaId,
        estado: { in: ["AGUARDANDO_COMPROVATIVO", "PENDENTE_VERIFICACAO"] },
      },
      include: { plano: true },
      orderBy: { dataCriacao: "desc" },
    });

    if (pedidoEmAberto) {
      if (pedidoEmAberto.estado === "PENDENTE_VERIFICACAO") {
        throw new ErroNegocio(
          `Já possui um pedido (${pedidoEmAberto.referencia}) com comprovativo enviado a aguardar validação administrativa.`,
          409
        );
      }

      // Se estava apenas AGUARDANDO_COMPROVATIVO, atualiza o método escolhido e devolve o mesmo pedido
      const atualizado = await prisma.pedidoPagamento.update({
        where: { id: pedidoEmAberto.id },
        data: {
          metodoEscolhido: metodo,
          planoId: planoAlvo.id,
          valorEsperado: planoAlvo.precoMensal,
        },
        include: { plano: true },
      });

      return {
        pedido: {
          id: atualizado.id,
          referencia: atualizado.referencia,
          tipoPedido: atualizado.tipoPedido,
          valorEsperado: Number(atualizado.valorEsperado),
          metodoEscolhido: atualizado.metodoEscolhido,
          estado: atualizado.estado,
          planoNome: atualizado.plano.nome,
          planoCodigo: atualizado.plano.codigo,
          dataCriacao: atualizado.dataCriacao.toISOString(),
        },
        reutilizado: true,
      };
    }

    // Buscar assinatura atual da loja
    let assinatura = await prisma.assinatura.findFirst({
      where: { lojaId: dados.lojaId },
      include: { plano: true },
      orderBy: { dataCriacao: "desc" },
    });

    if (!assinatura) {
      assinatura = await prisma.assinatura.create({
        data: {
          lojaId: dados.lojaId,
          planoId: planoAlvo.id,
          estado: "PENDENTE",
        },
        include: { plano: true },
      });
    }

    const ehRenovacao =
      dados.tipoPedido === "RENOVACAO" ||
      assinatura.plano.codigo === planoAlvo.codigo ||
      assinatura.estado === "EXPIRADA";

    // Gerar referência única garantida
    let referencia = this.gerarReferenciaUnica(dados.lojaId);
    const refExistente = await prisma.pedidoPagamento.findUnique({ where: { referencia } });
    if (refExistente) {
      referencia = `${referencia}-${crypto.randomBytes(1).toString("hex").toUpperCase()}`;
    }

    const util = await prisma.utilizador.findUnique({
      where: { id: dados.utilizadorId },
      select: { nome: true, email: true },
    });

    const novoPedido = await prisma.$transaction(async (tx) => {
      // Se a assinatura atual era do plano Essencial e não tinha pagamento ativo, registamos a solicitação
      const pedido = await tx.pedidoPagamento.create({
        data: {
          referencia,
          lojaId: dados.lojaId,
          utilizadorId: dados.utilizadorId,
          assinaturaId: assinatura!.id,
          planoId: planoAlvo.id,
          tipoPedido: ehRenovacao ? "RENOVACAO" : "UPGRADE",
          valorEsperado: planoAlvo.precoMensal,
          metodoEscolhido: metodo,
          estado: "AGUARDANDO_COMPROVATIVO",
        },
        include: { plano: true },
      });

      await tx.historicoAssinatura.create({
        data: {
          assinaturaId: assinatura!.id,
          lojaId: dados.lojaId,
          planoAnteriorCodigo: assinatura!.plano.codigo,
          planoNovoCodigo: planoAlvo.codigo,
          estadoAnterior: assinatura!.estado,
          estadoNovo: assinatura!.estado,
          acao: "SOLICITACAO",
          detalhes: `Solicitação de ${ehRenovacao ? "renovação" : "upgrade"} para ${planoAlvo.nome} (${Number(planoAlvo.precoMensal).toLocaleString("pt-PT")} Kz). Referência gerada: ${referencia}.`,
          autorNome: util?.nome || util?.email || "Cliente",
          pedidoPagamentoId: pedido.id,
        },
      });

      return pedido;
    });

    return {
      pedido: {
        id: novoPedido.id,
        referencia: novoPedido.referencia,
        tipoPedido: novoPedido.tipoPedido,
        valorEsperado: Number(novoPedido.valorEsperado),
        metodoEscolhido: novoPedido.metodoEscolhido,
        estado: novoPedido.estado,
        planoNome: novoPedido.plano.nome,
        planoCodigo: novoPedido.plano.codigo,
        dataCriacao: novoPedido.dataCriacao.toISOString(),
      },
      reutilizado: false,
    };
  }

  /**
   * Permite atualizar o método de pagamento escolhido num pedido ainda em AGUARDANDO_COMPROVATIVO ou REJEITADO.
   */
  static async alterarMetodoPedido(
    lojaId: string,
    pedidoId: string,
    metodoEscolhido: TipoMetodoPagamento
  ) {
    const pedido = await prisma.pedidoPagamento.findUnique({
      where: { id: pedidoId },
    });

    if (!pedido || pedido.lojaId !== lojaId) {
      throw new ErroNegocio("Pedido de pagamento não encontrado ou não pertence à sua conta.", 404);
    }

    if (
      pedido.estado !== "AGUARDANDO_COMPROVATIVO" &&
      pedido.estado !== "REJEITADO"
    ) {
      throw new ErroNegocio("Não é possível alterar o método de um pagamento já em verificação ou aprovado.", 400);
    }

    const atualizado = await prisma.pedidoPagamento.update({
      where: { id: pedidoId },
      data: { metodoEscolhido },
    });

    return atualizado;
  }

  /**
   * Submete o comprovativo de pagamento (imagem ou PDF) associado a um pedido da própria loja.
   */
  static async enviarComprovativo(dados: {
    lojaId: string;
    utilizadorId: string;
    pedidoId: string;
    nomeTitularTransferencia: string;
    metodoPagamento: TipoMetodoPagamento;
    valorTransferido: number;
    dataTransferencia: string;
    referenciaBancaria?: string;
    observacoes?: string;
    ficheiro: {
      nomeOriginal: string;
      nomeServidor: string;
      caminhoPrivado: string;
      mimeType: string;
      tamanhoBytes: number;
      hashFicheiro: string;
    };
  }) {
    const pedido = await prisma.pedidoPagamento.findUnique({
      where: { id: dados.pedidoId },
      include: { plano: true, assinatura: true, loja: true },
    });

    if (!pedido) {
      throw new ErroNegocio("O pedido de pagamento indicado não existe.", 404);
    }

    // Segurança: verificar propriedade estrita
    if (pedido.lojaId !== dados.lojaId) {
      throw new ErroNegocio(
        "Acesso negado: não é permitido enviar comprovativos para pedidos pertencentes a outra conta.",
        403
      );
    }

    // Segurança: bloquear submissão duplicada
    if (pedido.estado === "PENDENTE_VERIFICACAO") {
      throw new ErroNegocio(
        "Já foi enviado um comprovativo para este pedido e o mesmo encontra-se pendente de verificação administrativa.",
        409
      );
    }

    if (pedido.estado === "APROVADO") {
      throw new ErroNegocio("Este pagamento já foi verificado e aprovado.", 409);
    }

    if (pedido.estado === "CANCELADO") {
      throw new ErroNegocio("Este pedido de pagamento foi cancelado. Crie uma nova solicitação.", 400);
    }

    // Segurança: verificar se este exato ficheiro (hash SHA-256) já foi usado num pedido APROVADO ou PENDENTE de outra transação
    const comprovativoDuplicado = await prisma.comprovativoPagamento.findFirst({
      where: {
        hashFicheiro: dados.ficheiro.hashFicheiro,
        pedidoPagamento: {
          estado: { in: ["APROVADO", "PENDENTE_VERIFICACAO"] },
          id: { not: pedido.id },
        },
      },
    });

    if (comprovativoDuplicado) {
      throw new ErroNegocio(
        "Este comprovativo já foi submetido noutro pedido de pagamento. Por favor, anexe o comprovativo correspondente a esta transferência.",
        409
      );
    }

    const nomeTitular = (dados.nomeTitularTransferencia || "").trim();
    if (!nomeTitular || nomeTitular.length < 3) {
      throw new ErroNegocio("Indique o nome completo do titular da conta que realizou a transferência.", 400);
    }

    const valorNum = Number(dados.valorTransferido);
    const valorEsperadoNum = Number(pedido.valorEsperado);
    if (isNaN(valorNum) || valorNum <= 0) {
      throw new ErroNegocio("Indique um valor transferido válido.", 400);
    }

    if (valorNum < valorEsperadoNum) {
      throw new ErroNegocio(
        `O valor declarado (${valorNum.toLocaleString("pt-PT")} Kz) é inferior ao valor do ${pedido.plano.nome} (${valorEsperadoNum.toLocaleString("pt-PT")} Kz).`,
        400
      );
    }

    const dataTransf = dados.dataTransferencia ? new Date(dados.dataTransferencia) : new Date();
    const dataValida = isNaN(dataTransf.getTime()) ? new Date() : dataTransf;

    const resultado = await prisma.$transaction(async (tx) => {
      const comprovativo = await tx.comprovativoPagamento.create({
        data: {
          pedidoPagamentoId: pedido.id,
          nomeTitularTransferencia: nomeTitular,
          metodoPagamento: dados.metodoPagamento,
          valorTransferido: valorNum,
          dataTransferencia: dataValida,
          referenciaBancaria: dados.referenciaBancaria?.trim() || null,
          observacoes: dados.observacoes?.trim() || null,
          nomeFicheiroOriginal: dados.ficheiro.nomeOriginal,
          nomeFicheiroServidor: dados.ficheiro.nomeServidor,
          caminhoPrivado: dados.ficheiro.caminhoPrivado,
          mimeType: dados.ficheiro.mimeType,
          tamanhoBytes: dados.ficheiro.tamanhoBytes,
          hashFicheiro: dados.ficheiro.hashFicheiro,
        },
      });

      const pedidoAtualizado = await tx.pedidoPagamento.update({
        where: { id: pedido.id },
        data: {
          estado: "PENDENTE_VERIFICACAO",
          metodoEscolhido: dados.metodoPagamento,
          dataSubmissaoComprovativo: new Date(),
          motivoRejeicao: null,
        },
      });

      // Se a assinatura ainda estava no Essencial sem outro plano pago ativo, marcamos estado visual no histórico
      await tx.historicoAssinatura.create({
        data: {
          assinaturaId: pedido.assinaturaId,
          lojaId: dados.lojaId,
          planoAnteriorCodigo: pedido.plano.codigo,
          planoNovoCodigo: pedido.plano.codigo,
          estadoAnterior: pedido.assinatura.estado,
          estadoNovo: pedido.assinatura.estado,
          acao: "COMPROVATIVO_ENVIADO",
          detalhes: `Comprovativo submetido para o pedido ${pedido.referencia} (${valorNum.toLocaleString("pt-PT")} Kz via ${dados.metodoPagamento === "MULTICAIXA_EXPRESS" ? "Multicaixa Express" : "Transferência Bancária"}). A aguardar confirmação administrativa.`,
          autorNome: nomeTitular,
          pedidoPagamentoId: pedido.id,
        },
      });

      return { comprovativo, pedidoAtualizado };
    });

    return {
      message:
        "Comprovativo enviado com sucesso! O seu pagamento encontra-se Pendente de Verificação. Assim que a nossa equipa confirmar a receção do valor, o Plano Profissional será ativado automaticamente.",
      pedido: {
        id: resultado.pedidoAtualizado.id,
        referencia: resultado.pedidoAtualizado.referencia,
        estado: resultado.pedidoAtualizado.estado,
        dataSubmissaoComprovativo:
          resultado.pedidoAtualizado.dataSubmissaoComprovativo?.toISOString() || null,
      },
      comprovativoId: resultado.comprovativo.id,
    };
  }

  /**
   * Cancela um pedido pendente ou solicita o cancelamento da assinatura atual.
   */
  static async solicitarCancelamento(
    lojaId: string,
    utilizadorId: string,
    motivo?: string
  ) {
    const assinatura = await prisma.assinatura.findFirst({
      where: { lojaId },
      include: { plano: true },
      orderBy: { dataCriacao: "desc" },
    });

    if (!assinatura) {
      throw new ErroNegocio("Nenhuma assinatura encontrada para esta loja.", 404);
    }

    const planoEssencial = await prisma.plano.findUnique({ where: { codigo: "ESSENCIAL" } });
    const util = await prisma.utilizador.findUnique({
      where: { id: utilizadorId },
      select: { nome: true, email: true },
    });

    // Cancelar quaisquer pedidos em aberto (AGUARDANDO_COMPROVATIVO ou REJEITADO)
    await prisma.pedidoPagamento.updateMany({
      where: {
        lojaId,
        estado: { in: ["AGUARDANDO_COMPROVATIVO", "REJEITADO"] },
      },
      data: { estado: "CANCELADO" },
    });

    if (assinatura.plano.codigo === "ESSENCIAL" && assinatura.estado === "ATIVA") {
      return {
        message: "Os pedidos de upgrade em aberto foram cancelados. A sua conta permanece no Plano Essencial gratuito.",
      };
    }

    // Se tinha uma assinatura profissional ativa, cancela e reverte para o Essencial
    await prisma.$transaction([
      prisma.assinatura.update({
        where: { id: assinatura.id },
        data: {
          estado: "CANCELADA",
          renovacaoAutomatica: false,
        },
      }),
      prisma.loja.update({
        where: { id: lojaId },
        data: {
          plano: "GRATIS",
          limiteProdutos: planoEssencial?.limiteProdutos || 200,
        },
      }),
      prisma.historicoAssinatura.create({
        data: {
          assinaturaId: assinatura.id,
          lojaId,
          planoAnteriorCodigo: assinatura.plano.codigo,
          planoNovoCodigo: "ESSENCIAL",
          estadoAnterior: assinatura.estado,
          estadoNovo: "CANCELADA",
          acao: "CANCELAMENTO",
          detalhes: `Assinatura cancelada a pedido do cliente. Motivo: ${motivo || "Não especificado"}. A loja passou para o Plano Essencial.`,
          autorNome: util?.nome || util?.email || "Cliente",
        },
      }),
    ]);

    return {
      message:
        "A sua assinatura foi cancelada com sucesso. Os seus dados estão preservados e a sua loja continua a funcionar no Plano Essencial gratuito.",
    };
  }

  /**
   * Gestão de Operadores da Loja (Funcionalidade exclusiva do Plano Profissional: MULTIUTILIZADOR)
   */
  static async listarOperadoresLoja(lojaId: string) {
    const loja = await prisma.loja.findUnique({
      where: { id: lojaId },
      include: {
        proprietario: {
          select: { id: true, nome: true, email: true, telefone: true, cargo: true, dataCriacao: true },
        },
      },
    });

    if (!loja) throw new ErroNegocio("Loja não encontrada.", 404);

    const operadores = await prisma.utilizador.findMany({
      where: { lojaTrabalhadaId: lojaId },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        cargo: true,
        dataCriacao: true,
      },
      orderBy: { dataCriacao: "desc" },
    });

    return {
      proprietario: loja.proprietario,
      operadores,
    };
  }
}

export { ErroNegocio };
