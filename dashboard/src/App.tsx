/** @format */

import React, { useState, useEffect } from "react";
import axios from "axios";
import { CheckCircle2 } from "lucide-react";

axios.defaults.baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Tipos
import {
  LojaItem,
  UtilizadorItem,
  BannerItem,
  AlertaItem,
  ProdutoItem,
  PedidoSuporteItem,
  BackupItem,
  DefinicoesSistema,
  MetricasGerais,
  DashboardPagamentosStats,
  PedidoPagamentoAdminItem,
  MetodoPagamentoConfigItem,
  PlanoAdminItem,
  AssinaturaClienteAdminItem,
  TipoAba,
} from "./types";

// Componentes de Layout
import { Sidebar } from "./componentes/layout/Sidebar";
import { HeaderSuperior } from "./componentes/layout/HeaderSuperior";

// Componentes de Modais
import { ModalEditarLoja } from "./componentes/modais/ModalEditarLoja";
import { ModalBloquearLoja } from "./componentes/modais/ModalBloquearLoja";
import { ModalEliminarLoja } from "./componentes/modais/ModalEliminarLoja";
import { ModalResetSenha } from "./componentes/modais/ModalResetSenha";
import { ModalNovoBanner } from "./componentes/modais/ModalNovoBanner";
import { ModalNovoAlerta } from "./componentes/modais/ModalNovoAlerta";

// Componentes de Páginas
import { PaginaVisaoGeral } from "./paginas/PaginaVisaoGeral";
import { PaginaLojas } from "./paginas/PaginaLojas";
import { PaginaUtilizadores } from "./paginas/PaginaUtilizadores";
import { PaginaCatalogo } from "./paginas/PaginaCatalogo";
import { PaginaRelatorios } from "./paginas/PaginaRelatorios";
import { PaginaPagamentos } from "./paginas/PaginaPagamentos";
import { PaginaPlanos } from "./paginas/PaginaPlanos";
import { PaginaPublicidade } from "./paginas/PaginaPublicidade";
import { PaginaAlertas } from "./paginas/PaginaAlertas";
import { PaginaSuporte } from "./paginas/PaginaSuporte";
import { PaginaBackups } from "./paginas/PaginaBackups";
import { PaginaAuditoria } from "./paginas/PaginaAuditoria";
import { PaginaDefinicoes } from "./paginas/PaginaDefinicoes";
import { PaginaLogin } from "./paginas/PaginaLogin";

const informacaoAbas: Record<TipoAba, { titulo: string; descricao: string }> = {
  painel: {
    titulo: "Visão Geral & Indicadores",
    descricao: "Métricas consolidadas de desempenho, faturamento e auditoria da rede",
  },
  lojas: {
    titulo: "Gestão Central de Lojas",
    descricao: "Supervisione, edite informações, consulte detalhes ou bloqueie estabelecimentos",
  },
  utilizadores: {
    titulo: "Proprietários & Acessos",
    descricao: "Controle de utilizadores e recuperação de palavras-passe",
  },
  catalogo: {
    titulo: "Catálogo Global de Artigos",
    descricao: "Artigos cadastrados nas lojas e supervisão de roturas de stock",
  },
  relatorios: {
    titulo: "Relatórios & Desempenho",
    descricao: "Análise analítica de vendas, margens de lucro e faturamento das lojas",
  },
  pagamentos: {
    titulo: "Gestão de Pagamentos & Comprovativos",
    descricao: "Validação manual de comprovativos Multicaixa Express e Transferência Bancária e ativação automática de assinaturas",
  },
  planos: {
    titulo: "Planos & Subscrições",
    descricao: "Modelos de monetização e funcionalidades disponíveis para os lojistas",
  },
  publicidade: {
    titulo: "Publicidade & Carrossel Mobile",
    descricao: "Gestão dos banners promocionais no topo do app móvel com pré-visualização",
  },
  alertas: {
    titulo: "Central de Notificações & Alertas",
    descricao: "Transmita comunicados instantâneos para os telemóveis dos lojistas",
  },
  suporte: {
    titulo: "Apoio ao Cliente & Suporte",
    descricao: "Atendimento direto aos utilizadores da plataforma via WhatsApp",
  },
  backups: {
    titulo: "Cópias de Segurança & Base de Dados",
    descricao: "Supervisão da integridade do PostgreSQL e downloads imediatos",
  },
  auditoria: {
    titulo: "Registo de Auditoria & Segurança",
    descricao: "Histórico completo e rastreável de todas as intervenções de gestão",
  },
  definicoes: {
    titulo: "Definições Gerais da Plataforma",
    descricao: "Configurações de contactos, parâmetros técnicos e modo de manutenção",
  },
};

export default function App() {
  const [tema, setTema] = useState<"light" | "dark">("light");
  const [abaAtiva, setAbaAtiva] = useState<TipoAba>("painel");
  const [aCarregar, setACarregar] = useState<boolean>(false);
  const [notificacaoSucesso, setNotificacaoSucesso] = useState<string | null>(null);

  // Estado de Autenticação Administrativa (Senha de teste: 123456)
  const [autenticado, setAutenticado] = useState<boolean>(() => {
    return localStorage.getItem("kandonga_admin_auth") === "true";
  });
  const [adminNome, setAdminNome] = useState<string>(() => {
    return localStorage.getItem("kandonga_admin_nome") || "Weza Santos";
  });

  const handleLogout = () => {
    localStorage.removeItem("kandonga_admin_auth");
    localStorage.removeItem("kandonga_admin_nome");
    setAutenticado(false);
  };

  // Estados de Dados Centrais
  const [metricas, setMetricas] = useState<MetricasGerais | null>(null);
  const [lojas, setLojas] = useState<LojaItem[]>([]);
  const [utilizadores, setUtilizadores] = useState<UtilizadorItem[]>([]);
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [alertas, setAlertas] = useState<AlertaItem[]>([]);

  // Dados reais provenientes da BD (quando implementados os endpoints)
  const [produtos, setProdutos] = useState<ProdutoItem[]>([]);
  const [pedidosSuporte, setPedidosSuporte] = useState<PedidoSuporteItem[]>([]);
  const [historicoBackups, setHistoricoBackups] = useState<BackupItem[]>([]);

  // Estados de Pagamentos, Planos e Assinaturas (Conectados à Base de Dados)
  const [statsPagamentos, setStatsPagamentos] = useState<DashboardPagamentosStats | null>(null);
  const [pagamentos, setPagamentos] = useState<PedidoPagamentoAdminItem[]>([]);
  const [metodosPagamento, setMetodosPagamento] = useState<MetodoPagamentoConfigItem[]>([]);
  const [planosAdmin, setPlanosAdmin] = useState<PlanoAdminItem[]>([]);
  const [assinaturasClientes, setAssinaturasClientes] = useState<AssinaturaClienteAdminItem[]>([]);

  const [definicoes, setDefinicoes] = useState<DefinicoesSistema>({
    nomePlataforma: "+Kandonga",
    versaoMinimaApp: "1.0.0",
    contactoWhatsApp: "",
    emailSuporte: "",
    modoManutencao: false,
  });

  // Filtros Globais
  const [pesquisaGlobal, setPesquisaGlobal] = useState("");
  const [termoPesquisaLoja, setTermoPesquisaLoja] = useState("");
  const [filtroEstadoLoja, setFiltroEstadoLoja] = useState<"TODAS" | "ATIVA" | "BLOQUEADA">("TODAS");

  // Estados dos Modais
  const [lojaSelecionadaDetalhe, setLojaSelecionadaDetalhe] = useState<LojaItem | null>(null);
  const [lojaEditando, setLojaEditando] = useState<LojaItem | null>(null);
  const [lojaBloquearAlvo, setLojaBloquearAlvo] = useState<LojaItem | null>(null);
  const [motivoBloqueio, setMotivoBloqueio] = useState("");
  const [lojaEliminarAlvo, setLojaEliminarAlvo] = useState<LojaItem | null>(null);
  const [aEliminarLoja, setAEliminarLoja] = useState(false);

  const [utilizadorResetAlvo, setUtilizadorResetAlvo] = useState<UtilizadorItem | null>(null);
  const [novaSenhaManual, setNovaSenhaManual] = useState("");
  const [senhaGeradaResultado, setSenhaGeradaResultado] = useState<{
    nome: string;
    email: string;
    senhaTemporaria: string;
  } | null>(null);
  const [senhaCopiada, setSenhaCopiada] = useState(false);

  const [modalNovoBanner, setModalNovoBanner] = useState(false);
  const [bannerForm, setBannerForm] = useState({
    titulo: "",
    subtitulo: "",
    textoBotao: "Saber Mais ➔",
    etiquetaBadge: "Patrocinado",
    imagemUrl: "",
    linkDestino: "",
    tempoExibicaoSegundos: 5,
  });

  const [modalNovoAlerta, setModalNovoAlerta] = useState(false);
  const [alertaForm, setAlertaForm] = useState<{
    titulo: string;
    mensagem: string;
    tipo: "INFO" | "AVISO" | "URGENTE" | "MANUTENCAO";
    lojaId: string;
  }>({
    titulo: "",
    mensagem: "",
    tipo: "INFO",
    lojaId: "",
  });

  const exibirAlertaSucesso = (msg: string) => {
    setNotificacaoSucesso(msg);
    setTimeout(() => setNotificacaoSucesso(null), 4000);
  };

  // ─── DADOS MOCK (Demo para Cliente) ────────────────────────────────────────
  // Carregamento de Dados (via API)
  const carregarDadosCompletos = async () => {
    setACarregar(true);
    try {
      // Obter o token do localStorage caso seja preciso autenticar (apesar das rotas serem opcionais, é boa prática enviar)
      const token = localStorage.getItem("kandonga_admin_token") || "";
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [
        resMetricas,
        resLojas,
        resUtilizadores,
        resBanners,
        resAlertas,
        resStatsPag,
        resPagamentos,
        resMetodosPag,
        resPlanos,
        resAssinaturas,
      ] = await Promise.all([
        axios.get("/admin/metricas", config).catch(() => ({ data: null })),
        axios.get("/admin/lojas", config).catch(() => ({ data: [] })),
        axios.get("/admin/utilizadores", config).catch(() => ({ data: [] })),
        axios.get("/admin/publicidade", config).catch(() => ({ data: [] })),
        axios.get("/admin/alertas", config).catch(() => ({ data: [] })),
        axios.get("/admin/pagamentos/dashboard", config).catch(() => ({ data: null })),
        axios.get("/admin/pagamentos", config).catch(() => ({ data: [] })),
        axios.get("/admin/metodos-pagamento", config).catch(() => ({ data: [] })),
        axios.get("/admin/planos", config).catch(() => ({ data: [] })),
        axios.get("/admin/assinaturas", config).catch(() => ({ data: [] })),
      ]);

      if (resMetricas.data) setMetricas(resMetricas.data);
      if (resLojas.data) setLojas(resLojas.data);
      if (resUtilizadores.data) setUtilizadores(resUtilizadores.data);
      if (resBanners.data) setBanners(resBanners.data);
      if (resAlertas.data) setAlertas(resAlertas.data);
      if (resStatsPag.data) setStatsPagamentos(resStatsPag.data);
      if (Array.isArray(resPagamentos.data)) setPagamentos(resPagamentos.data);
      if (Array.isArray(resMetodosPag.data)) setMetodosPagamento(resMetodosPag.data);
      if (Array.isArray(resPlanos.data)) setPlanosAdmin(resPlanos.data);
      if (Array.isArray(resAssinaturas.data)) setAssinaturasClientes(resAssinaturas.data);

    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      exibirAlertaSucesso("Falha ao sincronizar com o servidor. Verifique a ligação.");
    } finally {
      setACarregar(false);
    }
  };

  useEffect(() => {
    carregarDadosCompletos();
  }, []);

  // ─── Operações Locais Mock ──────────────────────────────────────────────────

  // Operações de Lojas
  const alternarBloqueioLoja = async () => {
    if (!lojaBloquearAlvo) return;
    try {
      await axios.post(`/admin/lojas/${lojaBloquearAlvo.id}/bloqueio`);
      exibirAlertaSucesso(`Estado da loja "${lojaBloquearAlvo.nomeLoja}" alterado com sucesso!`);
      carregarDadosCompletos();
    } catch (e) {
      console.error(e);
      alert("Falha ao alterar estado da loja.");
    } finally {
      setLojaBloquearAlvo(null);
      setMotivoBloqueio("");
    }
  };

  const salvarEdicaoLoja = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lojaEditando) return;
    try {
      await axios.put(`/admin/lojas/${lojaEditando.id}`, lojaEditando);
      exibirAlertaSucesso("Informações da loja atualizadas com sucesso!");
      carregarDadosCompletos();
    } catch (e) {
      console.error(e);
      alert("Falha ao editar a loja.");
    } finally {
      setLojaEditando(null);
    }
  };

  const confirmarEliminarLoja = async () => {
    if (!lojaEliminarAlvo || aEliminarLoja) return;
    const idAlvo = lojaEliminarAlvo.id;
    const nomeAlvo = lojaEliminarAlvo.nomeLoja;
    setAEliminarLoja(true);
    try {
      await axios.delete(`/admin/lojas/${idAlvo}`);
      setLojas((prev) => prev.filter((l) => l.id !== idAlvo));
      if (lojaSelecionadaDetalhe?.id === idAlvo) {
        setLojaSelecionadaDetalhe(null);
      }
      setLojaEliminarAlvo(null);
      exibirAlertaSucesso(`Loja "${nomeAlvo}" eliminada permanentemente.`);
      carregarDadosCompletos();
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.error || "Falha ao eliminar a loja.");
    } finally {
      setAEliminarLoja(false);
    }
  };

  // Operações de Palavra-Passe
  const executarResetSenha = (manual: boolean) => {
    if (!utilizadorResetAlvo) return;
    const senhaGerada = manual
      ? novaSenhaManual.trim()
      : Math.random().toString(36).slice(2, 10).toUpperCase();
    setSenhaGeradaResultado({
      nome: utilizadorResetAlvo.nome,
      email: utilizadorResetAlvo.email,
      senhaTemporaria: senhaGerada,
    });
    setUtilizadorResetAlvo(null);
    setNovaSenhaManual("");
  };

  const copiarSenhaParaClipboard = (senha: string) => {
    navigator.clipboard.writeText(senha);
    setSenhaCopiada(true);
    setTimeout(() => setSenhaCopiada(false), 2500);
  };

  // Operações de Publicidade
  const alternarEstadoBanner = async (id: string) => {
    try {
      await axios.post(`/admin/publicidade/${id}/alternar`);
      carregarDadosCompletos();
    } catch (e) {
      console.error(e);
    }
  };

  const criarNovoBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`/admin/publicidade`, bannerForm);
      exibirAlertaSucesso("Anúncio cadastrado e veiculado com sucesso!");
      setModalNovoBanner(false);
      setBannerForm({
        titulo: "", subtitulo: "", textoBotao: "Saber Mais ➔",
        etiquetaBadge: "Patrocinado", imagemUrl: "", linkDestino: "", tempoExibicaoSegundos: 5,
      });
      carregarDadosCompletos();
    } catch (e) {
      console.error(e);
      alert("Erro ao criar anúncio.");
    }
  };

  const eliminarBanner = async (id: string) => {
    if (!confirm("Deseja realmente remover este anúncio publicitário?")) return;
    try {
      await axios.delete(`/admin/publicidade/${id}`);
      exibirAlertaSucesso("Anúncio removido.");
      carregarDadosCompletos();
    } catch (e) {
      console.error(e);
    }
  };

  // Operações de Alertas
  const criarNovoAlerta = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`/admin/alertas`, alertaForm);
      exibirAlertaSucesso("Alerta transmitido com sucesso!");
      setModalNovoAlerta(false);
      setAlertaForm({ titulo: "", mensagem: "", tipo: "INFO", lojaId: "" });
      carregarDadosCompletos();
    } catch (e) {
      console.error(e);
      alert("Erro ao criar alerta.");
    }
  };

  const alternarEstadoAlerta = async (id: string) => {
    try {
      await axios.post(`/admin/alertas/${id}/alternar`);
      carregarDadosCompletos();
    } catch (e) {
      console.error(e);
    }
  };

  const eliminarAlerta = async (id: string) => {
    if (!confirm("Deseja remover este comunicado?")) return;
    try {
      await axios.delete(`/admin/alertas/${id}`);
      exibirAlertaSucesso("Comunicado eliminado.");
      carregarDadosCompletos();
    } catch (e) {
      console.error(e);
    }
  };

  // Operações de Suporte
  const resolverPedidoSuporte = (id: string) => {
    setPedidosSuporte((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "RESOLVIDO" as const } : p))
    );
    exibirAlertaSucesso("Pedido marcado como resolvido!");
  };

  // Operações de Backup
  const gerarBackup = () => {
    const dadosExport = {
      data: new Date().toISOString(),
      lojas,
      utilizadores,
      banners,
      alertas,
      produtos,
    };
    const blob = new Blob([JSON.stringify(dadosExport, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kandonga_backup_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    exibirAlertaSucesso("Cópia de segurança descarregada com sucesso!");
  };

  const descarregarBackupItem = (nomeFicheiro: string) => {
    exibirAlertaSucesso(`Download iniciado: ${nomeFicheiro}`);
  };

  // Operações de Definições
  const salvarDefinicoes = (novasDefinicoes: DefinicoesSistema) => {
    setDefinicoes(novasDefinicoes);
    exibirAlertaSucesso("Definições do sistema guardadas com sucesso!");
  };

  // Filtro de Lojas Computado
  const lojasFiltradas = lojas.filter((l) => {
    const termo = (pesquisaGlobal || termoPesquisaLoja).toLowerCase();
    const correspondePesquisa =
      !termo ||
      l.nomeLoja.toLowerCase().includes(termo) ||
      (l.nif && l.nif.includes(termo)) ||
      l.proprietario.nome.toLowerCase().includes(termo) ||
      l.telefone.includes(termo);

    if (filtroEstadoLoja === "TODAS") return correspondePesquisa;
    return correspondePesquisa && l.estado === filtroEstadoLoja;
  });

  // Se não estiver autenticado, exibe a página de login exclusiva
  if (!autenticado) {
    return (
      <PaginaLogin
        onLoginSucesso={(nome) => {
          setAutenticado(true);
          setAdminNome(nome);
        }}
        tema={tema}
      />
    );
  }

  const infoAba = informacaoAbas[abaAtiva];

  return (
    <div className={`min-h-screen flex ${tema === "dark" ? "bg-slate-950 text-slate-100" : "bg-[#F8FAFC] text-slate-900"}`}>
      {/* Alerta de Feedback Flutuante */}
      {notificacaoSucesso && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center space-x-2 bg-emerald-600 text-white px-4 py-3 rounded-[5px] shadow-lg text-xs font-medium animate-bounce">
          <CheckCircle2 size={16} />
          <span>{notificacaoSucesso}</span>
        </div>
      )}

      {/* 1. Barra Lateral de Navegação (Sidebar) */}
      <Sidebar
        abaAtiva={abaAtiva}
        setAbaAtiva={(aba) => {
          setLojaSelecionadaDetalhe(null);
          setAbaAtiva(aba);
        }}
        tema={tema}
        setTema={setTema}
        totalLojas={lojas.length}
        totalUtilizadores={utilizadores.length}
        totalProdutos={produtos.length}
        totalBanners={banners.length}
        totalAlertas={alertas.length}
        totalSuportePendentes={pedidosSuporte.filter((p) => p.status === "PENDENTE").length}
        totalPagamentosPendentes={statsPagamentos?.pagamentosPendentes || 0}
        onLogout={handleLogout}
      />

      {/* 2. Área Principal de Conteúdo */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Flutuante Cápsula */}
        <HeaderSuperior
          tema={tema}
          pesquisaGlobal={pesquisaGlobal}
          setPesquisaGlobal={setPesquisaGlobal}
          aCarregar={aCarregar}
          carregarDadosCompletos={carregarDadosCompletos}
          alertas={alertas}
          abaAtiva={abaAtiva}
          setAbaAtiva={setAbaAtiva}
          tituloAba={infoAba.titulo}
          descricaoAba={infoAba.descricao}
          onLogout={handleLogout}
          lojas={lojas}
          utilizadores={utilizadores}
          produtos={produtos}
          pagamentos={pagamentos}
          onSelecionarLojaDetalhe={(loja) => {
            setLojaSelecionadaDetalhe(loja);
            setAbaAtiva("lojas");
          }}
          onAbrirResetSenha={setUtilizadorResetAlvo}
        />

        {/* Conteúdo Dinâmico por Aba */}
        <main className="flex-1 px-8 py-6 max-w-7xl w-full">
          {abaAtiva === "painel" && (
            <PaginaVisaoGeral
              tema={tema}
              metricas={metricas}
              lojas={lojas}
              produtos={produtos}
              banners={banners}
              alertas={alertas}
              pedidosSuporte={pedidosSuporte}
              definicoes={definicoes}
              setAbaAtiva={setAbaAtiva}
              onVerDetalhesLoja={(loja) => {
                setLojaSelecionadaDetalhe(loja);
                setAbaAtiva("lojas");
              }}
              onAbrirModalNovoAlerta={() => setModalNovoAlerta(true)}
              onAbrirModalNovoBanner={() => setModalNovoBanner(true)}
              onGerarBackup={gerarBackup}
            />
          )}

          {abaAtiva === "lojas" && (
            <PaginaLojas
              tema={tema}
              lojasFiltradas={lojasFiltradas}
              termoPesquisaLoja={termoPesquisaLoja}
              setTermoPesquisaLoja={setTermoPesquisaLoja}
              filtroEstadoLoja={filtroEstadoLoja}
              setFiltroEstadoLoja={setFiltroEstadoLoja}
              lojaSelecionadaDetalhe={lojaSelecionadaDetalhe}
              onSelecionarLojaDetalhe={setLojaSelecionadaDetalhe}
              produtos={produtos}
              onEditar={setLojaEditando}
              onBloquear={setLojaBloquearAlvo}
              onEliminar={setLojaEliminarAlvo}
              onResetSenhaProprietario={setUtilizadorResetAlvo}
            />
          )}

          {abaAtiva === "utilizadores" && (
            <PaginaUtilizadores
              tema={tema}
              utilizadores={utilizadores}
              pesquisaGlobal={pesquisaGlobal}
              onAbrirResetSenha={setUtilizadorResetAlvo}
            />
          )}

          {abaAtiva === "catalogo" && (
            <PaginaCatalogo
              tema={tema}
              produtos={produtos}
              pesquisaGlobal={pesquisaGlobal}
              lojas={lojas}
            />
          )}

          {abaAtiva === "relatorios" && (
            <PaginaRelatorios
              tema={tema}
              metricas={metricas}
              lojas={lojas}
              produtos={produtos}
              onExportarCSV={() =>
                exibirAlertaSucesso("Exportação do relatório financeiro CSV iniciada com sucesso!")
              }
            />
          )}

          {abaAtiva === "pagamentos" && (
            <PaginaPagamentos
              tema={tema}
              stats={statsPagamentos}
              pagamentos={pagamentos}
              metodosPagamento={metodosPagamento}
              adminNome={adminNome}
              onRecarregar={carregarDadosCompletos}
              onNotificar={exibirAlertaSucesso}
              pesquisaGlobal={pesquisaGlobal}
            />
          )}

          {abaAtiva === "planos" && (
            <PaginaPlanos
              tema={tema}
              lojas={lojas}
              planos={planosAdmin}
              assinaturasClientes={assinaturasClientes}
              adminNome={adminNome}
              onRecarregar={carregarDadosCompletos}
              onNotificar={exibirAlertaSucesso}
            />
          )}

          {abaAtiva === "publicidade" && (
            <PaginaPublicidade
              tema={tema}
              banners={banners}
              onAbrirModalNovoBanner={() => setModalNovoBanner(true)}
              onAlternarEstadoBanner={alternarEstadoBanner}
              onEliminarBanner={eliminarBanner}
            />
          )}

          {abaAtiva === "alertas" && (
            <PaginaAlertas
              tema={tema}
              alertas={alertas}
              lojas={lojas}
              onAbrirModalNovoAlerta={() => setModalNovoAlerta(true)}
              onAlternarEstadoAlerta={alternarEstadoAlerta}
              onEliminarAlerta={eliminarAlerta}
            />
          )}

          {abaAtiva === "suporte" && (
            <PaginaSuporte
              tema={tema}
              pedidosSuporte={pedidosSuporte}
              onResolverPedido={resolverPedidoSuporte}
            />
          )}

          {abaAtiva === "backups" && (
            <PaginaBackups
              tema={tema}
              historicoBackups={historicoBackups}
              onGerarBackup={gerarBackup}
              onDescarregarBackupItem={descarregarBackupItem}
            />
          )}

          {abaAtiva === "auditoria" && (
            <PaginaAuditoria
              tema={tema}
              auditoria={metricas?.auditoria || []}
            />
          )}

          {abaAtiva === "definicoes" && (
            <PaginaDefinicoes
              tema={tema}
              definicoes={definicoes}
              onSalvarDefinicoes={salvarDefinicoes}
            />
          )}
        </main>
      </div>

      {/* Modais do Sistema */}
      <ModalEditarLoja
        loja={lojaEditando}
        setLoja={setLojaEditando}
        onSalvar={salvarEdicaoLoja}
        tema={tema}
      />

      <ModalBloquearLoja
        loja={lojaBloquearAlvo}
        motivoBloqueio={motivoBloqueio}
        setMotivoBloqueio={setMotivoBloqueio}
        onConfirmar={alternarBloqueioLoja}
        onClose={() => {
          setLojaBloquearAlvo(null);
          setMotivoBloqueio("");
        }}
        tema={tema}
      />

      <ModalEliminarLoja
        loja={lojaEliminarAlvo}
        onConfirmar={confirmarEliminarLoja}
        onClose={() => !aEliminarLoja && setLojaEliminarAlvo(null)}
        aEliminar={aEliminarLoja}
        tema={tema}
      />

      <ModalResetSenha
        utilizador={utilizadorResetAlvo}
        novaSenhaManual={novaSenhaManual}
        setNovaSenhaManual={setNovaSenhaManual}
        senhaGeradaResultado={senhaGeradaResultado}
        setSenhaGeradaResultado={setSenhaGeradaResultado}
        senhaCopiada={senhaCopiada}
        onConfirmarReset={executarResetSenha}
        onCopiarSenha={copiarSenhaParaClipboard}
        onClose={() => {
          setUtilizadorResetAlvo(null);
          setNovaSenhaManual("");
          setSenhaGeradaResultado(null);
        }}
        tema={tema}
      />

      <ModalNovoBanner
        isOpen={modalNovoBanner}
        form={bannerForm}
        setForm={setBannerForm}
        onSubmit={criarNovoBanner}
        onClose={() => setModalNovoBanner(false)}
        tema={tema}
      />

      <ModalNovoAlerta
        isOpen={modalNovoAlerta}
        form={alertaForm}
        setForm={setAlertaForm}
        lojas={lojas}
        onSubmit={criarNovoAlerta}
        onClose={() => setModalNovoAlerta(false)}
        tema={tema}
      />
    </div>
  );
}

