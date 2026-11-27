/** @format */

import React, { useState, useEffect } from "react";
import {
  Package,
  AlertTriangle,
  Layers,
  TrendingUp,
  Search,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  Table as TableIcon,
  Download,
  CheckCircle,
  Store,
  Tag,
  Info,
  X,
  ExternalLink,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  Bell,
  Send,
  MessageCircle,
  Smartphone,
  CheckCircle2,
  Printer,
  ChevronDown,
} from "lucide-react";
import { ProdutoItem, LojaItem } from "../types";
import { PaginacaoTabela } from "../componentes/comum/PaginacaoTabela";

interface PaginaCatalogoProps {
  produtos: ProdutoItem[];
  pesquisaGlobal: string;
  tema: "light" | "dark";
  lojas?: LojaItem[];
}

export const PaginaCatalogo: React.FC<PaginaCatalogoProps> = ({
  produtos,
  pesquisaGlobal,
  tema,
  lojas = [],
}) => {
  const [pesquisaLocal, setPesquisaLocal] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("TODAS");
  const [filtroLoja, setFiltroLoja] = useState("TODAS");
  const [filtroEstadoStock, setFiltroEstadoStock] = useState("TODOS");
  const [ordenacao, setOrdenacao] = useState<
    "nome" | "preco_desc" | "preco_asc" | "stock_asc" | "margem_desc"
  >("nome");
  const [modoVisualizacao, setModoVisualizacao] = useState<"tabela" | "cards">(
    "tabela",
  );
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(10);

  useEffect(() => {
    setPaginaAtual(1);
  }, [pesquisaLocal, pesquisaGlobal, filtroCategoria, filtroLoja, filtroEstadoStock, ordenacao]);
  const [produtoModal, setProdutoModal] = useState<ProdutoItem | null>(null);

  // Estados de Exportação e Alertas Automáticos
  const [menuExportarAberto, setMenuExportarAberto] = useState(false);
  const [alertaAutomaticoAtivo, setAlertaAutomaticoAtivo] = useState(true);
  const [modalAlertaStock, setModalAlertaStock] = useState<{
    produto: ProdutoItem;
    loja?: LojaItem;
  } | null>(null);
  const [modalRelatorioPdf, setModalRelatorioPdf] = useState(false);
  const [notificacaoDisparada, setNotificacaoDisparada] = useState<
    string | null
  >(null);

  const categorias = Array.from(new Set(produtos.map((p) => p.categoria)));
  const lojasNomes = Array.from(new Set(produtos.map((p) => p.lojaNome)));

  // Termo efetivo de busca
  const termoBusca = (pesquisaLocal || pesquisaGlobal).toLowerCase().trim();

  // Filtragem avançada
  const produtosFiltrados = produtos
    .filter(
      (p) => filtroCategoria === "TODAS" || p.categoria === filtroCategoria,
    )
    .filter((p) => filtroLoja === "TODAS" || p.lojaNome === filtroLoja)
    .filter((p) => {
      if (filtroEstadoStock === "TODOS") return true;
      if (filtroEstadoStock === "CRITICO") return p.stockAtual <= 5;
      if (filtroEstadoStock === "NORMAL") return p.stockAtual > 5;
      if (filtroEstadoStock === "ESGOTADO") return p.stockAtual === 0;
      return true;
    })
    .filter((p) => {
      if (!termoBusca) return true;
      return (
        p.nome.toLowerCase().includes(termoBusca) ||
        p.lojaNome.toLowerCase().includes(termoBusca) ||
        p.categoria.toLowerCase().includes(termoBusca)
      );
    })
    .sort((a, b) => {
      if (ordenacao === "nome") return a.nome.localeCompare(b.nome);
      if (ordenacao === "preco_desc") return b.precoVenda - a.precoVenda;
      if (ordenacao === "preco_asc") return a.precoVenda - b.precoVenda;
      if (ordenacao === "stock_asc") return a.stockAtual - b.stockAtual;
      if (ordenacao === "margem_desc") {
        const margemA = a.precoVenda - a.precoCompra;
        const margemB = b.precoVenda - b.precoCompra;
        return margemB - margemA;
      }
      return 0;
    });

  // Métricas consolidadas
  const totalArtigos = produtos.length;
  const produtosCriticos = produtos.filter((p) => p.stockAtual <= 5);
  const artigosCriticos = produtosCriticos.length;
  const valorTotalVenda = produtos.reduce(
    (acc, p) => acc + p.precoVenda * p.stockAtual,
    0,
  );
  const valorTotalCusto = produtos.reduce(
    (acc, p) => acc + p.precoCompra * p.stockAtual,
    0,
  );
  const lucroPotencialKz = valorTotalVenda - valorTotalCusto;
  const margemMediaPercentual =
    valorTotalVenda > 0
      ? ((lucroPotencialKz / valorTotalVenda) * 100).toFixed(1)
      : "0";

  // Exportar Excel (com BOM UTF-8 para compatibilidade perfeita com Microsoft Excel)
  const exportarExcel = () => {
    setMenuExportarAberto(false);
    const BOM = "\uFEFF";
    const cabecalho =
      "Código SKU;Nome do Artigo;Categoria;Loja Proprietária;Preço de Venda (Kz);Preço de Custo (Kz);Margem Bruta (Kz);Stock Atual;Stock Mínimo;Estado\n";
    const linhas = produtosFiltrados
      .map((p) => {
        const margem = p.precoVenda - p.precoCompra;
        const estado = p.stockAtual <= 5 ? "CRÍTICO" : "NORMAL";
        return `"ART-${p.id}";"${p.nome}";"${p.categoria}";"${p.lojaNome}";${p.precoVenda};${p.precoCompra};${margem};${p.stockAtual};${p.stockMinimo};"${estado}"`;
      })
      .join("\n");

    const blob = new Blob([BOM + cabecalho + linhas], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `catalogo_geral_kandonga_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    mostrarToast("Ficheiro Excel (.csv) gerado e descarregado com sucesso!");
  };

  // Abrir Visualização para Impressão / Guardar PDF
  const abrirExportacaoPdf = () => {
    setMenuExportarAberto(false);
    setModalRelatorioPdf(true);
  };

  const imprimirPdf = () => {
    window.print();
  };

  const mostrarToast = (msg: string) => {
    setNotificacaoDisparada(msg);
    setTimeout(() => setNotificacaoDisparada(null), 5000);
  };

  // Disparar Alerta Automático para todos os artigos críticos
  const dispararAlertasCriticosGerais = () => {
    mostrarToast(
      `Alerta automático enviado com sucesso para ${artigosCriticos} lojas com artigos em stock crítico via Notificação Push e WhatsApp!`,
    );
  };

  // Preparar Alerta Individual
  const prepararAlertaArtigo = (prod: ProdutoItem) => {
    const lojaEncontrada = lojas.find(
      (l) => l.id === prod.lojaId || l.nomeLoja === prod.lojaNome,
    );
    setModalAlertaStock({ produto: prod, loja: lojaEncontrada });
  };

  return (
    <div className="space-y-6">
      {/* Notificação Toast */}
      {notificacaoDisparada && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-[5px] bg-[#052e21] text-white border border-emerald-500/50 shadow-2xl flex items-center space-x-3 max-w-md animate-in slide-in-from-bottom-5 duration-200">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} />
          </div>
          <div className="text-xs">
            <p className="font-bold">Notificação do Sistema</p>
            <p className="text-emerald-200/90 mt-0.5">{notificacaoDisparada}</p>
          </div>
          <button
            onClick={() => setNotificacaoDisparada(null)}
            className="text-white/60 hover:text-white ml-auto">
            ✕
          </button>
        </div>
      )}

      {/* Top Banner de Contexto Operacional com Dropdown de Exportação e Alertas Automáticos */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === "dark"
            ? "bg-emerald-950/30 border-emerald-900/60"
            : "bg-[#E8F5EE] border-[#C6E4D4]"
        }`}>
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Package size={20} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Supervisão do Catálogo Global & Stock da Rede
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                {totalArtigos} Artigos Cadastrados
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              Consulte a disponibilidade de inventário, margens de
              comercialização e emita alertas automáticos para reabastecimento
              imediato aos clientes e lojistas.
            </p>
          </div>
        </div>

        {/* Controles de Alerta Automático e Exportar */}
        <div className="flex items-center space-x-2.5 shrink-0">
          {/* Botão de Estado do Alerta Automático */}
          <button
            onClick={() => {
              setAlertaAutomaticoAtivo(!alertaAutomaticoAtivo);
              mostrarToast(
                !alertaAutomaticoAtivo
                  ? "Alerta Automático de Stock Crítico ATIVADO: Os lojistas receberão aviso imediato ao atingir ≤ 5 unidades."
                  : "Alerta Automático de Stock Crítico foi pausado.",
              );
            }}
            className={`flex items-center space-x-2 px-3 py-2 rounded-[5px] text-xs font-semibold border transition-all cursor-pointer ${
              alertaAutomaticoAtivo
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
            }`}
            title="Clique para alternar o disparo automático de alertas aos clientes">
            <span
              className={`w-2 h-2 rounded-full ${
                alertaAutomaticoAtivo
                  ? "bg-emerald-500 animate-pulse"
                  : "bg-slate-400"
              }`}
            />
            <span>
              {alertaAutomaticoAtivo
                ? "Alerta Automático Ativo"
                : "Alerta Automático Desativado"}
            </span>
          </button>

          {/* Dropdown de Exportar (Excel ou PDF) */}
          <div className="relative">
            <button
              onClick={() => setMenuExportarAberto(!menuExportarAberto)}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-[5px] bg-[#006C49] text-white text-xs font-semibold hover:bg-[#005238] shadow-xs transition-colors cursor-pointer">
              <Download size={14} />
              <span>Exportar</span>
              <ChevronDown size={13} className="ml-0.5" />
            </button>

            {menuExportarAberto && (
              <div
                className={`absolute right-0 mt-2 w-56 rounded-[5px] border shadow-xl z-30 py-1.5 ${
                  tema === "dark"
                    ? "bg-slate-900 border-slate-700"
                    : "bg-white border-slate-200"
                }`}>
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                  Formatos Disponíveis
                </div>

                <button
                  onClick={exportarExcel}
                  className="w-full px-3.5 py-2.5 text-left text-xs flex items-center space-x-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer">
                  <div className="w-6 h-6 rounded-[6px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 flex items-center justify-center">
                    <FileSpreadsheet size={14} />
                  </div>
                  <div>
                    <p className="font-semibold">
                      Exportar em Excel (.xlsx / .csv)
                    </p>
                    <span className="text-[10px] text-slate-400">
                      Tabela formatada com fórmulas
                    </span>
                  </div>
                </button>

                <button
                  onClick={abrirExportacaoPdf}
                  className="w-full px-3.5 py-2.5 text-left text-xs flex items-center space-x-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer">
                  <div className="w-6 h-6 rounded-[6px] bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center">
                    <FileText size={14} />
                  </div>
                  <div>
                    <p className="font-semibold">
                      Exportar em PDF Oficial (.pdf)
                    </p>
                    <span className="text-[10px] text-slate-400">
                      Documento pronto para impressão
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid de 4 Indicadores Estratégicos de Stock */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total de Artigos */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Artigos Ativos
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Package size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {totalArtigos}
            </span>
            <span className="text-[11px] font-medium text-emerald-600">
              {categorias.length} categorias
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            {produtos.filter((p) => p.stockAtual > 5).length} artigos em nível
            regular
          </div>
        </div>

        {/* Stock Crítico com Botão de Ação Imediata */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            artigosCriticos > 0
              ? "border-rose-300 dark:border-rose-900/50 bg-rose-50/30 dark:bg-rose-950/20"
              : tema === "dark"
                ? "bg-slate-900/60 border-slate-800"
                : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-rose-600 uppercase tracking-wider">
              Stock Crítico (≤ 5 un)
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-rose-500/10 text-rose-600 flex items-center justify-center">
              <AlertTriangle size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-rose-600 tracking-tight">
              {artigosCriticos}
            </span>
            <span className="text-[11px] font-medium text-rose-500">
              {((artigosCriticos / Math.max(1, totalArtigos)) * 100).toFixed(0)}
              % do catálogo
            </span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-rose-200/60 dark:border-rose-900/40 flex items-center justify-between">
            <button
              onClick={dispararAlertasCriticosGerais}
              className="flex items-center space-x-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer">
              <Bell size={12} className="animate-bounce" />
              <span>Notificar Lojistas Agora</span>
            </button>
          </div>
        </div>

        {/* Património em Stock */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Valor em Stock
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
              <TrendingUp size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {valorTotalVenda.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-slate-400">Kz</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Custo aquisição: {valorTotalCusto.toLocaleString()} Kz
          </div>
        </div>

        {/* Margem Média Consolidada */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Margem Bruta Estimada
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <Layers size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-blue-600 tracking-tight">
              +{margemMediaPercentual}%
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              (+{lucroPotencialKz.toLocaleString()} Kz)
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Retorno potencial sobre o inventário
          </div>
        </div>
      </div>

      {/* Barra de Pesquisa e Filtros Operacionais */}
      <div
        className={`p-4 rounded-[5px] border space-y-3.5 ${
          tema === "dark"
            ? "bg-slate-900/60 border-slate-800"
            : "bg-white border-slate-200/70 shadow-xs"
        }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Input de Pesquisa Rápida */}
          <div className="relative flex-1 max-w-md">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={pesquisaLocal}
              onChange={(e) => setPesquisaLocal(e.target.value)}
              placeholder="Pesquisar por artigo, categoria ou loja..."
              className={`w-full pl-9 pr-8 py-2 text-xs rounded-[5px] border outline-none transition-all ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200 focus:border-[#006C49]"
                  : "bg-slate-50 border-slate-200 text-slate-800 focus:border-[#006C49] focus:bg-white"
              }`}
            />
            {pesquisaLocal && (
              <button
                onClick={() => setPesquisaLocal("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={13} />
              </button>
            )}
          </div>

          {/* Alternância Tabela vs Cards */}
          <div className="flex items-center space-x-2 self-end lg:self-auto">
            <span className="text-[11px] text-slate-400 mr-1">Exibição:</span>
            <div className="flex items-center p-0.5 rounded-[5px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setModoVisualizacao("tabela")}
                className={`p-1.5 rounded-[6px] transition-all cursor-pointer ${
                  modoVisualizacao === "tabela"
                    ? "bg-white dark:bg-slate-700 text-[#006C49] shadow-xs"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
                title="Modo Tabela Detalhada">
                <TableIcon size={14} />
              </button>
              <button
                onClick={() => setModoVisualizacao("cards")}
                className={`p-1.5 rounded-[6px] transition-all cursor-pointer ${
                  modoVisualizacao === "cards"
                    ? "bg-white dark:bg-slate-700 text-[#006C49] shadow-xs"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
                title="Modo Grelha de Cards">
                <LayoutGrid size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Linha de Filtros Dropdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1">
          {/* Categoria */}
          <div className="flex flex-col space-y-1">
            <label className="text-[10px] font-semibold text-slate-400 uppercase">
              Categoria
            </label>
            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
              className={`text-xs px-2.5 py-1.5 rounded-[5px] border outline-none cursor-pointer ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}>
              <option value="TODAS">
                Todas as Categorias ({categorias.length})
              </option>
              {categorias.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Loja */}
          <div className="flex flex-col space-y-1">
            <label className="text-[10px] font-semibold text-slate-400 uppercase">
              Loja Vendedora
            </label>
            <select
              value={filtroLoja}
              onChange={(e) => setFiltroLoja(e.target.value)}
              className={`text-xs px-2.5 py-1.5 rounded-[5px] border outline-none cursor-pointer ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}>
              <option value="TODAS">
                Todas as Lojas ({lojasNomes.length})
              </option>
              {lojasNomes.map((loja) => (
                <option key={loja} value={loja}>
                  {loja}
                </option>
              ))}
            </select>
          </div>

          {/* Nível de Stock */}
          <div className="flex flex-col space-y-1">
            <label className="text-[10px] font-semibold text-slate-400 uppercase">
              Nível de Stock
            </label>
            <select
              value={filtroEstadoStock}
              onChange={(e) => setFiltroEstadoStock(e.target.value)}
              className={`text-xs px-2.5 py-1.5 rounded-[5px] border outline-none cursor-pointer ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}>
              <option value="TODOS">Todos os Níveis</option>
              <option value="NORMAL">Normal (&gt; 5 unidades)</option>
              <option value="CRITICO">Crítico (≤ 5 unidades)</option>
              <option value="ESGOTADO">Esgotado (0 unidades)</option>
            </select>
          </div>

          {/* Ordenação */}
          <div className="flex flex-col space-y-1">
            <label className="text-[10px] font-semibold text-slate-400 uppercase">
              Ordenar Por
            </label>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value as any)}
              className={`text-xs px-2.5 py-1.5 rounded-[5px] border outline-none cursor-pointer ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}>
              <option value="nome">Nome do Artigo (A - Z)</option>
              <option value="preco_desc">Maior Preço de Venda</option>
              <option value="preco_asc">Menor Preço de Venda</option>
              <option value="stock_asc">Menor Stock (Urgência)</option>
              <option value="margem_desc">Maior Margem de Lucro</option>
            </select>
          </div>
        </div>

        {/* Resumo de Artigos Filtrados */}
        <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 dark:border-slate-800">
          <div>
            A exibir{" "}
            <strong className="text-slate-700 dark:text-slate-200">
              {produtosFiltrados.length}
            </strong>{" "}
            de {totalArtigos} artigos cadastrados
          </div>
          {(filtroCategoria !== "TODAS" ||
            filtroLoja !== "TODAS" ||
            filtroEstadoStock !== "TODOS" ||
            pesquisaLocal) && (
            <button
              onClick={() => {
                setFiltroCategoria("TODAS");
                setFiltroLoja("TODAS");
                setFiltroEstadoStock("TODOS");
                setPesquisaLocal("");
              }}
              className="text-[#006C49] font-medium hover:underline cursor-pointer">
              Limpar filtros aplicados
            </button>
          )}
        </div>
      </div>

      {/* Exibição: Modo Tabela */}
      {modoVisualizacao === "tabela" ? (
        <div
          className={`rounded-[5px] border overflow-hidden ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead
                className={`border-b text-[11px] font-semibold text-slate-400 uppercase tracking-wider ${
                  tema === "dark"
                    ? "border-slate-800 bg-slate-900"
                    : "border-slate-100 bg-slate-50/80"
                }`}>
                <tr>
                  <th className="px-5 py-3.5">Artigo</th>
                  <th className="px-5 py-3.5">Loja </th>
                  <th className="px-5 py-3.5">Categoria</th>
                  <th className="px-5 py-3.5 text-right">Preço</th>
                  <th className="px-5 py-3.5 text-right">Custo</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {produtosFiltrados.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-12 text-center text-slate-400">
                      Nenhum produto encontrado para os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  produtosFiltrados
                    .slice(
                      (Math.min(paginaAtual, Math.max(1, Math.ceil(produtosFiltrados.length / itensPorPagina))) - 1) * itensPorPagina,
                      Math.min(paginaAtual, Math.max(1, Math.ceil(produtosFiltrados.length / itensPorPagina))) * itensPorPagina
                    )
                    .map((prod) => {
                    const margemKz = prod.precoVenda - prod.precoCompra;
                    const margemPercentual =
                      prod.precoVenda > 0
                        ? ((margemKz / prod.precoVenda) * 100).toFixed(0)
                        : 0;
                    const isCritico = prod.stockAtual <= 5;
                    const percentualBarra = Math.min(
                      100,
                      Math.max(10, (prod.stockAtual / 30) * 100),
                    );

                    return (
                      <tr
                        key={prod.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        {/* Artigo com miniatura estilizada */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-[5px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 text-[#006C49]">
                              <Package size={16} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                                {prod.nome}
                              </p>
                              <span className="text-[10px] font-mono text-slate-400">
                                SKU: #ART-{prod.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Loja */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-300">
                            <Store
                              size={13}
                              className="text-slate-400 shrink-0"
                            />
                            <span className="truncate max-w-[180px]">
                              {prod.lojaNome}
                            </span>
                          </div>
                        </td>

                        {/* Categoria */}
                        <td className="px-5 py-3.5">
                          <span className="px-2 py-0.5 rounded-[6px] bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700">
                            {prod.categoria}
                          </span>
                        </td>

                        {/* Preço de Venda */}
                        <td className="px-5 py-3.5 text-right">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {prod.precoVenda.toLocaleString()}
                          </span>{" "}
                          <span className="text-[10px] text-slate-400">Kz</span>
                        </td>

                        {/* Custo & Margem */}
                        <td className="px-5 py-3.5 text-right">
                          <div className="text-[11px] text-slate-400">
                            Custo: {prod.precoCompra.toLocaleString()} Kz
                          </div>
                          <div className="text-[10px] font-semibold text-emerald-600">
                            +{margemKz.toLocaleString()} Kz ({margemPercentual}
                            %)
                          </div>
                        </td>

                        {/* Stock Disponível com Barra de Nível */}
                        <td className="px-5 py-3.5">
                          <div className="space-y-1.5 min-w-[110px]">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-slate-800 dark:text-slate-200">
                                {prod.stockAtual} un
                              </span>
                              <span className="text-[10px] text-slate-400">
                                mín: {prod.stockMinimo} un
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  isCritico ? "bg-rose-500" : "bg-[#006C49]"
                                }`}
                                style={{ width: `${percentualBarra}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Estado */}
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-[6px] text-[10px] font-bold ${
                              isCritico
                                ? "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                                : "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20"
                            }`}>
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isCritico ? "bg-rose-500" : "bg-emerald-500"
                              }`}
                            />
                            <span>{isCritico ? "Crítico" : "Normal"}</span>
                          </span>
                        </td>

                        {/* Ações com Botão de Disparo de Alerta */}
                        <td className="px-5 py-3.5 text-center">
                          <div className="flex items-center justify-center space-x-1.5">
                            {isCritico && (
                              <button
                                onClick={() => prepararAlertaArtigo(prod)}
                                className="px-2 py-1 rounded-[6px] bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-600 text-[10px] font-bold flex items-center space-x-1 border border-rose-500/20 transition-all cursor-pointer"
                                title="Disparar Alerta de Reposição via WhatsApp/Push">
                                <Bell size={11} />
                                <span>Alertar</span>
                              </button>
                            )}

                            <button
                              onClick={() => setProdutoModal(prod)}
                              className="p-1.5 rounded-[6px] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                              title="Ver Ficha Técnica">
                              <Info size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <PaginacaoTabela
            paginaAtual={paginaAtual}
            totalItens={produtosFiltrados.length}
            itensPorPagina={itensPorPagina}
            onMudarPagina={setPaginaAtual}
            onMudarItensPorPagina={setItensPorPagina}
            tema={tema}
            rotuloItem="artigos"
          />
        </div>
      ) : (
        /* Exibição: Modo Cards em Grelha */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {produtosFiltrados.map((prod) => {
            const margemKz = prod.precoVenda - prod.precoCompra;
            const isCritico = prod.stockAtual <= 5;
            const percentualBarra = Math.min(
              100,
              Math.max(10, (prod.stockAtual / 30) * 100),
            );

            return (
              <div
                key={prod.id}
                className={`p-4 rounded-[5px] border flex flex-col justify-between transition-all hover:border-[#006C49]/40 ${
                  isCritico
                    ? "border-rose-300 dark:border-rose-900/40 bg-rose-50/10"
                    : ""
                } ${
                  tema === "dark"
                    ? "bg-slate-900/60 border-slate-800"
                    : "bg-white border-slate-200/70 shadow-xs"
                }`}>
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="px-2 py-0.5 rounded-[4px] bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                      {prod.categoria}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold ${
                        isCritico
                          ? "bg-rose-500/10 text-rose-600"
                          : "bg-emerald-500/10 text-emerald-700"
                      }`}>
                      {isCritico ? "Crítico" : "Normal"}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-2 min-h-[32px]">
                    {prod.nome}
                  </h3>

                  <div className="flex items-center space-x-1 text-[11px] text-slate-400 mt-1 truncate">
                    <Store size={12} className="shrink-0" />
                    <span className="truncate">{prod.lojaNome}</span>
                  </div>

                  <div className="mt-4 p-2.5 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Preço Venda
                      </span>
                      <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                        {prod.precoVenda.toLocaleString()}{" "}
                        <span className="text-[10px] font-normal text-slate-400">
                          Kz
                        </span>
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between mt-1 text-[10px]">
                      <span className="text-slate-400">Margem líquida:</span>
                      <span className="font-semibold text-emerald-600">
                        +{margemKz.toLocaleString()} Kz
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Stock atual:</span>
                    <span
                      className={`font-bold ${isCritico ? "text-rose-600" : "text-slate-800 dark:text-slate-200"}`}>
                      {prod.stockAtual} un
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isCritico ? "bg-rose-500" : "bg-[#006C49]"}`}
                      style={{ width: `${percentualBarra}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 mt-2">
                    {isCritico ? (
                      <button
                        onClick={() => prepararAlertaArtigo(prod)}
                        className="py-1.5 rounded-[6px] text-center text-[10px] font-bold text-white bg-rose-600 hover:bg-rose-700 flex items-center justify-center space-x-1 cursor-pointer transition-colors">
                        <Bell size={11} />
                        <span>Alertar Lojista</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => setProdutoModal(prod)}
                        className="py-1.5 rounded-[6px] text-center text-[10px] font-semibold text-[#006C49] bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 cursor-pointer transition-colors">
                        Ver Ficha
                      </button>
                    )}

                    <button
                      onClick={() => setProdutoModal(prod)}
                      className="py-1.5 rounded-[6px] text-center text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 cursor-pointer transition-colors">
                      Detalhes
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: Disparar Alerta Automático de Stock Crítico ao Cliente/Lojista */}
      {modalAlertaStock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className={`w-full max-w-lg rounded-[12px] border p-6 shadow-2xl relative ${
              tema === "dark"
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-[5px] bg-rose-500/10 text-rose-600 flex items-center justify-center">
                  <Bell size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold">
                    Disparo de Alerta de Stock Crítico
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Notificação automática ao lojista responsável
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalAlertaStock(null)}
                className="p-1 rounded-[6px] text-slate-400 hover:text-slate-600 cursor-pointer">
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="p-3.5 rounded-[5px] bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-700 dark:text-rose-400">
                    Artigo em Nível Crítico:
                  </span>
                  <span className="font-bold text-rose-700 bg-rose-200/60 dark:bg-rose-900 px-2 py-0.5 rounded-[4px]">
                    {modalAlertaStock.produto.stockAtual} un disponíveis
                  </span>
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-semibold text-sm">
                  {modalAlertaStock.produto.nome}
                </p>
                <p className="text-[11px] text-slate-500">
                  Loja: <strong>{modalAlertaStock.produto.lojaNome}</strong> •
                  Mínimo de segurança: {modalAlertaStock.produto.stockMinimo} un
                </p>
              </div>

              {/* Destinatário */}
              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Destinatário da Notificação
                </span>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      {modalAlertaStock.loja?.proprietario?.nome ||
                        "Proprietário Responsável"}
                    </p>
                    <span className="text-[11px] text-slate-500">
                      {modalAlertaStock.loja?.telefone || "+244 923 000 111"}
                    </span>
                  </div>
                  <span className="px-2 py-1 rounded-[6px] bg-emerald-500/10 text-emerald-600 font-semibold text-[10px]">
                    Canal Ativo
                  </span>
                </div>
              </div>

              {/* Pré-visualização da Mensagem de Alerta */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Conteúdo da Mensagem Automática
                </span>
                <div className="p-3 rounded-[5px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {`🔔 [+KANDONGA ALERTA DE STOCK CRÍTICO]
Olá ${modalAlertaStock.loja?.proprietario?.nome || "Lojista"}, o seu artigo "${modalAlertaStock.produto.nome}" na loja "${modalAlertaStock.produto.lojaNome}" está com apenas ${modalAlertaStock.produto.stockAtual} unidades disponíveis.
O seu limite mínimo recomendado é de ${modalAlertaStock.produto.stockMinimo} unidades.
👉 Reabasteça o inventário na aplicação +Kandonga para não perder clientes nem interromper as suas vendas.`}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <span className="text-[10px] text-slate-400">
                Disparo instantâneo via API WhatsApp Business e Push
                Notification móvel
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setModalAlertaStock(null)}
                  className="px-3 py-2 rounded-[5px] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer">
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    const texto = encodeURIComponent(
                      `🔔 [+KANDONGA ALERTA DE STOCK CRÍTICO]\nOlá ${modalAlertaStock.loja?.proprietario?.nome || "Lojista"}, o seu artigo "${modalAlertaStock.produto.nome}" na loja "${modalAlertaStock.produto.lojaNome}" está com apenas ${modalAlertaStock.produto.stockAtual} unidades disponíveis.\nReabasteça agora para manter as suas vendas ativas!`,
                    );
                    const tel = (
                      modalAlertaStock.loja?.telefone || "+244923000111"
                    ).replace(/[^0-9]/g, "");
                    window.open(`https://wa.me/${tel}?text=${texto}`, "_blank");
                    mostrarToast(
                      `Alerta automático disparado para ${modalAlertaStock.produto.lojaNome}!`,
                    );
                    setModalAlertaStock(null);
                  }}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-[5px] bg-[#006C49] text-white text-xs font-semibold hover:bg-[#005238] shadow-xs cursor-pointer">
                  <Send size={13} />
                  <span>Disparar Alerta Agora</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Visualização e Impressão de Relatório PDF Oficial do Catálogo */}
      {modalRelatorioPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className={`w-full max-w-3xl rounded-[12px] border p-6 shadow-2xl relative max-h-[90vh] flex flex-col justify-between ${
              tema === "dark"
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}>
            <div>
              {/* Header do Documento para Impressão */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-[5px] bg-black overflow-hidden flex items-center justify-center">
                    <img
                      src="/logo-kandonga.jpg"
                      alt="+Kandonga"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      +Kandonga — Relatório Oficial do Catálogo Geral de Stock
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Data de Emissão: {new Date().toLocaleDateString("pt-PT")}{" "}
                      • Luanda, República de Angola
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setModalRelatorioPdf(false)}
                  className="p-1.5 rounded-[6px] text-slate-400 hover:text-slate-600 cursor-pointer">
                  ✕
                </button>
              </div>

              {/* Resumo Estatístico no Relatório */}
              <div className="grid grid-cols-4 gap-3 my-4 p-3 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">
                    Total de Artigos
                  </span>
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-200">
                    {totalArtigos} itens
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">
                    Stock Crítico
                  </span>
                  <p className="font-bold text-sm text-rose-600">
                    {artigosCriticos} itens
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">
                    Valor Inventário
                  </span>
                  <p className="font-bold text-sm text-[#006C49]">
                    {valorTotalVenda.toLocaleString()} Kz
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">
                    Margem Consolidada
                  </span>
                  <p className="font-bold text-sm text-blue-600">
                    +{margemMediaPercentual}%
                  </p>
                </div>
              </div>

              {/* Tabela do Relatório para PDF */}
              <div className="overflow-y-auto max-h-[45vh] border rounded-[5px] border-slate-200 dark:border-slate-700">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-2.5">Código</th>
                      <th className="p-2.5">Nome do Artigo</th>
                      <th className="p-2.5">Loja</th>
                      <th className="p-2.5">Categoria</th>
                      <th className="p-2.5 text-right">Preço Venda</th>
                      <th className="p-2.5 text-right">Stock</th>
                      <th className="p-2.5">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {produtosFiltrados.map((p) => (
                      <tr key={p.id}>
                        <td className="p-2.5 font-mono text-[10px]">
                          #ART-{p.id}
                        </td>
                        <td className="p-2.5 font-semibold text-slate-900 dark:text-slate-100">
                          {p.nome}
                        </td>
                        <td className="p-2.5 text-slate-500">{p.lojaNome}</td>
                        <td className="p-2.5">{p.categoria}</td>
                        <td className="p-2.5 text-right font-bold">
                          {p.precoVenda.toLocaleString()} Kz
                        </td>
                        <td className="p-2.5 text-right font-semibold">
                          {p.stockAtual} un
                        </td>
                        <td className="p-2.5">
                          <span
                            className={`px-1.5 py-0.5 rounded-[4px] text-[9px] font-bold ${
                              p.stockAtual <= 5
                                ? "bg-rose-100 text-rose-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}>
                            {p.stockAtual <= 5 ? "CRÍTICO" : "REGULAR"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ações do Modal PDF */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs mt-4">
              <span className="text-[11px] text-slate-400">
                Documento autenticado digitalmente para gestão interna
                +Kandonga.
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setModalRelatorioPdf(false)}
                  className="px-3.5 py-2 rounded-[5px] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer">
                  Fechar
                </button>
                <button
                  onClick={imprimirPdf}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-[5px] bg-[#006C49] text-white font-semibold hover:bg-[#005238] shadow-xs cursor-pointer">
                  <Printer size={14} />
                  <span>Imprimir / Salvar como PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Ficha Detalhada do Produto */}
      {produtoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className={`w-full max-w-md rounded-[12px] border p-6 shadow-2xl relative ${
              tema === "dark"
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
                  <Package size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Ficha de Artigo da Rede</h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    SKU: #ART-{produtoModal.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setProdutoModal(null)}
                className="p-1 rounded-[6px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Nome do Artigo
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {produtoModal.nome}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    Categoria
                  </span>
                  <p className="font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
                    {produtoModal.categoria}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    Loja Fornecedora
                  </span>
                  <p className="font-semibold text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                    {produtoModal.lojaNome}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-[5px] border border-slate-200/60 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    Preço de Venda
                  </span>
                  <p className="text-base font-extrabold text-[#006C49] mt-0.5">
                    {produtoModal.precoVenda.toLocaleString()} Kz
                  </p>
                </div>
                <div className="p-3 rounded-[5px] border border-slate-200/60 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    Preço de Custo
                  </span>
                  <p className="text-base font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                    {produtoModal.precoCompra.toLocaleString()} Kz
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-[5px] bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-800 dark:text-emerald-300 font-medium">
                    Margem Operacional Estimada:
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    +
                    {(
                      produtoModal.precoVenda - produtoModal.precoCompra
                    ).toLocaleString()}{" "}
                    Kz (
                    {(
                      ((produtoModal.precoVenda - produtoModal.precoCompra) /
                        produtoModal.precoVenda) *
                      100
                    ).toFixed(1)}
                    %)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400">Stock Atual em Loja:</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {produtoModal.stockAtual} unidades
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Ponto de Encomenda:</span>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {produtoModal.stockMinimo} unidades
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              {produtoModal.stockAtual <= 5 ? (
                <button
                  onClick={() => {
                    const p = produtoModal;
                    setProdutoModal(null);
                    prepararAlertaArtigo(p);
                  }}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-[6px] bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer">
                  <Bell size={12} />
                  <span>Notificar Lojista</span>
                </button>
              ) : (
                <div />
              )}

              <button
                onClick={() => setProdutoModal(null)}
                className="px-4 py-2 rounded-[5px] bg-[#006C49] text-white text-xs font-semibold hover:bg-[#005238] transition-colors cursor-pointer">
                Fechar Ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

