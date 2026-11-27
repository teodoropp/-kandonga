/** @format */

import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Store,
  Users,
  Package,
  BarChart3,
  CreditCard,
  Receipt,
  Megaphone,
  Bell,
  Headphones,
  Database,
  ShieldCheck,
  Sliders,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { TipoAba } from "../../types";

interface SidebarProps {
  abaAtiva: TipoAba;
  setAbaAtiva: (aba: TipoAba) => void;
  tema: "light" | "dark";
  setTema: (tema: "light" | "dark") => void;
  totalLojas: number;
  totalUtilizadores: number;
  totalProdutos: number;
  totalBanners: number;
  totalAlertas: number;
  totalSuportePendentes: number;
  totalPagamentosPendentes?: number;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  abaAtiva,
  setAbaAtiva,
  tema,
  setTema,
  totalLojas,
  totalUtilizadores,
  totalProdutos,
  totalBanners,
  totalAlertas,
  totalSuportePendentes,
  totalPagamentosPendentes = 0,
  onLogout,
}) => {
  const menuGrupos = [
    {
      id: "principal",
      titulo: "PRINCIPAL",
      itens: [
        {
          id: "painel" as TipoAba,
          label: "Visão Geral & Métricas",
          icon: LayoutDashboard,
          count: null,
        },
        {
          id: "lojas" as TipoAba,
          label: "Gestão de Lojas",
          icon: Store,
          count: totalLojas,
        },
        {
          id: "utilizadores" as TipoAba,
          label: "Proprietários & Senhas",
          icon: Users,
          count: totalUtilizadores,
        },
      ],
    },
    {
      id: "operacoes",
      titulo: "OPERAÇÕES & VENDAS",
      itens: [
        {
          id: "pagamentos" as TipoAba,
          label: "Pagamentos",
          icon: Receipt,
          count: totalPagamentosPendentes,
        },
        {
          id: "planos" as TipoAba,
          label: "Planos & Assinaturas",
          icon: CreditCard,
          count: null,
        },
        {
          id: "catalogo" as TipoAba,
          label: "Catálogo Global",
          icon: Package,
          count: totalProdutos,
        },
        {
          id: "relatorios" as TipoAba,
          label: "Relatórios Financeiros",
          icon: BarChart3,
          count: null,
        },
      ],
    },
    {
      id: "comunicacao",
      titulo: "COMUNICAÇÃO & APOIO",
      itens: [
        {
          id: "publicidade" as TipoAba,
          label: "Publicidade & Carrossel",
          icon: Megaphone,
          count: totalBanners,
        },
        {
          id: "alertas" as TipoAba,
          label: "Central de Alertas",
          icon: Bell,
          count: totalAlertas,
        },
        {
          id: "suporte" as TipoAba,
          label: "Suporte aos Lojistas",
          icon: Headphones,
          count: totalSuportePendentes,
        },
      ],
    },
    {
      id: "sistema",
      titulo: "SISTEMA & SEGURANÇA",
      itens: [
        {
          id: "backups" as TipoAba,
          label: "Backups & Base de Dados",
          icon: Database,
          count: null,
        },
        {
          id: "auditoria" as TipoAba,
          label: "Registos de Auditoria",
          icon: ShieldCheck,
          count: null,
        },
        {
          id: "definicoes" as TipoAba,
          label: "Definições Globais",
          icon: Sliders,
          count: null,
        },
      ],
    },
  ];

  // Sistema de Gavetas (Acordeão): mantém abertas as gavetas selecionadas
  const [gavetasAbertas, setGavetasAbertas] = useState<Record<string, boolean>>({
    principal: true,
    operacoes: true,
    comunicacao: false,
    sistema: false,
  });

  // Garante automaticamente que a gaveta da aba ativa esteja aberta
  useEffect(() => {
    const grupoAtivo = menuGrupos.find((g) =>
      g.itens.some((item) => item.id === abaAtiva)
    );
    if (grupoAtivo && !gavetasAbertas[grupoAtivo.id]) {
      setGavetasAbertas((prev) => ({ ...prev, [grupoAtivo.id]: true }));
    }
  }, [abaAtiva]);

  const alternarGaveta = (id: string) => {
    setGavetasAbertas((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <aside className="w-64 shrink-0 bg-[#111D1A] border-r border-[#1D2E2A] flex flex-col justify-between select-none z-30 h-screen sticky top-0">
      {/* Topo Fixo: Marca & Logo do App */}
      <div className="px-4 py-4 border-b border-[#1D2E2A] flex items-center justify-between bg-[#111D1A] shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-[5px] overflow-hidden shadow-sm shrink-0 bg-white/5 ring-1 ring-white/10">
            <img
              src="/logo-app-kandonga.png"
              alt="+Kandonga"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/logo-kandonga.png";
              }}
            />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="text-sm font-bold text-slate-100 tracking-tight leading-tight">
                +Kandonga
              </h1>
              <span className="px-1.5 py-0.2 rounded-[4px] bg-emerald-400/15 text-emerald-300/90 text-[9px] font-bold tracking-wide">
                ADMIN
              </span>
            </div>
            <p className="text-[11px] text-emerald-200/55 font-medium mt-0.5">
              Gestão & Supervisão
            </p>
          </div>
        </div>
      </div>

      {/* Área Central Rolável: Gavetas de Navegação */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {menuGrupos.map((grupo) => {
          const aberta = !!gavetasAbertas[grupo.id];
          const temAbaAtiva = grupo.itens.some((i) => i.id === abaAtiva);
          const totalNotificacoesGrupo = grupo.itens.reduce(
            (acc, i) => acc + (i.count || 0),
            0
          );

          return (
            <div key={grupo.id}>
              {/* Cabeçalho Clicável da Gaveta (Sem bordas nem fundo) */}
              <button
                type="button"
                onClick={() => alternarGaveta(grupo.id)}
                className="w-full flex items-center justify-between px-3 py-2 text-left cursor-pointer group">
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      temAbaAtiva
                        ? "bg-emerald-400/90"
                        : "bg-slate-600 group-hover:bg-slate-400"
                    }`}
                  />
                  <span
                    className={`text-[10px] font-bold tracking-wider uppercase transition-colors ${
                      aberta || temAbaAtiva
                        ? "text-slate-300"
                        : "text-slate-400/75 group-hover:text-slate-200"
                    }`}>
                    {grupo.titulo}
                  </span>
                </div>

                <div className="flex items-center space-x-1.5">
                  {!aberta && totalNotificacoesGrupo > 0 && (
                    <span className="px-1.5 py-0.2 rounded-[4px] bg-white/[0.07] text-slate-300 text-[9px] font-semibold">
                      {totalNotificacoesGrupo}
                    </span>
                  )}
                  <ChevronDown
                    size={13}
                    className={`text-slate-400/80 transition-transform duration-200 ${
                      aberta ? "rotate-180 text-emerald-300/80" : ""
                    }`}
                  />
                </div>
              </button>

              {/* Conteúdo Expansível da Gaveta */}
              <div
                className={`overflow-hidden transition-all duration-200 ${
                  aberta ? "max-h-96 opacity-100 pb-1.5" : "max-h-0 opacity-0"
                }`}>
                <div className="space-y-0.5 pt-0.5">
                  {grupo.itens.map((item) => {
                    const Icone = item.icon;
                    const ativo = abaAtiva === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setAbaAtiva(item.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[5px] text-xs font-medium transition-all cursor-pointer ${
                          ativo
                            ? "bg-[#1D352E] text-emerald-50 border border-emerald-400/20 font-semibold shadow-2xs"
                            : "text-slate-300/80 hover:text-white hover:bg-white/[0.04] border border-transparent"
                        }`}>
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <Icone
                            size={15}
                            className={`shrink-0 ${
                              ativo ? "text-emerald-300/90" : "text-slate-400"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.count !== null && item.count > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-[5px] text-[10px] font-semibold shrink-0 ml-2 ${
                              ativo
                                ? "bg-emerald-400/15 text-emerald-200"
                                : "bg-white/[0.06] text-slate-300/80"
                            }`}>
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Rodapé Discreto: Alternador de Tema + Ícone de Terminar Sessão */}
      <div className="px-4 py-3 border-t border-[#1D2E2A] bg-[#111D1A] shrink-0 flex items-center justify-between">
        <button
          onClick={() => setTema(tema === "dark" ? "light" : "dark")}
          className="flex items-center space-x-2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          title={tema === "dark" ? "Mudar para Modo Claro" : "Mudar para Modo Escuro"}>
          {tema === "dark" ? (
            <Sun size={15} className="text-amber-300/80" />
          ) : (
            <Moon size={15} />
          )}
          <div
            className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
              tema === "dark" ? "bg-emerald-500/35 justify-end" : "bg-slate-700 justify-start"
            }`}>
            <div className="w-3 h-3 rounded-full bg-slate-200 shadow-xs" />
          </div>
        </button>

        {onLogout && (
          <button
            onClick={onLogout}
            className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
            title="Terminar Sessão">
            <LogOut size={16} />
          </button>
        )}
      </div>
    </aside>
  );
};
