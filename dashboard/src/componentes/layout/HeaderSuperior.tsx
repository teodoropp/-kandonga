/** @format */

import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  X,
  RefreshCw,
  Bell,
  Settings,
  ChevronDown,
  ShieldCheck,
  LogOut,
  Building2,
  Users,
  Package,
  CreditCard,
  LayoutGrid,
  CheckCircle2,
  Phone,
  ArrowRight,
  ExternalLink,
  Activity,
  UserCheck,
} from "lucide-react";
import {
  AlertaItem,
  TipoAba,
  LojaItem,
  UtilizadorItem,
  ProdutoItem,
  PedidoPagamentoAdminItem,
} from "../../types";

interface HeaderSuperiorProps {
  tema: "light" | "dark";
  pesquisaGlobal: string;
  setPesquisaGlobal: (valor: string) => void;
  aCarregar: boolean;
  carregarDadosCompletos: () => void;
  alertas: AlertaItem[];
  abaAtiva: TipoAba;
  setAbaAtiva: (aba: TipoAba) => void;
  tituloAba: string;
  descricaoAba: string;
  onLogout?: () => void;
  lojas?: LojaItem[];
  utilizadores?: UtilizadorItem[];
  produtos?: ProdutoItem[];
  pagamentos?: PedidoPagamentoAdminItem[];
  onSelecionarLojaDetalhe?: (loja: LojaItem) => void;
  onAbrirResetSenha?: (user: UtilizadorItem) => void;
}

export const HeaderSuperior: React.FC<HeaderSuperiorProps> = ({
  tema,
  pesquisaGlobal,
  setPesquisaGlobal,
  aCarregar,
  carregarDadosCompletos,
  alertas,
  abaAtiva,
  setAbaAtiva,
  tituloAba,
  descricaoAba,
  onLogout,
  lojas = [],
  utilizadores = [],
  produtos = [],
  pagamentos = [],
  onSelecionarLojaDetalhe,
  onAbrirResetSenha,
}) => {
  const [dropdownNotificacoes, setDropdownNotificacoes] = useState(false);
  const [dropdownPerfil, setDropdownPerfil] = useState(false);
  const [menuPesquisaAberto, setMenuPesquisaAberto] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Atalho global Ctrl+K / Cmd+K para focar na pesquisa
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setMenuPesquisaAberto(true);
      }
      if (e.key === "Escape") {
        setDropdownNotificacoes(false);
        setDropdownPerfil(false);
        setMenuPesquisaAberto(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fechar dropdown de pesquisa ao clicar fora
  useEffect(() => {
    const handleClickFora = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setMenuPesquisaAberto(false);
      }
    };
    document.addEventListener("mousedown", handleClickFora);
    return () => document.removeEventListener("mousedown", handleClickFora);
  }, []);

  const handleLogoutAdmin = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("kandonga_admin_auth");
      window.location.reload();
    }
  };

  // Filtragem ao vivo de resultados globais
  const termo = pesquisaGlobal.trim().toLowerCase();

  const lojasCorrespondentes = termo
    ? lojas
        .filter(
          (l) =>
            l.nomeLoja.toLowerCase().includes(termo) ||
            (l.nif && l.nif.toLowerCase().includes(termo)) ||
            l.proprietario.nome.toLowerCase().includes(termo) ||
            l.telefone.includes(termo)
        )
        .slice(0, 4)
    : [];

  const utilizadoresCorrespondentes = termo
    ? utilizadores
        .filter(
          (u) =>
            u.nome.toLowerCase().includes(termo) ||
            u.email.toLowerCase().includes(termo) ||
            (u.telefone && u.telefone.includes(termo))
        )
        .slice(0, 4)
    : [];

  const produtosCorrespondentes = termo
    ? produtos
        .filter(
          (p) =>
            p.nome.toLowerCase().includes(termo) ||
            p.categoria.toLowerCase().includes(termo) ||
            (p.lojaNome && p.lojaNome.toLowerCase().includes(termo))
        )
        .slice(0, 4)
    : [];

  const pagamentosCorrespondentes = termo
    ? pagamentos
        .filter(
          (pag) =>
            pag.referencia.toLowerCase().includes(termo) ||
            pag.cliente.nome.toLowerCase().includes(termo) ||
            pag.loja.nomeLoja.toLowerCase().includes(termo)
        )
        .slice(0, 4)
    : [];

  // Atalhos inteligentes de navegação rápida por palavra-chave
  const abasSistema: { id: TipoAba; nome: string; tags: string[] }[] = [
    { id: "painel", nome: "Visão Geral & Indicadores", tags: ["painel", "visao", "inicio", "dashboard", "metricas"] },
    { id: "lojas", nome: "Gestão Central de Lojas", tags: ["lojas", "loja", "estabelecimentos", "mercearias"] },
    { id: "utilizadores", nome: "Proprietários & Acessos", tags: ["utilizadores", "usuarios", "proprietarios", "senhas", "pin", "acessos"] },
    { id: "catalogo", nome: "Catálogo Global de Artigos", tags: ["catalogo", "artigos", "produtos", "stock", "itens", "precos"] },
    { id: "relatorios", nome: "Relatórios & Desempenho", tags: ["relatorios", "financeiro", "vendas", "lucro", "faturamento"] },
    { id: "pagamentos", nome: "Gestão de Pagamentos & Comprovativos", tags: ["pagamentos", "comprovativos", "multicaixa", "transferencia", "banco"] },
    { id: "planos", nome: "Planos & Subscrições", tags: ["planos", "assinaturas", "subscricoes", "profissional", "essencial", "precos"] },
    { id: "publicidade", nome: "Publicidade & Carrossel Mobile", tags: ["publicidade", "banners", "anuncios", "marketing", "carrossel"] },
    { id: "alertas", nome: "Central de Notificações & Alertas", tags: ["alertas", "notificacoes", "comunicados", "avisos", "mensagens"] },
    { id: "suporte", nome: "Apoio ao Cliente & Suporte", tags: ["suporte", "atendimento", "ajuda", "whatsapp", "chamados"] },
    { id: "backups", nome: "Cópias de Segurança & Base de Dados", tags: ["backups", "base de dados", "postgres", "copia", "seguranca"] },
    { id: "auditoria", nome: "Registo de Auditoria & Segurança", tags: ["auditoria", "logs", "rastreabilidade", "historico"] },
    { id: "definicoes", nome: "Definições Gerais da Plataforma", tags: ["definicoes", "configuracoes", "sistema", "manutencao"] },
  ];

  const abasSugeridas = termo
    ? abasSistema
        .filter(
          (aba) =>
            aba.nome.toLowerCase().includes(termo) ||
            aba.tags.some((tag) => tag.includes(termo))
        )
        .slice(0, 3)
    : [];

  const temResultados =
    lojasCorrespondentes.length > 0 ||
    utilizadoresCorrespondentes.length > 0 ||
    produtosCorrespondentes.length > 0 ||
    pagamentosCorrespondentes.length > 0 ||
    abasSugeridas.length > 0;

  const handleSelecionarLoja = (loja: LojaItem) => {
    if (onSelecionarLojaDetalhe) {
      onSelecionarLojaDetalhe(loja);
    }
    setAbaAtiva("lojas");
    setMenuPesquisaAberto(false);
  };

  const handleSelecionarAba = (aba: TipoAba) => {
    setAbaAtiva(aba);
    setMenuPesquisaAberto(false);
  };

  const handleKeyDownSearch = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (lojasCorrespondentes.length > 0) {
        handleSelecionarLoja(lojasCorrespondentes[0]);
      } else if (abasSugeridas.length > 0) {
        handleSelecionarAba(abasSugeridas[0].id);
      } else if (utilizadoresCorrespondentes.length > 0) {
        setAbaAtiva("utilizadores");
        setMenuPesquisaAberto(false);
      } else if (produtosCorrespondentes.length > 0) {
        setAbaAtiva("catalogo");
        setMenuPesquisaAberto(false);
      } else if (pagamentosCorrespondentes.length > 0) {
        setAbaAtiva("pagamentos");
        setMenuPesquisaAberto(false);
      }
    }
  };

  return (
    <>
      {/* Top Menu Superior com Borda de 5px (rola naturalmente com a página) */}
      <div className="w-full px-6 lg:px-8 pt-4 pb-1 relative z-20">
        <header
          className={`max-w-7xl mx-auto px-4 sm:px-5 py-2.5 rounded-[5px] border shadow-xs flex items-center justify-between gap-3 sm:gap-6 backdrop-blur-xl transition-all duration-300 ${
            tema === "dark"
              ? "bg-slate-900/85 border-slate-800/80 shadow-black/30 text-slate-200"
              : "bg-white/95 border-slate-200/90 shadow-slate-900/[0.04] text-slate-800"
          }`}>
          {/* LADO ESQUERDO: Barra de Pesquisa com Borda de 5px & Dropdown Inteligente ao Vivo */}
          <div
            ref={searchContainerRef}
            className="relative flex items-center flex-1 max-w-xs sm:max-w-sm lg:max-w-md">
            <div className="absolute left-3.5 flex items-center pointer-events-none text-slate-400">
              <Search
                size={15}
                className="transition-colors group-focus-within:text-[#006C49]"
              />
            </div>

            <input
              ref={searchInputRef}
              type="text"
              value={pesquisaGlobal}
              onFocus={() => setMenuPesquisaAberto(true)}
              onChange={(e) => {
                setPesquisaGlobal(e.target.value);
                setMenuPesquisaAberto(true);
              }}
              onKeyDown={handleKeyDownSearch}
              placeholder="Pesquisar lojas, proprietários, catálogo..."
              className={`w-full pl-9 pr-14 py-1.5 text-xs rounded-[5px] border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#006C49]/15 focus:border-[#006C49] ${
                tema === "dark"
                  ? "bg-slate-800/70 border-slate-700/70 text-slate-100 placeholder-slate-400 focus:bg-slate-800"
                  : "bg-slate-50/90 border-slate-200/80 text-slate-800 placeholder-slate-400 focus:bg-white"
              }`}
            />

            {/* Tecla de atalho / botão limpar */}
            <div className="absolute right-2.5 flex items-center gap-1">
              {pesquisaGlobal ? (
                <button
                  onClick={() => {
                    setPesquisaGlobal("");
                    setMenuPesquisaAberto(false);
                  }}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  title="Limpar pesquisa">
                  <X size={13} />
                </button>
              ) : (
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 dark:text-slate-500 bg-slate-200/60 dark:bg-slate-700/50 rounded-[4px] border border-slate-300/60 dark:border-slate-600/60 select-none">
                  Ctrl K
                </kbd>
              )}
            </div>

            {/* Painel Dropdown de Resultados Globais em Tempo Real */}
            {menuPesquisaAberto && termo && (
              <div
                className={`absolute left-0 right-0 top-full mt-2 rounded-[5px] border shadow-2xl z-50 overflow-hidden max-h-[460px] overflow-y-auto animate-in fade-in zoom-in-95 duration-150 ${
                  tema === "dark"
                    ? "bg-slate-900 border-slate-800 text-slate-200"
                    : "bg-white border-slate-200 text-slate-800 shadow-xl"
                }`}>
                {/* Cabeçalho do Dropdown */}
                <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    Resultados para:{" "}
                    <strong className="text-slate-700 dark:text-slate-200">
                      "{pesquisaGlobal}"
                    </strong>
                  </span>
                  <span className="text-[10px]">Pressione ESC para fechar</span>
                </div>

                {!temResultados ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    <p className="font-medium text-slate-600 dark:text-slate-300">
                      Nenhum resultado encontrado
                    </p>
                    <p className="text-[11px] mt-1">
                      Tente pesquisar por nome de loja, NIF, proprietário ou código de produto.
                    </p>
                  </div>
                ) : (
                  <div className="p-2 space-y-3">
                    {/* Seção: Lojas */}
                    {lojasCorrespondentes.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                          <Building2 size={11} className="text-[#006C49]" />
                          <span>Lojas ({lojasCorrespondentes.length})</span>
                        </div>
                        <div className="space-y-1 mt-1">
                          {lojasCorrespondentes.map((loja) => (
                            <button
                              key={loja.id}
                              onClick={() => handleSelecionarLoja(loja)}
                              className="w-full text-left px-2.5 py-2 rounded-[5px] hover:bg-emerald-50/80 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between group cursor-pointer">
                              <div>
                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-[#006C49]">
                                  {loja.nomeLoja}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  Proprietário: {loja.proprietario.nome} • NIF:{" "}
                                  {loja.nif || "—"} • {loja.telefone}
                                </p>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span
                                  className={`text-[9px] font-bold ${
                                    loja.estado === "ATIVA"
                                      ? "text-emerald-600"
                                      : "text-rose-500"
                                  }`}>
                                  {loja.estado}
                                </span>
                                <ArrowRight
                                  size={12}
                                  className="text-slate-400 group-hover:text-[#006C49] group-hover:translate-x-0.5 transition-all"
                                />
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Seção: Proprietários / Utilizadores */}
                    {utilizadoresCorrespondentes.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5 border-t border-slate-100 dark:border-slate-800 pt-2">
                          <Users size={11} className="text-blue-500" />
                          <span>
                            Proprietários & Utilizadores ({utilizadoresCorrespondentes.length})
                          </span>
                        </div>
                        <div className="space-y-1 mt-1">
                          {utilizadoresCorrespondentes.map((user) => (
                            <button
                              key={user.id}
                              onClick={() => {
                                setAbaAtiva("utilizadores");
                                setMenuPesquisaAberto(false);
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-[5px] hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between group cursor-pointer">
                              <div>
                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-600">
                                  {user.nome}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {user.email} • {user.telefone || "Sem telefone"} • Cargo: {user.cargo}
                                </p>
                              </div>
                              <span className="text-[10px] text-blue-600 font-medium">
                                Ver Utilizadores ➔
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Seção: Catálogo / Artigos */}
                    {produtosCorrespondentes.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5 border-t border-slate-100 dark:border-slate-800 pt-2">
                          <Package size={11} className="text-purple-500" />
                          <span>
                            Artigos do Catálogo ({produtosCorrespondentes.length})
                          </span>
                        </div>
                        <div className="space-y-1 mt-1">
                          {produtosCorrespondentes.map((prod) => (
                            <button
                              key={prod.id}
                              onClick={() => {
                                setAbaAtiva("catalogo");
                                setMenuPesquisaAberto(false);
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-[5px] hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between group cursor-pointer">
                              <div>
                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-purple-600">
                                  {prod.nome}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  Loja: {prod.lojaNome} • Categoria: {prod.categoria} • Stock: {prod.stockAtual} un
                                </p>
                              </div>
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {prod.precoVenda.toLocaleString("pt-PT")} Kz
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Seção: Pagamentos */}
                    {pagamentosCorrespondentes.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5 border-t border-slate-100 dark:border-slate-800 pt-2">
                          <CreditCard size={11} className="text-amber-500" />
                          <span>
                            Pagamentos & Comprovativos ({pagamentosCorrespondentes.length})
                          </span>
                        </div>
                        <div className="space-y-1 mt-1">
                          {pagamentosCorrespondentes.map((pag) => (
                            <button
                              key={pag.id}
                              onClick={() => {
                                setAbaAtiva("pagamentos");
                                setMenuPesquisaAberto(false);
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-[5px] hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between group cursor-pointer">
                              <div>
                                <p className="text-xs font-semibold font-mono text-slate-800 dark:text-slate-100 group-hover:text-amber-600">
                                  {pag.referencia}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  Cliente: {pag.cliente.nome} • Loja: {pag.loja.nomeLoja}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-bold text-slate-900 dark:text-white">
                                  {pag.valorEsperado.toLocaleString("pt-PT")} Kz
                                </p>
                                <span className="text-[9px] font-bold text-amber-600">
                                  {pag.estado}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Seção: Atalhos Rápidos para Páginas do Sistema */}
                    {abasSugeridas.length > 0 && (
                      <div>
                        <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5 border-t border-slate-100 dark:border-slate-800 pt-2">
                          <LayoutGrid size={11} className="text-emerald-600" />
                          <span>Ir para Página</span>
                        </div>
                        <div className="space-y-1 mt-1">
                          {abasSugeridas.map((aba) => (
                            <button
                              key={aba.id}
                              onClick={() => handleSelecionarAba(aba.id)}
                              className="w-full text-left px-2.5 py-1.5 rounded-[5px] hover:bg-emerald-50 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 flex items-center justify-between cursor-pointer">
                              <span>{aba.nome}</span>
                              <span className="text-[10px] text-emerald-600 font-semibold">
                                Abrir ➔
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* LADO DIREITO: Ícones Sem Fundo e Sem Borda + Perfil com 5px */}
          <div className="flex items-center space-x-1 sm:space-x-1.5 shrink-0">
            {/* Botão 1: Atualizar Dados (Apenas Ícone sem Borda e sem Fundo) */}
            <button
              onClick={carregarDadosCompletos}
              disabled={aCarregar}
              className="p-1.5 text-slate-500 hover:text-[#006C49] dark:text-slate-400 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              title="Sincronizar e atualizar dados da rede">
              <RefreshCw
                size={16}
                className={aCarregar ? "animate-spin text-[#006C49]" : ""}
              />
            </button>

            {/* Botão 2: Sino de Notificações (Apenas Ícone sem Borda e sem Fundo) */}
            <div className="relative">
              <button
                onClick={() => {
                  setDropdownNotificacoes(!dropdownNotificacoes);
                  setDropdownPerfil(false);
                  setMenuPesquisaAberto(false);
                }}
                className={`relative p-1.5 transition-colors cursor-pointer ${
                  dropdownNotificacoes
                    ? "text-[#006C49] dark:text-emerald-400"
                    : "text-slate-500 hover:text-[#006C49] dark:text-slate-400 dark:hover:text-emerald-400"
                }`}
                title="Notificações e Avisos">
                <Bell size={16} />
                {alertas.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900 animate-pulse">
                    {alertas.length}
                  </span>
                )}
              </button>

              {dropdownNotificacoes && (
                <div className="absolute right-0 mt-2.5 w-80 sm:w-88 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl p-3.5 z-50 text-xs space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <Bell size={13} className="text-[#006C49]" />
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        Central de Alertas
                      </span>
                    </div>
                    <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-[4px] border border-emerald-200/60 dark:border-emerald-800/40">
                      {alertas.length} avisos ativos
                    </span>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {alertas.length === 0 ? (
                      <div className="text-center py-6 text-slate-400">
                        <CheckCircle2
                          size={24}
                          className="mx-auto mb-1 text-emerald-500/60"
                        />
                        <p className="text-[11px]">
                          Nenhum alerta crítico pendente.
                        </p>
                      </div>
                    ) : (
                      alertas.map((a) => (
                        <div
                          key={a.id}
                          className="p-2.5 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 hover:border-emerald-200 transition-colors">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-[11px] text-slate-800 dark:text-slate-200">
                              {a.titulo}
                            </p>
                            <span className="text-[9px] text-slate-400">
                              {a.dataCriacao || "Hoje"}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                            {a.mensagem}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setAbaAtiva("alertas");
                      setDropdownNotificacoes(false);
                    }}
                    className="w-full text-center py-2 rounded-[5px] text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer">
                    Ver todas as transmissões ➔
                  </button>
                </div>
              )}
            </div>

            {/* Botão 3: Ícone de Definições (Apenas Ícone sem Borda e sem Fundo) */}
            <button
              onClick={() => setAbaAtiva("definicoes")}
              className={`p-1.5 transition-colors cursor-pointer ${
                abaAtiva === "definicoes"
                  ? "text-[#006C49] dark:text-emerald-400"
                  : "text-slate-500 hover:text-[#006C49] dark:text-slate-400 dark:hover:text-emerald-400"
              }`}
              title="Configurações e Definições do Sistema">
              <Settings
                size={16}
                className="hover:rotate-45 transition-transform duration-300"
              />
            </button>

            {/* Divisor Vertical Elegante */}
            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

            {/* Menu Dropdown de Perfil Executivo com Borda de 5px */}
            <div className="relative">
              <button
                onClick={() => {
                  setDropdownPerfil(!dropdownPerfil);
                  setDropdownNotificacoes(false);
                  setMenuPesquisaAberto(false);
                }}
                className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-[5px] border transition-all duration-200 cursor-pointer group ${
                  dropdownPerfil
                    ? "border-[#006C49]/40 bg-emerald-50/60 dark:bg-emerald-950/30"
                    : tema === "dark"
                      ? "bg-slate-800/60 border-slate-700/70 hover:border-slate-600 text-slate-200"
                      : "bg-slate-50/90 border-slate-200/80 hover:border-emerald-300 text-slate-800"
                }`}>
                <div className="relative w-7 h-7 rounded-full overflow-hidden ring-1 ring-[#006C49]/30 p-[1px] bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop"
                    alt="Perfil Administradora"
                    className="w-full h-full rounded-full object-cover"
                  />
                  <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1.5 ring-white dark:ring-slate-900" />
                </div>

                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                    Weza Santos
                  </span>
                  <span className="text-[9px] font-medium text-emerald-600 dark:text-emerald-400 leading-tight flex items-center gap-0.5">
                    <ShieldCheck size={9} /> Super Admin
                  </span>
                </div>

                <ChevronDown
                  size={12}
                  className={`text-slate-400 transition-transform duration-200 ${
                    dropdownPerfil
                      ? "rotate-180 text-emerald-600"
                      : "group-hover:text-slate-600"
                  }`}
                />
              </button>

              {dropdownPerfil && (
                <div className="absolute right-0 mt-2.5 w-60 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl p-3 z-50 text-xs space-y-2 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-2 py-1.5 bg-slate-50 dark:bg-slate-800/60 rounded-[5px] border border-slate-100 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      Weza Santos
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      weza.santos@kandonga.ao
                    </p>
                    <div className="mt-1.5 flex items-center gap-1 text-[9px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-[4px] w-fit">
                      <UserCheck size={10} /> Acesso Master
                    </div>
                  </div>

                  <div className="pt-1 space-y-1">
                    <button
                      onClick={() => {
                        setAbaAtiva("definicoes");
                        setDropdownPerfil(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left">
                      <Settings size={13} className="text-slate-400" />
                      <span>Definições do Sistema</span>
                    </button>

                    <button
                      onClick={() => {
                        setAbaAtiva("auditoria");
                        setDropdownPerfil(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left">
                      <Activity size={13} className="text-slate-400" />
                      <span>Registo de Auditoria</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={handleLogoutAdmin}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer text-left font-medium">
                      <LogOut size={13} />
                      <span>Terminar Sessão</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
      </div>
    </>
  );
};
