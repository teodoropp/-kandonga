/** @format */

import React, { useState, useEffect } from "react";
import {
  Search,
  Eye,
  Edit3,
  Lock,
  Unlock,
  Trash2,
  LayoutGrid,
  List,
  Filter,
  Phone,
  MapPin,
  Building2,
  Package,
  TrendingUp,
  User,
  ArrowUpRight,
  Sparkles,
  X,
  FileText,
  ExternalLink,
} from "lucide-react";
import { LojaItem, ProdutoItem, UtilizadorItem } from "../types";
import { PaginaDetalhesLoja } from "./PaginaDetalhesLoja";
import { PaginacaoTabela } from "../componentes/comum/PaginacaoTabela";

interface PaginaLojasProps {
  lojasFiltradas: LojaItem[];
  termoPesquisaLoja: string;
  setTermoPesquisaLoja: (termo: string) => void;
  filtroEstadoLoja: "TODAS" | "ATIVA" | "BLOQUEADA";
  setFiltroEstadoLoja: (filtro: "TODAS" | "ATIVA" | "BLOQUEADA") => void;
  lojaSelecionadaDetalhe: LojaItem | null;
  onSelecionarLojaDetalhe: (loja: LojaItem | null) => void;
  produtos?: ProdutoItem[];
  onEditar: (loja: LojaItem) => void;
  onBloquear: (loja: LojaItem) => void;
  onEliminar: (loja: LojaItem) => void;
  onResetSenhaProprietario?: (utilizador: UtilizadorItem) => void;
  tema: "light" | "dark";
}

export const PaginaLojas: React.FC<PaginaLojasProps> = ({
  lojasFiltradas,
  termoPesquisaLoja,
  setTermoPesquisaLoja,
  filtroEstadoLoja,
  setFiltroEstadoLoja,
  lojaSelecionadaDetalhe,
  onSelecionarLojaDetalhe,
  produtos = [],
  onEditar,
  onBloquear,
  onEliminar,
  onResetSenhaProprietario,
  tema,
}) => {
  // Estado de Visualização: 'tabela' ou 'cards'
  const [modoVisualizacao, setModoVisualizacao] = useState<"tabela" | "cards">("cards");

  // Filtros Avançados
  const [filtroPlano, setFiltroPlano] = useState<"TODOS" | "GRATIS" | "PRO" | "EMPRESARIAL">("TODOS");
  const [ordenacao, setOrdenacao] = useState<"RECENTES" | "NOME_AZ" | "MAIS_PRODUTOS" | "MAIS_VENDAS">("RECENTES");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(10);

  useEffect(() => {
    setPaginaAtual(1);
  }, [termoPesquisaLoja, filtroEstadoLoja, filtroPlano, ordenacao, modoVisualizacao]);

  // Se o usuário selecionou uma loja para ver detalhes, renderiza a Página Dedicada!
  if (lojaSelecionadaDetalhe) {
    return (
      <PaginaDetalhesLoja
        loja={lojaSelecionadaDetalhe}
        produtos={produtos}
        tema={tema}
        onVoltar={() => onSelecionarLojaDetalhe(null)}
        onEditar={onEditar}
        onBloquear={onBloquear}
        onEliminar={onEliminar}
        onResetSenhaProprietario={onResetSenhaProprietario}
      />
    );
  }

  // Aplicação dos Filtros Avançados
  let lojasProcessadas = lojasFiltradas.filter((l) => {
    if (filtroPlano !== "TODOS" && l.plano !== filtroPlano) return false;
    return true;
  });

  // Ordenação
  lojasProcessadas = [...lojasProcessadas].sort((a, b) => {
    if (ordenacao === "NOME_AZ") return a.nomeLoja.localeCompare(b.nomeLoja);
    if (ordenacao === "MAIS_PRODUTOS") return (b.totalProdutos || 0) - (a.totalProdutos || 0);
    if (ordenacao === "MAIS_VENDAS") return (b.totalVendas || 0) - (a.totalVendas || 0);
    return new Date(b.dataCriacao || 0).getTime() - new Date(a.dataCriacao || 0).getTime();
  });

  const totalLojas = lojasFiltradas.length;
  const totalAtivas = lojasFiltradas.filter((l) => l.estado === "ATIVA").length;
  const totalBloqueadas = lojasFiltradas.filter((l) => l.estado === "BLOQUEADA").length;

  return (
    <div className="space-y-5">
      {/* 0. Banner Retangular de Cabeçalho da Página (Sem curva, fundo verde suave) */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === "dark"
            ? "bg-emerald-950/30 border-emerald-900/60"
            : "bg-[#E8F5EE] border-[#C6E4D4]"
        }`}>
        <div className="flex items-start space-x-3.5">
          <div className="w-11 h-11 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Building2 size={21} />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Gestão Central de Lojas
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                {totalAtivas} {totalAtivas === 1 ? "Loja Ativa" : "Lojas Ativas"}
              </span>
              {totalBloqueadas > 0 && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span className="text-[11px] font-bold text-rose-600">
                    {totalBloqueadas} {totalBloqueadas === 1 ? "Bloqueada" : "Bloqueadas"}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              Supervisione, edite informações, consulte detalhes, controle planos ou bloqueie estabelecimentos registados na rede +Kandonga.
            </p>
          </div>
        </div>

        {/* Resumo Rápido no Lado Direito do Banner */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <div
            className={`px-3.5 py-2 rounded-[5px] border text-xs flex items-center space-x-2 ${
              tema === "dark"
                ? "bg-slate-800/70 border-slate-700 text-slate-200"
                : "bg-white border-emerald-200/70 text-slate-700 shadow-2xs"
            }`}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              Total na Rede: <strong className="text-[#006C49] dark:text-emerald-400">{totalLojas}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 1. Barra de Controles & Filtros Avançados */}
      <div
        className={`p-4 rounded-[5px] border space-y-3.5 transition-all ${
          tema === "dark"
            ? "bg-slate-900/60 border-slate-800 shadow-xs"
            : "bg-white border-slate-200/70 shadow-xs"
        }`}>
        {/* Linha Superior: Pesquisa, Alternância de Visualização e Total */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Campo de Pesquisa Textual */}
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Pesquisar por nome, NIF, proprietário, telefone ou endereço..."
              value={termoPesquisaLoja}
              onChange={(e) => setTermoPesquisaLoja(e.target.value)}
              className={`w-full pl-9 pr-8 py-2 text-xs rounded-[5px] border outline-none transition-all ${
                tema === "dark"
                  ? "bg-slate-800/80 border-slate-700 text-slate-200 focus:border-emerald-500"
                  : "bg-slate-50 border-slate-200 text-slate-700 focus:bg-white focus:border-[#006C49]"
              }`}
            />
            {termoPesquisaLoja && (
              <button
                onClick={() => setTermoPesquisaLoja("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer">
                <X size={12} />
              </button>
            )}
          </div>

          {/* Alternância Cards vs Tabela & Indicador */}
          <div className="flex items-center space-x-3 shrink-0">
            <span className="text-[11px] text-slate-400 hidden md:inline">
              <strong>{lojasProcessadas.length}</strong> {lojasProcessadas.length === 1 ? "loja encontrada" : "lojas encontradas"}
            </span>

            {/* Alternador de Modo: Cards ou Tabela */}
            <div className="flex items-center p-0.5 rounded-[5px] border border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/70">
              <button
                onClick={() => setModoVisualizacao("cards")}
                className={`p-1.5 rounded-[6px] transition-all cursor-pointer ${
                  modoVisualizacao === "cards"
                    ? "bg-white dark:bg-slate-900 text-[#006C49] dark:text-emerald-400 shadow-xs font-medium"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
                title="Visualização em Cartões (Cards)">
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setModoVisualizacao("tabela")}
                className={`p-1.5 rounded-[6px] transition-all cursor-pointer ${
                  modoVisualizacao === "tabela"
                    ? "bg-white dark:bg-slate-900 text-[#006C49] dark:text-emerald-400 shadow-xs font-medium"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
                title="Visualização em Lista / Tabela">
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Linha Inferior: Filtros de Estado, Plano e Ordenação */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Filtros de Estado */}
          <div className="flex items-center space-x-1.5 flex-wrap">
            <span className="text-[11px] text-slate-400 mr-1">Estado:</span>
            {(["TODAS", "ATIVA", "BLOQUEADA"] as const).map((est) => (
              <button
                key={est}
                onClick={() => setFiltroEstadoLoja(est)}
                className={`px-2.5 py-1 text-[11px] rounded-[6px] font-medium transition-colors cursor-pointer ${
                  filtroEstadoLoja === est
                    ? "bg-[#006C49] text-white"
                    : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}>
                {est === "TODAS" ? "Todas" : est === "ATIVA" ? "Ativas" : "Bloqueadas"}
              </button>
            ))}
          </div>

          {/* Filtros de Plano */}
          <div className="flex items-center space-x-1.5 flex-wrap">
            <span className="text-[11px] text-slate-400 mr-1">Plano:</span>
            {(["TODOS", "GRATIS", "PRO", "EMPRESARIAL"] as const).map((pl) => (
              <button
                key={pl}
                onClick={() => setFiltroPlano(pl)}
                className={`px-2.5 py-1 text-[11px] rounded-[6px] font-medium transition-colors cursor-pointer ${
                  filtroPlano === pl
                    ? "bg-[#006C49] text-white"
                    : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}>
                {pl === "TODOS" ? "Todos" : pl}
              </button>
            ))}
          </div>

          {/* Ordenação */}
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] text-slate-400">Ordenar por:</span>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value as any)}
              className={`p-1 text-[11px] rounded-[6px] border outline-none font-medium cursor-pointer ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}>
              <option value="RECENTES">Mais Recentes</option>
              <option value="NOME_AZ">Nome (A - Z)</option>
              <option value="MAIS_PRODUTOS">Mais Artigos</option>
              <option value="MAIS_VENDAS">Mais Vendas</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Conteúdo das Lojas: Modo Cards ou Modo Tabela */}
      {lojasProcessadas.length === 0 ? (
        <div
          className={`p-10 text-center rounded-[5px] border ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800 text-slate-400"
              : "bg-white border-slate-200/70 text-slate-500 shadow-xs"
          }`}>
          <Building2 size={32} className="mx-auto mb-2 text-slate-400 opacity-60" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Nenhuma loja corresponde aos filtros selecionados.
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Experimente alterar os termos de pesquisa ou redefinir os filtros de estado e plano.
          </p>
        </div>
      ) : modoVisualizacao === "cards" ? (
        /* =================== MODO CARDS (GRELHA PROFISSIONAL) =================== */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {lojasProcessadas.map((loja) => {
            const telefoneLimpo = (loja.telefone || "").replace(/\D/g, "");
            const prodsDaLoja = produtos.filter((p) => p.lojaId === loja.id || p.lojaNome === loja.nomeLoja);
            const totalProds = loja.totalProdutos || prodsDaLoja.length;
            const limite = loja.limiteProdutos || 50;
            const percentagem = Math.min(100, Math.round((totalProds / limite) * 100));

            return (
              <div
                key={loja.id}
                className={`p-5 rounded-[5px] border flex flex-col justify-between transition-all group hover:border-[#006C49]/40 ${
                  tema === "dark"
                    ? "bg-slate-900/60 border-slate-800 shadow-xs"
                    : "bg-white border-slate-200/70 shadow-xs hover:shadow-sm"
                }`}>
                {/* 1. Cabeçalho Estruturado em Duas Linhas Limpas (Sem Cortes) */}
                <div>
                  {/* Linha 1: Nome da Loja & Badge de Estado */}
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#006C49] transition-colors truncate"
                      title={loja.nomeLoja}>
                      {loja.nomeLoja}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-[4px] text-[9px] font-bold shrink-0 ${
                        loja.estado === "ATIVA"
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                      }`}>
                      {loja.estado}
                    </span>
                  </div>

                  {/* Linha 2: Endereço & Badge do Plano */}
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-[11px] text-slate-400 flex items-center space-x-1 min-w-0 truncate">
                      <MapPin size={11} className="shrink-0 text-slate-400" />
                      <span className="truncate">{loja.endereco || "Luanda, Angola"}</span>
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-[4px] text-[9px] font-bold shrink-0 ${
                        loja.plano === "PRO"
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : loja.plano === "EMPRESARIAL"
                            ? "bg-purple-500/10 text-purple-600 border border-purple-500/20"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}>
                      {loja.plano}
                    </span>
                  </div>

                  {/* 2. Caixa de Informações Perfeitamente Alinhadas */}
                  <div className="my-3.5 p-3 rounded-[5px] bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 space-y-2 text-xs">
                    {/* Linha Proprietário */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 flex items-center space-x-1.5 shrink-0">
                        <User size={12} className="text-slate-400" />
                        <span>Proprietário:</span>
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px] text-right">
                        {loja.proprietario.nome}
                      </span>
                    </div>

                    {/* Linha NIF Comercial */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 flex items-center space-x-1.5 shrink-0">
                        <FileText size={12} className="text-slate-400" />
                        <span>NIF Comercial:</span>
                      </span>
                      <span className="font-mono text-slate-700 dark:text-slate-300 font-medium text-[11px]">
                        {loja.nif || "Não cadastrado"}
                      </span>
                    </div>

                    {/* Linha Contacto */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 flex items-center space-x-1.5 shrink-0">
                        <Phone size={12} className="text-slate-400" />
                        <span>Contacto:</span>
                      </span>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-slate-700 dark:text-slate-300 font-medium text-[11px]">
                          {loja.telefone}
                        </span>
                        {telefoneLimpo && (
                          <a
                            href={`https://wa.me/${telefoneLimpo}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-emerald-600 hover:text-emerald-500 p-0.5 rounded transition-colors"
                            title="Conversar por WhatsApp">
                            <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Barra de Progresso do Catálogo */}
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span className="flex items-center space-x-1">
                          <Package size={11} className="text-slate-400" />
                          <span>Catálogo:</span>
                        </span>
                        <span>
                          <strong className="text-slate-700 dark:text-slate-300">{totalProds}</strong>/{limite} artigos ({percentagem}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200/80 dark:bg-slate-700/80 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#006C49] h-full rounded-full transition-all"
                          style={{ width: `${percentagem}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Rodapé com Botões de Ação Alinhados */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => onSelecionarLojaDetalhe(loja)}
                    className="flex-1 py-1.5 px-3 rounded-[5px] bg-[#006C49] hover:bg-[#085a3f] text-white text-xs font-semibold flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs transition-colors">
                    <span>Ver Detalhes da Loja</span>
                    <ArrowUpRight size={13} />
                  </button>

                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => onEditar(loja)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer transition-colors"
                      title="Editar Loja">
                      <Edit3 size={15} />
                    </button>

                    <button
                      onClick={() => onBloquear(loja)}
                      className={`p-1.5 cursor-pointer transition-colors ${
                        loja.estado === "ATIVA"
                          ? "text-slate-400 hover:text-amber-600"
                          : "text-emerald-600 hover:text-emerald-500"
                      }`}
                      title={loja.estado === "ATIVA" ? "Bloquear Loja" : "Desbloquear Loja"}>
                      {loja.estado === "ATIVA" ? <Lock size={15} /> : <Unlock size={15} />}
                    </button>

                    <button
                      onClick={() => onEliminar(loja)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer transition-colors"
                      title="Eliminar Loja">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* =================== MODO TABELA (LISTA COMPLETA) =================== */
        <div
          className={`rounded-[5px] border overflow-hidden ${
            tema === "dark" ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200/70 shadow-xs"
          }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead
                className={`border-b text-[11px] font-semibold text-slate-400 ${
                  tema === "dark" ? "border-slate-800 bg-slate-900" : "border-slate-100 bg-slate-50"
                }`}>
                <tr>
                  <th className="px-5 py-3">Nome da Loja</th>
                  <th className="px-5 py-3">Proprietário</th>
                  <th className="px-5 py-3">NIF</th>
                  <th className="px-5 py-3">Plano</th>
                  <th className="px-5 py-3">Produtos</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {lojasProcessadas
                  .slice(
                    (Math.min(paginaAtual, Math.max(1, Math.ceil(lojasProcessadas.length / itensPorPagina))) - 1) * itensPorPagina,
                    Math.min(paginaAtual, Math.max(1, Math.ceil(lojasProcessadas.length / itensPorPagina))) * itensPorPagina
                  )
                  .map((loja) => (
                  <tr
                    key={loja.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {loja.nomeLoja}
                      </div>
                      <div className="text-[11px] text-slate-400">{loja.telefone}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                      {loja.proprietario.nome}
                    </td>
                    <td className="px-5 py-3 font-mono text-slate-500">
                      {loja.nif || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-[4px] text-[10px] font-semibold ${
                          loja.plano === "PRO"
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                            : loja.plano === "EMPRESARIAL"
                              ? "bg-purple-500/10 text-purple-600 border border-purple-500/20"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}>
                        {loja.plano}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                      {loja.totalProdutos || 0} / {loja.limiteProdutos}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-[4px] text-[10px] font-medium ${
                          loja.estado === "ATIVA"
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                        }`}>
                        {loja.estado}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => onSelecionarLojaDetalhe(loja)}
                          className="px-2.5 py-1 rounded-[6px] bg-[#006C49] hover:bg-[#085a3f] text-white text-[11px] font-medium flex items-center space-x-1 cursor-pointer">
                          <span>Ver Ficha</span>
                          <ArrowUpRight size={11} />
                        </button>
                        <button
                          onClick={() => onEditar(loja)}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          title="Editar">
                          <Edit3 size={13} />
                        </button>
                        <button
                          onClick={() => onBloquear(loja)}
                          className="p-1 text-slate-400 hover:text-amber-500 cursor-pointer"
                          title="Bloquear/Desbloquear">
                          {loja.estado === "ATIVA" ? <Lock size={13} /> : <Unlock size={13} />}
                        </button>
                        <button
                          onClick={() => onEliminar(loja)}
                          className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                          title="Eliminar">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginacaoTabela
            paginaAtual={paginaAtual}
            totalItens={lojasProcessadas.length}
            itensPorPagina={itensPorPagina}
            onMudarPagina={setPaginaAtual}
            onMudarItensPorPagina={setItensPorPagina}
            tema={tema}
            rotuloItem="lojas"
          />
        </div>
      )}
    </div>
  );
};
