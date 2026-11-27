export interface LojaItem {
  id: string;
  nomeLoja: string;
  nif?: string;
  endereco: string;
  telefone: string;
  estado: 'ATIVA' | 'BLOQUEADA' | 'SUSPENSA';
  plano: 'GRATIS' | 'PRO' | 'EMPRESARIAL';
  limiteProdutos: number;
  totalProdutos: number;
  totalVendas: number;
  proprietario: {
    id: string;
    nome: string;
    email: string;
    telefone?: string;
    cargo: string;
  };
  dataCriacao: string;
  dataAtualizacao: string;
}

export interface UtilizadorItem {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  cargo: string;
  lojas: Array<{ id: string; nomeLoja: string; estado: string }>;
  totalVendas: number;
  dataCriacao: string;
}

export interface BannerItem {
  id: string;
  titulo: string;
  subtitulo: string;
  textoBotao: string;
  etiquetaBadge: string;
  imagemUrl: string;
  linkDestino?: string;
  ativo: boolean;
  tempoExibicaoSegundos: number;
  ordem: number;
  totalVisualizacoes: number;
  totalCliques: number;
  dataCriacao: string;
}

export interface AlertaItem {
  id: string;
  titulo: string;
  mensagem: string;
  tipo: 'INFO' | 'AVISO' | 'URGENTE' | 'MANUTENCAO';
  ativo: boolean;
  lojaId?: string;
  loja?: { id: string; nomeLoja: string };
  dataCriacao: string;
}

export interface AuditoriaItem {
  id: string;
  acao: string;
  detalhes: string;
  adminNome: string;
  dataCriacao: string;
}

export interface ProdutoItem {
  id: string;
  nome: string;
  categoria: string;
  precoVenda: number;
  precoCompra: number;
  stockAtual: number;
  stockMinimo: number;
  lojaNome: string;
  lojaId: string;
}

export interface PedidoSuporteItem {
  id: string;
  lojaNome: string;
  proprietarioNome: string;
  telefone: string;
  assunto: string;
  mensagem: string;
  status: 'PENDENTE' | 'EM_ANDAMENTO' | 'RESOLVIDO';
  dataCriacao: string;
}

export interface BackupItem {
  id: string;
  nomeFicheiro: string;
  tamanho: string;
  tipo: string;
  dataCriacao: string;
}

export interface DefinicoesSistema {
  nomePlataforma: string;
  versaoMinimaApp: string;
  contactoWhatsApp: string;
  emailSuporte: string;
  modoManutencao: boolean;
}

export interface MetricasGerais {
  lojas: { total: number; ativas: number; bloqueadas: number };
  utilizadores: { total: number };
  catalogo: { totalProdutos: number };
  financeiro: { totalVendas: number; volumeTotalKz: number; lucroTotalKz: number };
  marketing: { totalBanners: number; bannersAtivos: number };
  alertas: { totalAlertas: number; alertasAtivos: number };
  auditoria: AuditoriaItem[];
}

export interface DashboardPagamentosStats {
  totalPagamentosRecebidos: number;
  valorTotalArrecadado: number;
  pagamentosPendentes: number;
  pagamentosAprovados: number;
  pagamentosRejeitados: number;
  aguardandoComprovativo: number;
  assinaturasAtivas: number;
  assinaturasEssencialAtivas: number;
  assinaturasExpiradas: number;
  assinaturasSuspensas: number;
  assinaturasProximasVencimento: number;
  receitaMensal: number;
}

export interface ComprovativoAdminItem {
  id: string;
  nomeTitularTransferencia: string;
  metodoPagamento: 'MULTICAIXA_EXPRESS' | 'TRANSFERENCIA_BANCARIA';
  valorTransferido: number;
  dataTransferencia: string;
  referenciaBancaria?: string | null;
  observacoes?: string | null;
  nomeFicheiroOriginal: string;
  mimeType: string;
  tamanhoBytes: number;
  dataEnvio: string;
  urlVisualizacaoSegura: string;
}

export interface PedidoPagamentoAdminItem {
  id: string;
  referencia: string;
  tipoPedido: string;
  valorEsperado: number;
  metodoEscolhido: 'MULTICAIXA_EXPRESS' | 'TRANSFERENCIA_BANCARIA';
  estado: 'AGUARDANDO_COMPROVATIVO' | 'PENDENTE_VERIFICACAO' | 'APROVADO' | 'REJEITADO' | 'CANCELADO';
  motivoRejeicao?: string | null;
  adminResponsavelNome?: string | null;
  dataCriacao: string;
  dataSubmissaoComprovativo?: string | null;
  dataDecisao?: string | null;
  loja: {
    id: string;
    nomeLoja: string;
    telefone: string;
    nif?: string | null;
    plano: string;
    estado: string;
  };
  cliente: {
    id: string;
    nome: string;
    email: string;
    telefone?: string | null;
  };
  plano: {
    id: string;
    codigo: string;
    nome: string;
    precoMensal: number;
    duracaoDias: number;
  };
  assinatura: {
    id: string;
    estado: string;
    dataInicio: string | null;
    dataExpiracao: string | null;
  };
  comprovativos: ComprovativoAdminItem[];
  historico?: Array<{
    id: string;
    planoAnteriorCodigo?: string | null;
    planoNovoCodigo: string;
    estadoAnterior?: string | null;
    estadoNovo: string;
    acao: string;
    detalhes: string;
    autorNome: string;
    dataCriacao: string;
  }>;
}

export interface MetodoPagamentoConfigItem {
  id: string;
  tipo: 'MULTICAIXA_EXPRESS' | 'TRANSFERENCIA_BANCARIA';
  nomeExibicao: string;
  telefoneExpress?: string | null;
  nomeBanco?: string | null;
  nomeTitular: string;
  iban?: string | null;
  numeroConta?: string | null;
  instrucoes?: string | null;
  ativo: boolean;
}

export interface PlanoAdminItem {
  id: string;
  codigo: string;
  nome: string;
  descricao: string;
  precoMensal: number;
  moeda: string;
  duracaoDias: number;
  limiteProdutos: number;
  limiteUtilizadores: number;
  funcionalidades: Array<{ codigo: string; nome: string; incluida: boolean }>;
  destaque: boolean;
  ativo: boolean;
  ordem: number;
  totalAssinaturas?: number;
}

export interface AssinaturaClienteAdminItem {
  lojaId: string;
  nomeLoja: string;
  nif?: string | null;
  telefone: string;
  endereco: string;
  estadoLoja: string;
  limiteProdutos: number;
  totalProdutos: number;
  totalVendas: number;
  proprietario: {
    id: string;
    nome: string;
    email: string;
    telefone?: string | null;
  };
  assinatura: {
    id: string;
    estado: 'PENDENTE' | 'ATIVA' | 'EXPIRADA' | 'CANCELADA' | 'SUSPENSA';
    planoId: string;
    planoCodigo: string;
    planoNome: string;
    precoMensal: number;
    dataInicio: string | null;
    dataExpiracao: string | null;
    motivoSuspensao?: string | null;
    criadoPorAdmin?: string | null;
  } | null;
  historicoPagamentos: Array<{
    id: string;
    referencia: string;
    planoNome: string;
    valorEsperado: number;
    metodoEscolhido: string;
    estado: string;
    motivoRejeicao?: string | null;
    dataCriacao: string;
    dataDecisao?: string | null;
    comprovativos: Array<{
      id: string;
      nomeTitularTransferencia: string;
      valorTransferido: number;
      nomeFicheiroOriginal: string;
      mimeType: string;
      urlVisualizacaoSegura: string;
    }>;
  }>;
}

export type TipoAba = 
  | 'painel' 
  | 'lojas' 
  | 'utilizadores' 
  | 'catalogo' 
  | 'relatorios' 
  | 'pagamentos'
  | 'planos' 
  | 'publicidade' 
  | 'alertas' 
  | 'suporte' 
  | 'backups' 
  | 'auditoria' 
  | 'definicoes';
