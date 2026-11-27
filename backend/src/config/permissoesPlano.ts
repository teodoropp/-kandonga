/**
 * Sistema Centralizado de Planos, Funcionalidades e Permissões (+Kandonga)
 *
 * Define os códigos de funcionalidades, a matriz de permissões por plano e
 * garante a semente inicial dos planos e métodos de pagamento na base de dados.
 */
import { prisma } from "../database/prisma";

export type CodigoFuncionalidade =
  | "GESTAO_PRODUTOS"
  | "REGISTO_VENDAS"
  | "REGISTO_FIADOS"
  | "MODO_OFFLINE"
  | "MULTIUTILIZADOR"
  | "EXPORTACAO_EXCEL_PDF"
  | "BACKUP_NUVEM_TEMPO_REAL"
  | "ALERTAS_COBRANCA_FIADOS"
  | "APOIO_PRIORITARIO_WHATSAPP";

export interface FuncionalidadePlanoDef {
  codigo: CodigoFuncionalidade;
  nome: string;
  incluida: boolean;
}

export const FUNCIONALIDADES_ESSENCIAL: FuncionalidadePlanoDef[] = [
  { codigo: "GESTAO_PRODUTOS", nome: "Gestão de produtos e categorias", incluida: true },
  { codigo: "REGISTO_VENDAS", nome: "Registo de vendas diárias", incluida: true },
  { codigo: "REGISTO_FIADOS", nome: "Registo básico de fiados", incluida: true },
  { codigo: "MODO_OFFLINE", nome: "Funcionamento 100% offline", incluida: true },
  { codigo: "MULTIUTILIZADOR", nome: "Multiutilizador com níveis de permissão", incluida: false },
  { codigo: "EXPORTACAO_EXCEL_PDF", nome: "Exportação de faturas em Excel e PDF", incluida: false },
  { codigo: "BACKUP_NUVEM_TEMPO_REAL", nome: "Backup automático na nuvem em tempo real", incluida: false },
  { codigo: "ALERTAS_COBRANCA_FIADOS", nome: "Alertas automáticos de cobrança de fiados", incluida: false },
  { codigo: "APOIO_PRIORITARIO_WHATSAPP", nome: "Apoio prioritário 24/7 via WhatsApp", incluida: false },
];

export const FUNCIONALIDADES_PROFISSIONAL: FuncionalidadePlanoDef[] = [
  { codigo: "GESTAO_PRODUTOS", nome: "Gestão de produtos e categorias", incluida: true },
  { codigo: "REGISTO_VENDAS", nome: "Registo de vendas diárias", incluida: true },
  { codigo: "REGISTO_FIADOS", nome: "Registo básico de fiados", incluida: true },
  { codigo: "MODO_OFFLINE", nome: "Funcionamento 100% offline", incluida: true },
  { codigo: "MULTIUTILIZADOR", nome: "Multiutilizador com níveis de permissão", incluida: true },
  { codigo: "EXPORTACAO_EXCEL_PDF", nome: "Exportação de faturas em Excel e PDF", incluida: true },
  { codigo: "BACKUP_NUVEM_TEMPO_REAL", nome: "Backup automático na nuvem em tempo real", incluida: true },
  { codigo: "ALERTAS_COBRANCA_FIADOS", nome: "Alertas automáticos de cobrança de fiados", incluida: true },
  { codigo: "APOIO_PRIORITARIO_WHATSAPP", nome: "Apoio prioritário 24/7 via WhatsApp", incluida: true },
];

export const PLANOS_INICIAIS = [
  {
    codigo: "ESSENCIAL",
    nome: "Plano Essencial",
    descricao: "Gestão essencial de produtos, vendas diárias e fiados com funcionamento 100% offline.",
    precoMensal: 0,
    moeda: "Kz",
    duracaoDias: 0, // Permanente ("Sempre")
    limiteProdutos: 200,
    limiteUtilizadores: 1,
    funcionalidades: FUNCIONALIDADES_ESSENCIAL,
    destaque: false,
    ativo: true,
    ordem: 1,
  },
  {
    codigo: "PROFISSIONAL",
    nome: "Plano Profissional",
    descricao: "Gestão completa com multiutilizador, exportação Excel/PDF, backup automático na nuvem, alertas de cobrança e apoio 24/7.",
    precoMensal: 4990,
    moeda: "Kz",
    duracaoDias: 30, // Mensal (30 dias)
    limiteProdutos: 10000,
    limiteUtilizadores: 10,
    funcionalidades: FUNCIONALIDADES_PROFISSIONAL,
    destaque: true,
    ativo: true,
    ordem: 2,
  },
];

export const METODOS_PAGAMENTO_INICIAIS = [
  {
    tipo: "MULTICAIXA_EXPRESS" as const,
    nomeExibicao: "Multicaixa Express",
    telefoneExpress: "+244 946 951 866",
    nomeBanco: "Rede Multicaixa Express (EMIS / BAI)",
    nomeTitular: "WEZA LABS - COMÉRCIO E TECNOLOGIA, LDA",
    iban: null,
    numeroConta: null,
    instrucoes:
      "1. Abra a aplicação Multicaixa Express.\n2. Escolha 'Transferências' -> 'Express (Telemóvel)'.\n3. Introduza o número de telemóvel indicado e o valor exato do plano.\n4. Na descrição/referência indique o código do seu pedido e anexe o comprovativo.",
    ativo: true,
  },
  {
    tipo: "TRANSFERENCIA_BANCARIA" as const,
    nomeExibicao: "Transferência Bancária",
    telefoneExpress: null,
    nomeBanco: "Banco Angolano de Investimentos (BAI)",
    nomeTitular: "WEZA LABS - COMÉRCIO E TECNOLOGIA, LDA",
    iban: "AO06.0040.0000.5418.2901.3210.1",
    numeroConta: "54182901.10.001",
    instrucoes:
      "1. Aceda ao seu banco ou Multicaixa e selecione Transferência por IBAN.\n2. Copie o IBAN acima e transfira o valor exato de 4 990,00 Kz.\n3. Indique a Referência do Pedido no descritivo e envie o comprovativo em imagem ou PDF.",
    ativo: true,
  },
];

/**
 * Extrai a lista de códigos de funcionalidades ativas a partir do JSON guardado no Plano.
 */
export function extrairCodigosFuncionalidades(funcionalidadesJson: any, codigoPlano = "ESSENCIAL"): CodigoFuncionalidade[] {
  if (Array.isArray(funcionalidadesJson)) {
    return funcionalidadesJson
      .filter((f: any) => f && f.incluida !== false && f.codigo)
      .map((f: any) => f.codigo as CodigoFuncionalidade);
  }
  const listaPadrao = codigoPlano === "PROFISSIONAL" ? FUNCIONALIDADES_PROFISSIONAL : FUNCIONALIDADES_ESSENCIAL;
  return listaPadrao.filter((f) => f.incluida).map((f) => f.codigo);
}

/**
 * Garante que os Planos (Essencial e Profissional), Métodos de Pagamento e
 * Assinaturas iniciais para lojas existentes estão registados na base de dados.
 */
export async function garantirDadosIniciaisAssinaturas(): Promise<void> {
  try {
    // 1. Garantir Planos
    for (const p of PLANOS_INICIAIS) {
      const existente = await prisma.plano.findUnique({ where: { codigo: p.codigo } });
      if (!existente) {
        await prisma.plano.create({
          data: {
            codigo: p.codigo,
            nome: p.nome,
            descricao: p.descricao,
            precoMensal: p.precoMensal,
            moeda: p.moeda,
            duracaoDias: p.duracaoDias,
            limiteProdutos: p.limiteProdutos,
            limiteUtilizadores: p.limiteUtilizadores,
            funcionalidades: p.funcionalidades as any,
            destaque: p.destaque,
            ativo: p.ativo,
            ordem: p.ordem,
          },
        });
      }
    }

    // 2. Garantir Métodos de Pagamento
    for (const m of METODOS_PAGAMENTO_INICIAIS) {
      const existente = await prisma.metodoPagamentoConfig.findUnique({ where: { tipo: m.tipo } });
      if (!existente) {
        await prisma.metodoPagamentoConfig.create({
          data: m,
        });
      }
    }

    // 3. Garantir que todas as lojas existentes têm pelo menos uma assinatura associada
    const planoEssencial = await prisma.plano.findUnique({ where: { codigo: "ESSENCIAL" } });
    if (planoEssencial) {
      const lojasSemAssinatura = await prisma.loja.findMany({
        where: { assinaturas: { none: {} } },
        select: { id: true, nomeLoja: true },
      });

      for (const loja of lojasSemAssinatura) {
        const novaAssinatura = await prisma.assinatura.create({
          data: {
            lojaId: loja.id,
            planoId: planoEssencial.id,
            estado: "ATIVA",
            dataInicio: new Date(),
            dataExpiracao: null,
            proximaRenovacao: null,
          },
        });

        await prisma.loja.update({
          where: { id: loja.id },
          data: {
            plano: "GRATIS",
            limiteProdutos: planoEssencial.limiteProdutos,
          },
        });

        await prisma.historicoAssinatura.create({
          data: {
            assinaturaId: novaAssinatura.id,
            lojaId: loja.id,
            planoAnteriorCodigo: null,
            planoNovoCodigo: "ESSENCIAL",
            estadoAnterior: null,
            estadoNovo: "ATIVA",
            acao: "ATRIBUICAO_INICIAL",
            detalhes: `Plano Essencial (0 Kz / Sempre) ativado automaticamente para a loja "${loja.nomeLoja}".`,
            autorNome: "Sistema +Kandonga",
          },
        });
      }
    }
  } catch (erro: any) {
    console.warn("⚠️ [PermissoesPlano] Aviso ao inicializar planos e métodos de pagamento:", erro?.message || erro);
  }
}
