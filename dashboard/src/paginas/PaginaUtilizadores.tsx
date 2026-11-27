/** @format */

import React, { useState, useMemo, useEffect } from "react";
import {
  KeyRound,
  Mail,
  Phone,
  Users,
  ShieldCheck,
  Search,
  Building2,
  UserCheck,
  Shield,
} from "lucide-react";
import { UtilizadorItem } from "../types";
import { PaginacaoTabela } from "../componentes/comum/PaginacaoTabela";

interface PaginaUtilizadoresProps {
  utilizadores: UtilizadorItem[];
  pesquisaGlobal: string;
  onAbrirResetSenha: (user: UtilizadorItem) => void;
  tema: "light" | "dark";
}

export const PaginaUtilizadores: React.FC<PaginaUtilizadoresProps> = ({
  utilizadores,
  pesquisaGlobal,
  onAbrirResetSenha,
  tema,
}) => {
  const [pesquisaLocal, setPesquisaLocal] = useState("");
  const [filtroCargo, setFiltroCargo] = useState<string>("TODOS");
  const [filtroLoja, setFiltroLoja] = useState<"TODOS" | "COM_LOJA" | "SEM_LOJA">("TODOS");
  const [ordenacao, setOrdenacao] = useState<"RECENTES" | "NOME_AZ">("RECENTES");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(5);

  // Resetar para página 1 quando filtros mudam
  useEffect(() => {
    setPaginaAtual(1);
  }, [pesquisaGlobal, pesquisaLocal, filtroCargo, filtroLoja, ordenacao]);

  const termoBusca = (pesquisaLocal || pesquisaGlobal).trim().toLowerCase();

  const utilizadoresFiltrados = useMemo(() => {
    const lista = utilizadores.filter((u) => {
      const correspondeTexto =
        !termoBusca ||
        u.nome.toLowerCase().includes(termoBusca) ||
        u.email.toLowerCase().includes(termoBusca) ||
        (u.telefone && u.telefone.toLowerCase().includes(termoBusca)) ||
        u.lojas.some((l) => l.nomeLoja.toLowerCase().includes(termoBusca));

      const cargoNormalizado = (u.cargo || "").toUpperCase();
      const correspondeCargo =
        filtroCargo === "TODOS" ||
        (filtroCargo === "ADMIN" && cargoNormalizado.includes("ADMIN")) ||
        (filtroCargo === "OPERADOR" && !cargoNormalizado.includes("ADMIN"));

      const temLojas = u.lojas && u.lojas.length > 0;
      const correspondeLoja =
        filtroLoja === "TODOS" ||
        (filtroLoja === "COM_LOJA" && temLojas) ||
        (filtroLoja === "SEM_LOJA" && !temLojas);

      return correspondeTexto && correspondeCargo && correspondeLoja;
    });

    if (ordenacao === "NOME_AZ") {
      return [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
    }
    return [...lista].sort(
      (a, b) =>
        new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime()
    );
  }, [utilizadores, termoBusca, filtroCargo, filtroLoja, ordenacao]);

  // Paginação
  const totalItens = utilizadoresFiltrados.length;
  const totalPaginas = Math.max(1, Math.ceil(totalItens / itensPorPagina));
  const paginaSegura = Math.min(paginaAtual, totalPaginas);
  const utilizadoresPaginados = utilizadoresFiltrados.slice(
    (paginaSegura - 1) * itensPorPagina,
    paginaSegura * itensPorPagina
  );

  // Contadores rápidos
  const totalAdmins = utilizadores.filter((u) =>
    (u.cargo || "").toUpperCase().includes("ADMIN")
  ).length;
  const totalOperadores = utilizadores.length - totalAdmins;
  const totalComLoja = utilizadores.filter((u) => u.lojas && u.lojas.length > 0).length;

  const obterIniciais = (nome: string) => {
    const partes = nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
  };

  return (
    <div className="space-y-5">
      {/* 1. Banner Retangular de Cabeçalho da Página */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === "dark"
            ? "bg-emerald-950/30 border-emerald-900/60"
            : "bg-[#E8F5EE] border-[#C6E4D4]"
        }`}>
        <div className="flex items-start space-x-3.5">
          <div className="w-11 h-11 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Users size={21} />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Proprietários & Acessos da Rede
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                {utilizadoresFiltrados.length}{" "}
                {utilizadoresFiltrados.length === 1 ? "Utilizador" : "Utilizadores"}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              Controle de utilizadores, supervisão de lojas vinculadas e recuperação segura de PIN de acesso.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <div
            className={`px-3.5 py-2 rounded-[5px] border text-xs flex items-center space-x-2 ${
              tema === "dark"
                ? "bg-slate-800/70 border-slate-700 text-slate-200"
                : "bg-white border-emerald-200/70 text-slate-700 shadow-2xs"
            }`}>
            <ShieldCheck size={14} className="text-[#006C49]" />
            <span>Autenticação Segura JWT + PIN</span>
          </div>
        </div>
      </div>

      {/* 2. Barra de Filtros & Organização */}
      <div
        className={`p-4 rounded-[5px] border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
          tema === "dark"
            ? "bg-slate-900/60 border-slate-800"
            : "bg-white border-slate-200/70 shadow-xs"
        }`}>
        {/* Filtros por Cargo */}
        <div className="flex items-center flex-wrap gap-1.5">
          {[
            { id: "TODOS", rotulo: "Todos", qtd: utilizadores.length },
            { id: "ADMIN", rotulo: "Administradores", qtd: totalAdmins },
            { id: "OPERADOR", rotulo: "Operadores", qtd: totalOperadores },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFiltroCargo(item.id)}
              className={`px-3 py-1.5 rounded-[5px] text-xs font-medium transition-colors cursor-pointer flex items-center space-x-1.5 ${
                filtroCargo === item.id
                  ? "bg-[#006C49] text-white shadow-2xs"
                  : tema === "dark"
                    ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}>
              <span>{item.rotulo}</span>
              <span
                className={`px-1.5 py-0.2 rounded-[4px] text-[10px] font-bold ${
                  filtroCargo === item.id
                    ? "bg-white/20 text-white"
                    : "bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                }`}>
                {item.qtd}
              </span>
            </button>
          ))}

          <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />

          <button
            onClick={() =>
              setFiltroLoja(filtroLoja === "COM_LOJA" ? "TODOS" : "COM_LOJA")
            }
            className={`px-3 py-1.5 rounded-[5px] text-xs font-medium border transition-colors cursor-pointer flex items-center space-x-1.5 ${
              filtroLoja === "COM_LOJA"
                ? "border-[#006C49] bg-emerald-50 dark:bg-emerald-950/40 text-[#006C49] dark:text-emerald-400"
                : tema === "dark"
                  ? "border-slate-700 text-slate-400 hover:text-slate-200"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}>
            <Building2 size={13} />
            <span>Com Loja ({totalComLoja})</span>
          </button>
        </div>

        {/* Pesquisa Local & Ordenação */}
        <div className="flex items-center flex-wrap gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={pesquisaLocal}
              onChange={(e) => setPesquisaLocal(e.target.value)}
              placeholder="Filtrar nome, email, loja..."
              className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-[5px] border outline-none transition-colors ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200 placeholder-slate-500 focus:border-[#006C49]"
                  : "bg-slate-50 border-slate-200 text-slate-700 placeholder-slate-400 focus:bg-white focus:border-[#006C49]"
              }`}
            />
          </div>

          <select
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value as "RECENTES" | "NOME_AZ")}
            className={`px-2.5 py-1.5 text-xs rounded-[5px] border outline-none font-medium cursor-pointer ${
              tema === "dark"
                ? "bg-slate-800 border-slate-700 text-slate-200"
                : "bg-slate-50 border-slate-200 text-slate-700"
            }`}>
            <option value="RECENTES">Mais Recentes</option>
            <option value="NOME_AZ">Nome (A - Z)</option>
          </select>
        </div>
      </div>

      {/* 3. Tabela Organizada com Paginação */}
      <div
        className={`rounded-[5px] border overflow-hidden ${
          tema === "dark"
            ? "bg-slate-900/60 border-slate-800"
            : "bg-white border-slate-200/70 shadow-xs"
        }`}>
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Proprietários & Operadores da Rede
            </h3>
            <p className="text-[11px] text-slate-400">
              Gestão de credenciais, lojas vinculadas e reposição rápida de PIN
            </p>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            {utilizadoresFiltrados.length}{" "}
            {utilizadoresFiltrados.length === 1 ? "registo" : "registos"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className={`border-b text-[11px] font-semibold text-slate-400 uppercase tracking-wider ${
                tema === "dark"
                  ? "border-slate-800 bg-slate-900"
                  : "border-slate-100 bg-slate-50/80"
              }`}>
              <tr>
                <th className="px-5 py-3">Utilizador</th>
                <th className="px-5 py-3">Contactos</th>
                <th className="px-5 py-3">Cargo</th>
                <th className="px-5 py-3">Lojas Vinculadas</th>
                <th className="px-5 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {utilizadoresPaginados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 text-xs">
                    <Users size={28} className="mx-auto mb-2 opacity-40" />
                    <p className="font-medium text-slate-600 dark:text-slate-300">
                      Nenhum utilizador encontrado
                    </p>
                    <p className="text-[11px] mt-0.5">
                      Ajuste os termos de pesquisa ou os filtros selecionados.
                    </p>
                  </td>
                </tr>
              ) : (
                utilizadoresPaginados.map((user) => {
                  const isAdmin = (user.cargo || "").toUpperCase().includes("ADMIN");

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
                      {/* Coluna 1: Avatar + Nome + Data */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-8 h-8 rounded-[5px] flex items-center justify-center text-[11px] font-bold shrink-0 ${
                              isAdmin
                                ? "bg-[#006C49]/15 text-[#006C49] dark:text-emerald-400"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                            }`}>
                            {obterIniciais(user.nome)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                              {user.nome}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Desde {new Date(user.dataCriacao).toLocaleDateString("pt-PT")}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Coluna 2: Contactos */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center space-x-1.5 text-slate-700 dark:text-slate-300">
                          <Mail size={12} className="text-slate-400 shrink-0" />
                          <span
                            className="truncate max-w-[230px]"
                            title={user.email}>
                            {user.email}
                          </span>
                        </div>
                        {user.telefone ? (
                          <div className="flex items-center space-x-1.5 text-slate-400 text-[11px] mt-0.5">
                            <Phone size={11} className="shrink-0" />
                            <span>{user.telefone}</span>
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400/70 mt-0.5 pl-4">
                            Sem telefone
                          </div>
                        )}
                      </td>

                      {/* Coluna 3: Cargo */}
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-0.5 text-[10px] rounded-[5px] font-bold ${
                            isAdmin
                              ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700"
                          }`}>
                          {isAdmin ? <Shield size={10} /> : <UserCheck size={10} />}
                          <span>{user.cargo}</span>
                        </span>
                      </td>

                      {/* Coluna 4: Lojas Vinculadas */}
                      <td className="px-5 py-3.5">
                        {user.lojas && user.lojas.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {user.lojas.map((l) => (
                              <span
                                key={l.id}
                                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-[5px] text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                                <Building2 size={10} />
                                <span>{l.nomeLoja}</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Sem loja vinculada
                          </span>
                        )}
                      </td>

                      {/* Coluna 5: Ação Repor PIN */}
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          onClick={() => onAbrirResetSenha(user)}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-[5px] bg-[#006C49] hover:bg-[#085a3f] text-white text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shadow-2xs">
                          <KeyRound size={13} />
                          <span>Repor PIN</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Rodapé com Paginação */}
        <PaginacaoTabela
          paginaAtual={paginaSegura}
          totalItens={totalItens}
          itensPorPagina={itensPorPagina}
          onMudarPagina={setPaginaAtual}
          onMudarItensPorPagina={setItensPorPagina}
          tema={tema}
          rotuloItem="utilizadores"
        />
      </div>
    </div>
  );
};
