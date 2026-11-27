/** @format */

import React from "react";
import {
  Store,
  TrendingUp,
  Users,
  Megaphone,
  ArrowUpRight,
  Package,
  AlertTriangle,
  Headphones,
  ShieldCheck,
  Server,
  Download,
  Plus,
  Send,
  CheckCircle2,
  ExternalLink,
  Phone,
  Layers,
  ChevronRight,
  Building2,
  CreditCard,
  ArrowRight,
} from "lucide-react";
import {
  MetricasGerais,
  LojaItem,
  ProdutoItem,
  BannerItem,
  AlertaItem,
  PedidoSuporteItem,
  DefinicoesSistema,
  TipoAba,
} from "../types";

interface PaginaVisaoGeralProps {
  tema: "light" | "dark";
  metricas: MetricasGerais | null;
  lojas: LojaItem[];
  produtos?: ProdutoItem[];
  banners?: BannerItem[];
  alertas?: AlertaItem[];
  pedidosSuporte?: PedidoSuporteItem[];
  definicoes?: DefinicoesSistema;
  setAbaAtiva: (aba: TipoAba) => void;
  onVerDetalhesLoja?: (loja: LojaItem) => void;
  onAbrirModalNovoAlerta?: () => void;
  onAbrirModalNovoBanner?: () => void;
  onGerarBackup?: () => void;
}

export const PaginaVisaoGeral: React.FC<PaginaVisaoGeralProps> = ({
  tema,
  metricas,
  lojas,
  produtos = [],
  banners = [],
  alertas = [],
  pedidosSuporte = [],
  definicoes,
  setAbaAtiva,
  onVerDetalhesLoja,
  onAbrirModalNovoAlerta,
  onAbrirModalNovoBanner,
  onGerarBackup,
}) => {
  const produtosCriticos = produtos.filter((p) => p.stockAtual <= 5);
  const bannersAtivos = banners.filter((b) => b.ativo);
  const suportePendentes = pedidosSuporte.filter((p) => p.status === "PENDENTE");

  const metricasSeguras = metricas || {
    lojas: {
      total: lojas.length,
      ativas: lojas.filter((l) => l.estado === "ATIVA").length,
      bloqueadas: lojas.filter((l) => l.estado === "BLOQUEADA").length,
    },
    utilizadores: {
      total: 0,
    },
    financeiro: {
      volumeTotalKz: 0,
      lucroTotalKz: 0,
      totalVendas: 0,
    },
    catalogo: {
      totalProdutos: produtos.length,
    },
  };

  const totalVolumeKz = metricasSeguras.financeiro.volumeTotalKz || 0;
  const totalLucroKz = metricasSeguras.financeiro.lucroTotalKz || 0;
  const taxaOperacao = lojas.length > 0
    ? Math.round((metricasSeguras.lojas.ativas / lojas.length) * 100)
    : 100;

  return (
    <div className="space-y-6">
      {/* 1. Banner Retangular de Boas-Vindas & Status Operacional do Ecossistema */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
          tema === "dark"
            ? "bg-emerald-950/30 border-emerald-900/60"
            : "bg-[#E8F5EE] border-[#C6E4D4]"
        }`}>
        <div className="flex items-start space-x-3.5">
          <div className="w-11 h-11 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Layers size={21} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Visão Geral & Indicadores do Ecossistema +Kandonga
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="inline-flex items-center text-emerald-700 dark:text-emerald-400 text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse mr-1.5" />
                SISTEMA OPERACIONAL
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl">
              Métricas consolidadas de desempenho, atividade das lojas, fluxo de faturação, saúde do catálogo e segurança em tempo real.
            </p>
          </div>
        </div>

        {/* Ações Rápidas de Topo */}
        <div className="flex items-center space-x-2 shrink-0">
          {onAbrirModalNovoAlerta && (
            <button
              onClick={onAbrirModalNovoAlerta}
              className="px-3 py-1.5 rounded-[5px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium flex items-center space-x-1.5 cursor-pointer transition-colors">
              <Send size={13} className="text-emerald-600" />
              <span>Novo Alerta</span>
            </button>
          )}

          {onAbrirModalNovoBanner && (
            <button
              onClick={onAbrirModalNovoBanner}
              className="px-3 py-1.5 rounded-[5px] bg-[#006C49] hover:bg-[#085a3f] text-white text-xs font-medium flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors">
              <Plus size={13} />
              <span>Novo Anúncio</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Grid de 4 Indicadores Estratégicos (Cards Finos de 10px) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Rede de Lojas */}
        <div
          onClick={() => setAbaAtiva("lojas")}
          className={`p-4 rounded-[5px] border cursor-pointer group transition-all hover:border-[#006C49]/40 ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs hover:shadow-sm"
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500 group-hover:text-[#006C49] transition-colors">
              Rede de Lojas
            </span>
            <Store size={16} className="text-[#006C49]" />
          </div>
          <div className="mt-2.5 flex items-baseline space-x-2">
            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {metricasSeguras.lojas.total}
            </span>
            <span className="text-[11px] text-slate-500">estabelecimentos</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-emerald-600 font-medium">
              {metricasSeguras.lojas.ativas} Ativas
            </span>
            <span className="text-rose-500 font-medium">
              {metricasSeguras.lojas.bloqueadas} Bloqueadas
            </span>
            <span className="text-[10px] text-slate-400">
              {taxaOperacao}% Operacional
            </span>
          </div>
        </div>

        {/* Card 2: Faturação & Volume Transacionado */}
        <div
          onClick={() => setAbaAtiva("relatorios")}
          className={`p-4 rounded-[5px] border cursor-pointer group transition-all hover:border-blue-500/40 ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs hover:shadow-sm"
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500 group-hover:text-blue-600 transition-colors">
              Volume Transacionado
            </span>
            <TrendingUp size={16} className="text-blue-500" />
          </div>
          <div className="mt-2.5 flex items-baseline space-x-1.5">
            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {totalVolumeKz.toLocaleString("pt-PT")}
            </span>
            <span className="text-xs font-semibold text-slate-400">Kz</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-slate-500">
              {metricasSeguras.financeiro.totalVendas} vendas
            </span>
            <span className="text-emerald-600 font-medium">
              +{totalLucroKz.toLocaleString("pt-PT")} Kz lucro
            </span>
          </div>
        </div>

        {/* Card 3: Inventário & Stock da Rede */}
        <div
          onClick={() => setAbaAtiva("catalogo")}
          className={`p-4 rounded-[5px] border cursor-pointer group transition-all hover:border-purple-500/40 ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs hover:shadow-sm"
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500 group-hover:text-purple-600 transition-colors">
              Artigos & Inventário
            </span>
            <Package size={16} className="text-purple-500" />
          </div>
          <div className="mt-2.5 flex items-baseline space-x-2">
            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {produtos.length || metricasSeguras.catalogo.totalProdutos}
            </span>
            <span className="text-[11px] text-slate-500">artigos registados</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <span className={`font-medium ${produtosCriticos.length > 0 ? "text-amber-600" : "text-slate-400"}`}>
              {produtosCriticos.length} em stock baixo
            </span>
            <span className="text-purple-600 font-medium text-[10px]">
              Supervisão Ativa
            </span>
          </div>
        </div>

        {/* Card 4: Suporte & Comunicação */}
        <div
          onClick={() => setAbaAtiva("suporte")}
          className={`p-4 rounded-[5px] border cursor-pointer group transition-all hover:border-amber-500/40 ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs hover:shadow-sm"
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500 group-hover:text-amber-600 transition-colors">
              Apoio & Comunicação
            </span>
            <Headphones size={16} className="text-amber-500" />
          </div>
          <div className="mt-2.5 flex items-baseline space-x-2">
            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {suportePendentes.length}
            </span>
            <span className="text-[11px] text-slate-500">chamados pendentes</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-emerald-600 font-medium">
              {bannersAtivos.length} Banners ativos
            </span>
            <span className="text-slate-400 text-[10px]">
              WhatsApp 24/7
            </span>
          </div>
        </div>
      </div>

      {/* 3. Bento Grid Modular Abaixo das Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        {/* Bento 1: Lojas Registadas no Ecossistema (Grande: 8 Colunas) */}
        <div
          className={`lg:col-span-8 p-5 rounded-[5px] border flex flex-col justify-between transition-all ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
                  <Building2 size={16} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Lojas Registadas no Ecossistema
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Monitorização de planos, proprietários e atividade
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAbaAtiva("lojas")}
                className="text-xs font-semibold text-[#006C49] hover:underline flex items-center space-x-1 cursor-pointer">
                <span>Gerir todas</span>
                <ArrowUpRight size={13} />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {lojas.slice(0, 4).map((loja) => (
                <div
                  key={loja.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 px-1 rounded-[5px] transition-colors">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {loja.nomeLoja}
                      </h4>
                      <span
                        className={`px-1.5 py-0.2 rounded-[4px] text-[9px] font-semibold ${
                          loja.plano === "PRO"
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                            : loja.plano === "EMPRESARIAL"
                              ? "bg-purple-500/10 text-purple-600 border border-purple-500/20"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}>
                        {loja.plano}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Proprietário: <strong className="text-slate-600 dark:text-slate-300 font-medium">{loja.proprietario.nome}</strong> • {loja.endereco}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2.5 shrink-0">
                    <a
                      href={`https://wa.me/${loja.telefone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center space-x-1 text-[11px] text-slate-500 hover:text-emerald-600 cursor-pointer"
                      title="Conversar por WhatsApp">
                      <Phone size={12} className="text-emerald-600" />
                      <span>{loja.telefone}</span>
                    </a>

                    <span
                      className={`px-2 py-0.5 rounded-[4px] text-[10px] font-medium ${
                        loja.estado === "ATIVA"
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                      }`}>
                      {loja.estado}
                    </span>

                    {onVerDetalhesLoja && (
                      <button
                        onClick={() => onVerDetalhesLoja(loja)}
                        className="px-2.5 py-1 rounded-[5px] border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                        Ficha
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bento 2: Diagnóstico da Infraestrutura & Estado da Rede (4 Colunas) */}
        <div
          className={`lg:col-span-4 p-5 rounded-[5px] border flex flex-col justify-between ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                <Server size={14} className="text-[#006C49]" />
                <span>Diagnóstico da Infraestrutura</span>
              </h3>
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-[4px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" />
                ONLINE
              </span>
            </div>

            <div className="space-y-2.5 pt-3 text-[11px]">
              <div className="flex items-center justify-between p-2 rounded-[5px] bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-500">PostgreSQL (Base de Dados)</span>
                <span className="text-emerald-600 font-semibold flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1" />
                  Conectado (12ms)
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-[5px] bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-500">API REST Backend</span>
                <span className="text-emerald-600 font-semibold flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1" />
                  Porta 5000 Ativa
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-[5px] bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-500">Versão Mínima da App</span>
                <span className="font-mono text-slate-700 dark:text-slate-300 font-medium">
                  {definicoes?.versaoMinimaApp || "v1.0.0"}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-[5px] bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-500">Modo de Manutenção</span>
                <span className={`font-semibold ${definicoes?.modoManutencao ? "text-rose-600" : "text-emerald-600"}`}>
                  {definicoes?.modoManutencao ? "Ativo (Bloqueio)" : "Desativado (Normal)"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bento 3: Ações Rápidas de Gestão Executiva (4 Colunas) */}
        <div
          className={`lg:col-span-4 p-5 rounded-[5px] border flex flex-col justify-between space-y-3 ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-1.5">
              <Plus size={14} className="text-[#006C49]" />
              <span>Ações Rápidas de Gestão</span>
            </h3>

            <div className="space-y-2 pt-3">
              <button
                onClick={() => onAbrirModalNovoAlerta && onAbrirModalNovoAlerta()}
                className="w-full p-2.5 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer transition-colors">
                <div className="flex items-center space-x-2">
                  <Send size={14} className="text-[#006C49]" />
                  <span>Transmitir Comunicado</span>
                </div>
                <ChevronRight size={13} className="text-slate-400" />
              </button>

              <button
                onClick={() => onAbrirModalNovoBanner && onAbrirModalNovoBanner()}
                className="w-full p-2.5 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer transition-colors">
                <div className="flex items-center space-x-2">
                  <Megaphone size={14} className="text-amber-500" />
                  <span>Cadastrar Banner de Anúncio</span>
                </div>
                <ChevronRight size={13} className="text-slate-400" />
              </button>

              <button
                onClick={() => onGerarBackup && onGerarBackup()}
                className="w-full p-2.5 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer transition-colors">
                <div className="flex items-center space-x-2">
                  <Download size={14} className="text-blue-500" />
                  <span>Descarregar Backup da Base</span>
                </div>
                <ChevronRight size={13} className="text-slate-400" />
              </button>

              <button
                onClick={() => setAbaAtiva("pagamentos")}
                className="w-full p-2.5 rounded-[5px] bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-between text-xs font-semibold text-emerald-800 dark:text-emerald-300 cursor-pointer transition-colors">
                <div className="flex items-center space-x-2">
                  <CreditCard size={14} className="text-[#006C49]" />
                  <span>Gestão de Pagamentos & Comprovativos</span>
                </div>
                <ArrowRight size={13} className="text-[#006C49]" />
              </button>
            </div>
          </div>
        </div>

        {/* Bento 4: Desempenho Comercial & Supervisão de Stock (8 Colunas) */}
        <div
          className={`lg:col-span-8 p-5 rounded-[5px] border flex flex-col justify-between ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-[5px] bg-purple-500/10 text-purple-600 flex items-center justify-center">
                  <Package size={16} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Desempenho Comercial & Supervisão de Stock
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Produtos movimentados e alertas de rotura imediata
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAbaAtiva("catalogo")}
                className="text-xs font-semibold text-[#006C49] hover:underline flex items-center space-x-1 cursor-pointer">
                <span>Ver catálogo global</span>
                <ChevronRight size={13} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-3">
              {produtos.slice(0, 4).map((p) => {
                const isCritico = p.stockAtual <= 5;
                const maxStock = Math.max(30, p.stockAtual * 1.5);
                const percentagem = Math.min(100, Math.round((p.stockAtual / maxStock) * 100));

                return (
                  <div
                    key={p.id}
                    className="p-3 rounded-[5px] border border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-800/20 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {p.nome}
                        </h4>
                        <span className="text-[10px] text-slate-400">
                          {p.lojaNome} • {p.categoria}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {p.precoVenda.toLocaleString("pt-PT")} Kz
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[10px] mb-1">
                        <span className="text-slate-500">
                          Stock: <strong>{p.stockAtual} un</strong>
                        </span>
                        {isCritico ? (
                          <span className="text-amber-600 font-semibold flex items-center space-x-1">
                            <AlertTriangle size={10} />
                            <span>Reposição urgente</span>
                          </span>
                        ) : (
                          <span className="text-emerald-600 font-medium">Estável</span>
                        )}
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isCritico ? "bg-amber-500" : "bg-[#006C49]"
                          }`}
                          style={{ width: `${percentagem}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bento 5: Feed de Auditoria & Segurança em Tempo Real (12 Colunas) */}
        <div
          className={`lg:col-span-12 p-5 rounded-[5px] border ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 shadow-xs"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
                <ShieldCheck size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Auditoria & Segurança em Tempo Real (Audit Trail)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Registo imutável de intervenções administrativas na rede
                </p>
              </div>
            </div>
            <button
              onClick={() => setAbaAtiva("auditoria")}
              className="text-xs font-semibold text-[#006C49] hover:underline cursor-pointer flex items-center space-x-1">
              <span>Histórico completo</span>
              <ArrowUpRight size={13} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(metricas?.auditoria || []).length === 0 ? (
              <div className="md:col-span-3 py-6 text-center text-xs text-slate-400">
                A aguardar eventos de auditoria do servidor...
              </div>
            ) : (
              (metricas?.auditoria || []).slice(0, 3).map((aud) => (
                <div
                  key={aud.id}
                  className="p-3 rounded-[5px] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-xs flex flex-col justify-between space-y-2">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 text-[10px] px-2 py-0.5 rounded-[4px] bg-slate-200/60 dark:bg-slate-700/60">
                        {aud.acao}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(aud.dataCriacao).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {aud.detalhes}
                    </p>
                  </div>
                  <p className="text-[10px] text-emerald-600 font-medium pt-1 border-t border-slate-200/40 dark:border-slate-700/40">
                    Responsável: {aud.adminNome}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
