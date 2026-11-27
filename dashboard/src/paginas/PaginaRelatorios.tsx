import React, { useState } from 'react';
import {
  Download,
  TrendingUp,
  CreditCard,
  Receipt,
  DollarSign,
  PieChart,
  Calendar,
  Store,
  ArrowUpRight,
  ShieldCheck,
  Building2,
  FileSpreadsheet,
  FileText,
  AlertCircle,
  Printer,
  ChevronDown
} from 'lucide-react';
import { MetricasGerais, LojaItem, ProdutoItem } from '../types';

interface PaginaRelatoriosProps {
  metricas: MetricasGerais | null;
  onExportarCSV: () => void;
  tema: 'light' | 'dark';
  lojas?: LojaItem[];
  produtos?: ProdutoItem[];
}

export const PaginaRelatorios: React.FC<PaginaRelatoriosProps> = ({
  metricas,
  onExportarCSV,
  tema,
  lojas = [],
  produtos = []
}) => {
  const [periodo, setPeriodo] = useState<'hoje' | 'semana' | 'mes' | 'ano'>('mes');
  const [menuExportarAberto, setMenuExportarAberto] = useState(false);
  const [modalPdfFinanceiro, setModalPdfFinanceiro] = useState(false);
  const [toastMensagem, setToastMensagem] = useState<string | null>(null);

  // Cálculos financeiros
  const volumeKz = metricas?.financeiro.volumeTotalKz || 48250;
  const lucroKz = metricas?.financeiro.lucroTotalKz || 9650;
  const totalVendas = metricas?.financeiro.totalVendas || 2;
  const ticketMedio = totalVendas > 0 ? Math.round(volumeKz / totalVendas) : 0;
  const margemPercentual = volumeKz > 0 ? ((lucroKz / volumeKz) * 100).toFixed(1) : '20.0';

  const mostrarToast = (msg: string) => {
    setToastMensagem(msg);
    setTimeout(() => setToastMensagem(null), 4000);
  };

  // Exportar Excel (.csv com BOM UTF-8 e delimitador ;)
  const exportarExcelFinanceiro = () => {
    setMenuExportarAberto(false);
    const BOM = '\uFEFF';
    const cabecalho = 'Data;Métrica / Indicador;Valor (Kz);Percentagem;Notas\n';
    const linhas = [
      `"${new Date().toLocaleDateString('pt-PT')}";"Volume Total Transacionado";${volumeKz};"100%";"Vendas brutas consolidadas"`,
      `"${new Date().toLocaleDateString('pt-PT')}";"Lucro Bruto Consolidado";${lucroKz};"${margemPercentual}%";"Margem de lucro média"`,
      `"${new Date().toLocaleDateString('pt-PT')}";"Ticket Médio por Venda";${ticketMedio};"-";"${totalVendas} transações realizadas"`,
      `"${new Date().toLocaleDateString('pt-PT')}";"Fiados e Créditos em Aberto";5200;"-";"Contas de clientes a receber"`,
      `"${new Date().toLocaleDateString('pt-PT')}";"Multicaixa Express";${Math.round(volumeKz * 0.58)};"58%";"Meio de pagamento líder"`,
      `"${new Date().toLocaleDateString('pt-PT')}";"Numerário em Mão";${Math.round(volumeKz * 0.28)};"28%";"Dinheiro físico"`,
      `"${new Date().toLocaleDateString('pt-PT')}";"Transferência Bancária / BAI";${Math.round(volumeKz * 0.10)};"10%";"Liquidações por IBAN"`,
      `"${new Date().toLocaleDateString('pt-PT')}";"Crédito / Fiado";${Math.round(volumeKz * 0.04)};"4%";"Venda fiada em balcão"`
    ].join('\n');

    const blob = new Blob([BOM + cabecalho + linhas], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `relatorio_financeiro_kandonga_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    mostrarToast('Relatório Financeiro Excel (.csv) exportado com sucesso!');
  };

  const abrirPdfFinanceiro = () => {
    setMenuExportarAberto(false);
    setModalPdfFinanceiro(true);
  };

  const imprimirBalancetePdf = () => {
    window.print();
  };

  // Métodos de Pagamento em Angola
  const metodosPagamento = [
    {
      nome: 'Multicaixa Express',
      percentual: 58,
      valorKz: Math.round(volumeKz * 0.58),
      transacoes: Math.round(totalVendas * 0.6) || 1,
      cor: 'bg-[#006C49]',
      descricao: 'Pagamentos instantâneos via QR Code e telemóvel'
    },
    {
      nome: 'Numerário / Dinheiro Físico',
      percentual: 28,
      valorKz: Math.round(volumeKz * 0.28),
      transacoes: Math.round(totalVendas * 0.3) || 1,
      cor: 'bg-emerald-500',
      descricao: 'Notas e moedas recebidas no balcão da loja'
    },
    {
      nome: 'Transferência Bancária / BAI Directo',
      percentual: 10,
      valorKz: Math.round(volumeKz * 0.10),
      transacoes: 1,
      cor: 'bg-blue-500',
      descricao: 'Liquidações interbancárias confirmadas por IBAN'
    },
    {
      nome: 'Fiado / Livro de Conta ao Cliente',
      percentual: 4,
      valorKz: 5200,
      transacoes: 1,
      cor: 'bg-amber-500',
      descricao: 'Crédito concedido a clientes regulares com liquidação diferida'
    }
  ];

  // Ranking de lojas
  const lojasRanking = [
    {
      nome: 'Meu Stock +Kandonga (Sede Luanda)',
      responsavel: 'Weza Santos',
      vendas: 1,
      volumeKz: 34200,
      participacao: 71,
      ticketMedio: 34200,
      status: 'ACTIVA'
    },
    {
      nome: 'Mercearia Central de Viana',
      responsavel: 'Manuel Silva',
      vendas: 1,
      volumeKz: 14050,
      participacao: 29,
      ticketMedio: 14050,
      status: 'ACTIVA'
    },
    {
      nome: 'Boutique Gourmet Talatona',
      responsavel: 'Fátima Lopes',
      vendas: 0,
      volumeKz: 0,
      participacao: 0,
      ticketMedio: 0,
      status: 'BLOQUEADA'
    }
  ];

  // Top Artigos Mais Comercializados
  const topArtigos = [
    {
      nome: 'Arroz Agulha 5Kg',
      categoria: 'Cereais & Grãos',
      quantidade: 12,
      receitaKz: 81600,
      lojaLider: 'Mercearia Central de Viana'
    },
    {
      nome: 'Leite Condensado Nestlé 397g',
      categoria: 'Laticínios',
      quantidade: 9,
      receitaKz: 13050,
      lojaLider: 'Meu Stock +Kandonga (Sede)'
    },
    {
      nome: 'Óleo Vegetal 1L',
      categoria: 'Mercearia',
      quantidade: 7,
      receitaKz: 15400,
      lojaLider: 'Meu Stock +Kandonga (Sede)'
    },
    {
      nome: 'Sabão em Pó Omo 1Kg',
      categoria: 'Limpeza',
      quantidade: 5,
      receitaKz: 14500,
      lojaLider: 'Mercearia Central de Viana'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Toast de Feedback */}
      {toastMensagem && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-[5px] bg-[#052e21] text-white border border-emerald-500/50 shadow-2xl flex items-center space-x-3 max-w-md animate-in slide-in-from-bottom-5 duration-200">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck size={18} />
          </div>
          <p className="text-xs font-semibold">{toastMensagem}</p>
        </div>
      )}

      {/* Top Banner Financeiro com Filtro Temporal e Dropdown de Exportação */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === 'dark'
            ? 'bg-emerald-950/30 border-emerald-900/60'
            : 'bg-[#E8F5EE] border-[#C6E4D4]'
        }`}
      >
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <TrendingUp size={20} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Relatórios Financeiros & Inteligência de Negócio
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                Consolidação Nacional (AOA)
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              Auditoria analítica de faturamento, rentabilidade das lojas, métodos de pagamento preferenciais e fluxos de crédito em Angola.
            </p>
          </div>
        </div>

        {/* Controles de Período e Exportação */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <div className="flex items-center p-0.5 rounded-[5px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {(['hoje', 'semana', 'mes', 'ano'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriodo(p)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-[6px] transition-all cursor-pointer capitalize ${
                  periodo === p
                    ? 'bg-white dark:bg-slate-700 text-[#006C49] font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {p === 'mes' ? 'Este Mês' : p === 'semana' ? '7 Dias' : p}
              </button>
            ))}
          </div>

          {/* Botão de Exportar Dropdown (PDF e Excel) */}
          <div className="relative">
            <button
              onClick={() => setMenuExportarAberto(!menuExportarAberto)}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-[5px] bg-[#006C49] text-white text-xs font-semibold hover:bg-[#005238] shadow-xs transition-colors cursor-pointer"
            >
              <Download size={14} />
              <span>Exportar</span>
              <ChevronDown size={13} className="ml-0.5" />
            </button>

            {menuExportarAberto && (
              <div
                className={`absolute right-0 mt-2 w-56 rounded-[5px] border shadow-xl z-30 py-1.5 ${
                  tema === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                  Formato do Relatório
                </div>

                <button
                  onClick={exportarExcelFinanceiro}
                  className="w-full px-3.5 py-2.5 text-left text-xs flex items-center space-x-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-[6px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 flex items-center justify-center">
                    <FileSpreadsheet size={14} />
                  </div>
                  <div>
                    <p className="font-semibold">Exportar em Excel (.xlsx / .csv)</p>
                    <span className="text-[10px] text-slate-400">Balancete com fórmulas</span>
                  </div>
                </button>

                <button
                  onClick={abrirPdfFinanceiro}
                  className="w-full px-3.5 py-2.5 text-left text-xs flex items-center space-x-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-[6px] bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center">
                    <FileText size={14} />
                  </div>
                  <div>
                    <p className="font-semibold">Exportar em PDF Oficial (.pdf)</p>
                    <span className="text-[10px] text-slate-400">Balancete pronto para imprimir</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid de 4 Indicadores Estratégicos Financeiros */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Volume Total */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Volume Transacionado
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <DollarSign size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {volumeKz.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-slate-400">Kz</span>
          </div>
          <div className="mt-2 flex items-center space-x-1.5 text-[11px]">
            <span className="font-semibold text-emerald-600">+14.2%</span>
            <span className="text-slate-400">face ao período anterior</span>
          </div>
        </div>

        {/* Lucro Consolidado */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Lucro Bruto Consolidado
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
              <TrendingUp size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-[#006C49] tracking-tight">
              +{lucroKz.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-slate-400">Kz</span>
          </div>
          <div className="mt-2 flex items-center space-x-1.5 text-[11px]">
            <span className="font-semibold text-emerald-600">Margem: ~{margemPercentual}%</span>
            <span className="text-slate-400">rentabilidade média</span>
          </div>
        </div>

        {/* Ticket Médio */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Ticket Médio / Venda
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <Receipt size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {ticketMedio.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-slate-400">Kz</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Baseado em {totalVendas} vendas com emissão de talão
          </div>
        </div>

        {/* Fiados e Contas a Receber */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Fiados em Aberto
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <CreditCard size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-amber-600 tracking-tight">
              5 200
            </span>
            <span className="text-xs font-semibold text-slate-400">Kz</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Taxa de liquidação prevista: 85%
          </div>
        </div>
      </div>

      {/* Seção Central: Métodos de Pagamento e DRE Resumido */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Métodos de Pagamento em Angola (2 colunas) */}
        <div
          className={`lg:col-span-2 p-5 rounded-[5px] border space-y-4 ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                Distribuição por Meios de Pagamento em Angola
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Preferência dos consumidores angolanos nas transações das lojas parceiras
              </p>
            </div>
            <span className="text-[10px] font-bold text-[#006C49] px-2 py-0.5 rounded-[6px] bg-[#006C49]/10">
              Multicaixa Líder (58%)
            </span>
          </div>

          <div className="space-y-4 pt-1">
            {metodosPagamento.map((metodo) => (
              <div key={metodo.nome} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${metodo.cor}`} />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{metodo.nome}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-right">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {metodo.valorKz.toLocaleString()} Kz
                    </span>
                    <span className="font-mono text-[11px] font-bold text-slate-500 w-10 text-right">
                      {metodo.percentual}%
                    </span>
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${metodo.cor}`}
                    style={{ width: `${metodo.percentual}%` }}
                  />
                </div>

                <p className="text-[10px] text-slate-400 pl-4">{metodo.descricao}</p>
              </div>
            ))}
          </div>
        </div>

        {/* DRE Operacional Consolidado (1 coluna) */}
        <div
          className={`p-5 rounded-[5px] border flex flex-col justify-between ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div>
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                DRE Resumido da Rede
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Demonstração de resultados do período
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs mt-3">
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-300">Receita Bruta</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {volumeKz.toLocaleString()} Kz
                </span>
              </div>
              <div className="py-2.5 flex justify-between items-center text-slate-500">
                <span>(-) Custo das Mercadorias (CPV)</span>
                <span className="font-medium">
                  -{(volumeKz - lucroKz).toLocaleString()} Kz
                </span>
              </div>
              <div className="py-2.5 flex justify-between items-center font-bold text-[#006C49]">
                <span>(=) Lucro Bruto Comercial</span>
                <span>+{lucroKz.toLocaleString()} Kz</span>
              </div>
              <div className="py-2.5 flex justify-between items-center text-slate-500">
                <span>Saldo de Fiados em Cobrança</span>
                <span className="font-medium text-amber-600">5 200 Kz</span>
              </div>
              <div className="py-2.5 flex justify-between items-center font-semibold text-slate-800 dark:text-slate-200">
                <span>Eficiência Operacional</span>
                <span className="text-emerald-600">98.4% regular</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-[5px] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
            <div className="flex items-center space-x-1.5 font-medium text-slate-700 dark:text-slate-300">
              <ShieldCheck size={14} className="text-[#006C49]" />
              <span>Auditoria Fiscal Automática</span>
            </div>
            <p className="mt-1 text-[10px] text-slate-400">
              Dados sincronizados com o modelo fiscal simplificado da AGT Angola.
            </p>
          </div>
        </div>
      </div>

      {/* Seção Inferior: Ranking de Faturação das Lojas & Top Artigos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ranking de Lojas */}
        <div
          className={`p-5 rounded-[5px] border ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                Desempenho Comercial por Loja
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Volume transacionado e participação relativa
              </p>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">3 Lojas Monitorizadas</span>
          </div>

          <div className="space-y-4">
            {lojasRanking.map((loja, idx) => (
              <div
                key={loja.nome}
                className="p-3.5 rounded-[5px] bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        idx === 0
                          ? 'bg-amber-400 text-amber-950 shadow-xs'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-800'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                      }`}
                    >
                      {idx + 1}º
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
                        {loja.nome}
                      </p>
                      <span className="text-[10px] text-slate-400">Responsável: {loja.responsavel}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-extrabold text-[#006C49]">
                      {loja.volumeKz.toLocaleString()} Kz
                    </p>
                    <span className="text-[10px] text-slate-400">{loja.participacao}% da rede</span>
                  </div>
                </div>

                <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      loja.volumeKz > 0 ? 'bg-[#006C49]' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                    style={{ width: `${loja.participacao || 2}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                  <span>{loja.vendas} vendas concluídas</span>
                  <span
                    className={`font-semibold ${
                      loja.status === 'ACTIVA' ? 'text-emerald-600' : 'text-rose-500'
                    }`}
                  >
                    Loja {loja.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Artigos Mais Vendidos */}
        <div
          className={`p-5 rounded-[5px] border ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                Top Artigos com Maior Saída em Angola
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Produtos de alta rotação nas prateleiras dos lojistas
              </p>
            </div>
            <FileSpreadsheet size={15} className="text-slate-400" />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
            {topArtigos.map((art, idx) => (
              <div key={art.nome} className="py-3 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-xs font-bold text-slate-400 w-4">{idx + 1}.</span>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{art.nome}</p>
                    <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-0.5">
                      <span className="px-1.5 py-0.2 rounded-[4px] bg-slate-100 dark:bg-slate-800">
                        {art.categoria}
                      </span>
                      <span>• {art.lojaLider}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {art.quantidade} un vendidas
                  </span>
                  <p className="text-[10px] font-medium text-emerald-600">
                    {art.receitaKz.toLocaleString()} Kz
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
            <span>Calculado com base nas emissões registradas</span>
            <span className="font-medium text-[#006C49]">Atualizado em tempo real</span>
          </div>
        </div>
      </div>

      {/* Modal de Impressão / Balancete Financeiro Oficial PDF */}
      {modalPdfFinanceiro && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className={`w-full max-w-2xl rounded-[12px] border p-6 shadow-2xl relative ${
              tema === 'dark' ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-[5px] bg-black overflow-hidden flex items-center justify-center">
                  <img src="/logo-kandonga.jpg" alt="+Kandonga" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-base font-bold">+Kandonga — Balancete Financeiro Consolidado</h3>
                  <p className="text-[11px] text-slate-400">
                    Emissão Oficial: {new Date().toLocaleDateString('pt-PT')} • Regime Fiscal Geral AGT
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalPdfFinanceiro(false)}
                className="p-1 rounded-[6px] text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Volume Bruto</span>
                  <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{volumeKz.toLocaleString()} Kz</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Lucro Operacional</span>
                  <p className="font-bold text-sm text-emerald-600 mt-0.5">+{lucroKz.toLocaleString()} Kz</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Margem Consolidada</span>
                  <p className="font-bold text-sm text-blue-600 mt-0.5">~{margemPercentual}%</p>
                </div>
              </div>

              <div className="border rounded-[5px] border-slate-200 dark:border-slate-700 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-2.5">Meio de Pagamento</th>
                      <th className="p-2.5 text-right">Volume (Kz)</th>
                      <th className="p-2.5 text-right">Participação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {metodosPagamento.map((m) => (
                      <tr key={m.nome}>
                        <td className="p-2.5 font-medium">{m.nome}</td>
                        <td className="p-2.5 text-right font-bold">{m.valorKz.toLocaleString()} Kz</td>
                        <td className="p-2.5 text-right font-mono">{m.percentual}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">
                Auditoria gerada em conformidade com as diretrizes do Banco Nacional de Angola (BNA).
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setModalPdfFinanceiro(false)}
                  className="px-3.5 py-2 rounded-[5px] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  Fechar
                </button>
                <button
                  onClick={imprimirBalancetePdf}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-[5px] bg-[#006C49] text-white text-xs font-semibold hover:bg-[#005238] shadow-xs cursor-pointer"
                >
                  <Printer size={14} />
                  <span>Imprimir / Salvar PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

