/**
 * Modelos de dados em Português de Portugal para a aplicação +Kandonga / Meu Stock
 */

export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  precoVenda: number;
  precoCusto: number;
  quantidadeStock: number;
  limiteMinimoStock: number;
  unidade: string;
  codigoBarras?: string;
  imagemUri?: string;
}

export interface ItemVenda {
  id: string;
  produtoId: string;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
  lucroItem: number;
}

export type MetodoPagamento = 'DINHEIRO' | 'MULTICAIXA' | 'FIADO' | 'TRANSFERENCIA';

export interface Venda {
  id: string;
  numeroFatura: string;
  dataHora: number; // timestamp em ms
  nomeCliente: string;
  telefoneCliente?: string;
  metodoPagamento: MetodoPagamento;
  valorTotal: number;
  lucroTotal: number;
  itens: ItemVenda[];
  observacoes?: string;
}

export interface Fiado {
  id: string;
  nomeCliente: string;
  telefoneCliente?: string;
  valorOriginal: number;
  valorLiquidado: number;
  valorPendente: number;
  dataEmissao: number;
  dataVencimento: string; // formato YYYY-MM-DD
  estaLiquidado: boolean;
  observacoes?: string;
}

export interface Fornecedor {
  id: string;
  nomeEmpresa: string;
  contacto: string;
  categoriaFornecida: string;
  localizacao: string;
  descricao?: string;
  horarioFuncionamento?: string;
}

export interface ItemCarrosselPromocao {
  id: string;
  titulo: string;
  subtitulo: string;
  textoBotao: string;
  etiquetaBadge: string;
  imagem: any; // require() local asset ou string URI
}

export type AbaNavegacao =
  | 'INICIO'
  | 'VENDAS'
  | 'PRODUTOS'
  | 'RELATORIOS'
  | 'FORNECEDORES'
  | 'SUBSCRICAO';

/* ---------------------------------------------------------------------------
 * Modelos de Planos, Assinaturas e Pagamentos
 * ------------------------------------------------------------------------- */

export type CodigoFuncionalidade =
  | 'GESTAO_PRODUTOS'
  | 'REGISTO_VENDAS'
  | 'REGISTO_FIADOS'
  | 'MODO_OFFLINE'
  | 'MULTIUTILIZADOR'
  | 'EXPORTACAO_EXCEL_PDF'
  | 'BACKUP_NUVEM_TEMPO_REAL'
  | 'ALERTAS_COBRANCA_FIADOS'
  | 'APOIO_PRIORITARIO_WHATSAPP';

export type EstadoAssinatura =
  | 'PENDENTE'
  | 'ATIVA'
  | 'EXPIRADA'
  | 'CANCELADA'
  | 'SUSPENSA';

export type EstadoPagamentoPedido =
  | 'AGUARDANDO_COMPROVATIVO'
  | 'PENDENTE_VERIFICACAO'
  | 'APROVADO'
  | 'REJEITADO'
  | 'CANCELADO';

export type TipoMetodoPagamentoSistema =
  | 'MULTICAIXA_EXPRESS'
  | 'TRANSFERENCIA_BANCARIA';

export interface FuncionalidadePlanoItem {
  codigo: CodigoFuncionalidade;
  nome: string;
  incluida: boolean;
}

export interface PlanoSubscricao {
  id: string;
  codigo: string; // 'ESSENCIAL' | 'PROFISSIONAL'
  nome: string;
  descricao: string;
  precoMensal: number;
  moeda: string;
  duracaoDias: number;
  limiteProdutos: number;
  limiteUtilizadores: number;
  funcionalidades: FuncionalidadePlanoItem[];
  destaque: boolean;
}

export interface MetodoPagamentoSistema {
  id: string;
  tipo: TipoMetodoPagamentoSistema;
  nomeExibicao: string;
  telefoneExpress?: string | null;
  nomeBanco?: string | null;
  nomeTitular: string;
  iban?: string | null;
  numeroConta?: string | null;
  instrucoes?: string | null;
  ativo: boolean;
}

export interface ComprovativoSubmetidoResumo {
  id: string;
  nomeTitularTransferencia: string;
  metodoPagamento: TipoMetodoPagamentoSistema;
  valorTransferido: number;
  dataTransferencia: string;
  referenciaBancaria?: string | null;
  observacoes?: string | null;
  nomeFicheiroOriginal: string;
  mimeType: string;
  tamanhoBytes: number;
  dataEnvio: string;
}

export interface PedidoPagamentoAtivo {
  id: string;
  referencia: string;
  tipoPedido: 'UPGRADE' | 'RENOVACAO' | string;
  valorEsperado: number;
  metodoEscolhido: TipoMetodoPagamentoSistema;
  estado: EstadoPagamentoPedido;
  motivoRejeicao?: string | null;
  dataCriacao: string;
  dataSubmissaoComprovativo?: string | null;
  dataDecisao?: string | null;
  plano: {
    id: string;
    codigo: string;
    nome: string;
    precoMensal: number;
  };
  ultimoComprovativo?: ComprovativoSubmetidoResumo | null;
}

export interface HistoricoPagamentoItem {
  id: string;
  referencia: string;
  tipoPedido: string;
  planoNome: string;
  planoCodigo: string;
  valorEsperado: number;
  metodoEscolhido: TipoMetodoPagamentoSistema;
  estado: EstadoPagamentoPedido;
  motivoRejeicao?: string | null;
  adminResponsavelNome?: string | null;
  dataCriacao: string;
  dataSubmissaoComprovativo?: string | null;
  dataDecisao?: string | null;
  comprovativosCount: number;
}

export interface HistoricoAlteracaoPlanoItem {
  id: string;
  planoAnteriorCodigo?: string | null;
  planoNovoCodigo: string;
  estadoAnterior?: string | null;
  estadoNovo: string;
  acao: string;
  detalhes: string;
  autorNome: string;
  dataCriacao: string;
}

export interface EstadoAssinaturaResumo {
  planoAtual: {
    id: string;
    codigo: string;
    nome: string;
    precoMensal: number;
    moeda: string;
    limiteProdutos: number;
    limiteUtilizadores: number;
  };
  assinatura: {
    id: string;
    estado: EstadoAssinatura;
    planoContratadoCodigo: string;
    planoContratadoNome: string;
    dataInicio: string | null;
    dataExpiracao: string | null;
    proximaRenovacao: string | null;
    diasRestantes: number | null;
    alertaVencimento: string | null;
    motivoSuspensao?: string | null;
  };
  funcionalidadesAtivas: CodigoFuncionalidade[];
  pedidoAtivo: PedidoPagamentoAtivo | null;
  historicoPagamentos: HistoricoPagamentoItem[];
  historicoAlteracoes: HistoricoAlteracaoPlanoItem[];
  planosDisponiveis: PlanoSubscricao[];
  metodosPagamento: MetodoPagamentoSistema[];
}


