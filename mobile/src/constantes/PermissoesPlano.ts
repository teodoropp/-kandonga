/**
 * Estrutura Centralizada de Permissões e Funcionalidades por Plano (Mobile)
 *
 * Preserva o funcionamento 100% offline do Plano Essencial enquanto controla
 * de forma centralizada todas as funcionalidades exclusivas do Plano Profissional.
 */
import {
  CodigoFuncionalidade,
  EstadoAssinaturaResumo,
  PlanoSubscricao,
} from "../tipos/Modelos";

export const FUNCIONALIDADES_GRATUITAS_ESSENCIAL: CodigoFuncionalidade[] = [
  "GESTAO_PRODUTOS",
  "REGISTO_VENDAS",
  "REGISTO_FIADOS",
  "MODO_OFFLINE",
];

export const DETALHES_FUNCIONALIDADES: Record<
  CodigoFuncionalidade,
  { titulo: string; descricao: string; exclusivoPro: boolean }
> = {
  GESTAO_PRODUTOS: {
    titulo: "Gestão de produtos e categorias",
    descricao: "Cadastre e controle o stock de todos os artigos da sua loja.",
    exclusivoPro: false,
  },
  REGISTO_VENDAS: {
    titulo: "Registo de vendas diárias",
    descricao: "Registe vendas a dinheiro, Multicaixa, transferência e fiado.",
    exclusivoPro: false,
  },
  REGISTO_FIADOS: {
    titulo: "Registo básico de fiados",
    descricao: "Acompanhe os clientes com saldo pendente e amortizações.",
    exclusivoPro: false,
  },
  MODO_OFFLINE: {
    titulo: "Funcionamento 100% offline",
    descricao: "Continue a vender e gerir o seu stock mesmo sem ligação à internet.",
    exclusivoPro: false,
  },
  MULTIUTILIZADOR: {
    titulo: "Multiutilizador com níveis de permissão",
    descricao:
      "Adicione operadores e vendedores à sua loja com controlo de acessos entre Administrador e Vendedor.",
    exclusivoPro: true,
  },
  EXPORTACAO_EXCEL_PDF: {
    titulo: "Exportação de faturas em Excel e PDF",
    descricao:
      "Exporte relatórios financeiros, recibos e inventário em folhas de cálculo Excel (.csv) e documentos PDF prontos a imprimir.",
    exclusivoPro: true,
  },
  BACKUP_NUVEM_TEMPO_REAL: {
    titulo: "Backup automático na nuvem em tempo real",
    descricao:
      "Mantenha todos os seus dados sincronizados e protegidos automaticamente na nuvem em tempo real.",
    exclusivoPro: true,
  },
  ALERTAS_COBRANCA_FIADOS: {
    titulo: "Alertas automáticos de cobrança de fiados",
    descricao:
      "Envie lembretes e avisos automáticos de cobrança de dívidas aos clientes via WhatsApp e SMS.",
    exclusivoPro: true,
  },
  APOIO_PRIORITARIO_WHATSAPP: {
    titulo: "Apoio prioritário 24/7 via WhatsApp",
    descricao:
      "Atendimento prioritário 24 horas por dia, 7 dias por semana, diretamente com a equipa técnica no WhatsApp.",
    exclusivoPro: true,
  },
};

export const PLANOS_FALLBACK_OFFLINE: PlanoSubscricao[] = [
  {
    id: "plano-essencial",
    codigo: "ESSENCIAL",
    nome: "Plano Essencial",
    descricao:
      "Gestão essencial de produtos, vendas diárias e fiados com funcionamento 100% offline.",
    precoMensal: 0,
    moeda: "Kz",
    duracaoDias: 0,
    limiteProdutos: 200,
    limiteUtilizadores: 1,
    destaque: false,
    funcionalidades: [
      { codigo: "GESTAO_PRODUTOS", nome: "Gestão de produtos e categorias", incluida: true },
      { codigo: "REGISTO_VENDAS", nome: "Registo de vendas diárias", incluida: true },
      { codigo: "REGISTO_FIADOS", nome: "Registo básico de fiados", incluida: true },
      { codigo: "MODO_OFFLINE", nome: "Funcionamento 100% offline", incluida: true },
    ],
  },
  {
    id: "plano-profissional",
    codigo: "PROFISSIONAL",
    nome: "Plano Profissional",
    descricao:
      "Multiutilizador, exportação Excel/PDF, backup automático na nuvem, alertas de cobrança e apoio prioritário 24/7.",
    precoMensal: 4990,
    moeda: "Kz",
    duracaoDias: 30,
    limiteProdutos: 10000,
    limiteUtilizadores: 10,
    destaque: true,
    funcionalidades: [
      { codigo: "MULTIUTILIZADOR", nome: "Multiutilizador com níveis de permissão", incluida: true },
      { codigo: "EXPORTACAO_EXCEL_PDF", nome: "Exportação de faturas em Excel e PDF", incluida: true },
      { codigo: "BACKUP_NUVEM_TEMPO_REAL", nome: "Backup automático na nuvem em tempo real", incluida: true },
      { codigo: "ALERTAS_COBRANCA_FIADOS", nome: "Alertas automáticos de cobrança de fiados", incluida: true },
      { codigo: "APOIO_PRIORITARIO_WHATSAPP", nome: "Apoio prioritário 24/7 via WhatsApp", incluida: true },
    ],
  },
];

export const RESUMO_ASSINATURA_PADRAO_ESSENCIAL: EstadoAssinaturaResumo = {
  planoAtual: {
    id: "plano-essencial",
    codigo: "ESSENCIAL",
    nome: "Plano Essencial",
    precoMensal: 0,
    moeda: "Kz",
    limiteProdutos: 200,
    limiteUtilizadores: 1,
  },
  assinatura: {
    id: "assinatura-local-essencial",
    estado: "ATIVA",
    planoContratadoCodigo: "ESSENCIAL",
    planoContratadoNome: "Plano Essencial",
    dataInicio: null,
    dataExpiracao: null,
    proximaRenovacao: null,
    diasRestantes: null,
    alertaVencimento: null,
    motivoSuspensao: null,
  },
  funcionalidadesAtivas: FUNCIONALIDADES_GRATUITAS_ESSENCIAL,
  pedidoAtivo: null,
  historicoPagamentos: [],
  historicoAlteracoes: [],
  planosDisponiveis: PLANOS_FALLBACK_OFFLINE,
  metodosPagamento: [],
};

/**
 * Verifica se uma funcionalidade está disponível no estado atual da assinatura.
 * Funcionalidades gratuitas do Plano Essencial estão SEMPRE disponíveis (inclusive offline).
 */
export function verificarPermissaoFuncionalidade(
  resumo: EstadoAssinaturaResumo | null | undefined,
  codigo: CodigoFuncionalidade
): boolean {
  if (FUNCIONALIDADES_GRATUITAS_ESSENCIAL.includes(codigo)) {
    return true;
  }
  if (!resumo) return false;

  // Verificar também se a assinatura não expirou localmente
  if (resumo.assinatura.dataExpiracao) {
    const exp = new Date(resumo.assinatura.dataExpiracao).getTime();
    if (!isNaN(exp) && exp <= Date.now()) {
      return false;
    }
  }

  if (resumo.assinatura.estado !== "ATIVA") {
    return false;
  }

  return resumo.funcionalidadesAtivas.includes(codigo);
}
