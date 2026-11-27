/** @format */

import React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface PaginacaoTabelaProps {
  paginaAtual: number;
  totalItens: number;
  itensPorPagina: number;
  onMudarPagina: (novaPagina: number) => void;
  onMudarItensPorPagina?: (novoLimite: number) => void;
  tema: "light" | "dark";
  opcoesPorPagina?: number[];
  rotuloItem?: string;
}

export const PaginacaoTabela: React.FC<PaginacaoTabelaProps> = ({
  paginaAtual,
  totalItens,
  itensPorPagina,
  onMudarPagina,
  onMudarItensPorPagina,
  tema,
  opcoesPorPagina = [5, 10, 20, 50],
  rotuloItem = "registos",
}) => {
  const totalPaginas = Math.max(1, Math.ceil(totalItens / itensPorPagina));
  const paginaSegura = Math.min(Math.max(1, paginaAtual), totalPaginas);
  const inicio = totalItens === 0 ? 0 : (paginaSegura - 1) * itensPorPagina + 1;
  const fim = Math.min(totalItens, paginaSegura * itensPorPagina);

  // Gera lista de páginas com reticências quando necessário
  const gerarNumerosPaginas = (): (number | "...")[] => {
    if (totalPaginas <= 5) {
      return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    }
    const paginas: (number | "...")[] = [1];
    if (paginaSegura > 3) paginas.push("...");

    const start = Math.max(2, paginaSegura - 1);
    const end = Math.min(totalPaginas - 1, paginaSegura + 1);
    for (let i = start; i <= end; i++) {
      paginas.push(i);
    }

    if (paginaSegura < totalPaginas - 2) paginas.push("...");
    paginas.push(totalPaginas);
    return paginas;
  };

  const btnBase = `h-7 min-w-[28px] px-2 rounded-[5px] text-[11px] font-medium flex items-center justify-center transition-colors border ${
    tema === "dark"
      ? "border-slate-700/80 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none"
      : "border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none"
  }`;

  return (
    <div
      className={`px-4 py-3 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${
        tema === "dark"
          ? "border-slate-800 bg-slate-900/40 text-slate-400"
          : "border-slate-100 bg-slate-50/70 text-slate-500"
      }`}>
      {/* Esquerda: Contagem & Seletor de itens por página */}
      <div className="flex items-center flex-wrap gap-3">
        <span className="text-[11px]">
          A mostrar{" "}
          <strong className={tema === "dark" ? "text-slate-200" : "text-slate-800"}>
            {inicio}–{fim}
          </strong>{" "}
          de{" "}
          <strong className={tema === "dark" ? "text-slate-200" : "text-slate-800"}>
            {totalItens}
          </strong>{" "}
          {rotuloItem}
        </span>

        {onMudarItensPorPagina && (
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px]">Por página:</span>
            <select
              value={itensPorPagina}
              onChange={(e) => {
                onMudarItensPorPagina(Number(e.target.value));
                onMudarPagina(1);
              }}
              className={`px-2 py-1 rounded-[5px] border text-[11px] font-medium outline-none cursor-pointer ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-white border-slate-200 text-slate-700"
              }`}>
              {opcoesPorPagina.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Direita: Botões de Navegação */}
      <div className="flex items-center space-x-1">
        <button
          onClick={() => onMudarPagina(1)}
          disabled={paginaSegura <= 1}
          className={`${btnBase} cursor-pointer`}
          title="Primeira página">
          <ChevronsLeft size={13} />
        </button>
        <button
          onClick={() => onMudarPagina(paginaSegura - 1)}
          disabled={paginaSegura <= 1}
          className={`${btnBase} cursor-pointer`}
          title="Página anterior">
          <ChevronLeft size={13} />
        </button>

        <div className="flex items-center space-x-1 px-1">
          {gerarNumerosPaginas().map((item, idx) =>
            item === "..." ? (
              <span key={`ellipsis-${idx}`} className="px-1 text-[11px] text-slate-400">
                ...
              </span>
            ) : (
              <button
                key={item}
                onClick={() => onMudarPagina(item)}
                className={`h-7 min-w-[28px] px-2 rounded-[5px] text-[11px] font-semibold transition-colors cursor-pointer border ${
                  item === paginaSegura
                    ? "bg-[#006C49] border-[#006C49] text-white shadow-2xs"
                    : tema === "dark"
                      ? "border-slate-700/80 text-slate-300 hover:bg-slate-800"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}>
                {item}
              </button>
            )
          )}
        </div>

        <button
          onClick={() => onMudarPagina(paginaSegura + 1)}
          disabled={paginaSegura >= totalPaginas}
          className={`${btnBase} cursor-pointer`}
          title="Próxima página">
          <ChevronRight size={13} />
        </button>
        <button
          onClick={() => onMudarPagina(totalPaginas)}
          disabled={paginaSegura >= totalPaginas}
          className={`${btnBase} cursor-pointer`}
          title="Última página">
          <ChevronsRight size={13} />
        </button>
      </div>
    </div>
  );
};
