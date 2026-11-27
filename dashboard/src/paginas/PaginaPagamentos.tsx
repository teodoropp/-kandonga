/** @format */

import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Receipt,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Search,
  Filter,
  Eye,
  FileText,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Sliders,
  Phone,
  Building2,
  Calendar,
  CreditCard,
  X,
  Save,
  RefreshCw,
} from "lucide-react";
import {
  DashboardPagamentosStats,
  MetodoPagamentoConfigItem,
  PedidoPagamentoAdminItem,
} from "../types";
import { PaginacaoTabela } from "../componentes/comum/PaginacaoTabela";

interface PaginaPagamentosProps {
  tema: "light" | "dark";
  stats: DashboardPagamentosStats | null;
  pagamentos: PedidoPagamentoAdminItem[];
  metodosPagamento: MetodoPagamentoConfigItem[];
  adminNome: string;
  onRecarregar: () => Promise<void>;
  onNotificar: (msg: string) => void;
  pesquisaGlobal?: string;
}

const API_BASE =
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
    /\/$/,
    ""
  );

function formatarKz(valor: number | undefined | null): string {
  return `${Number(valor || 0).toLocaleString("pt-PT")} Kz`;
}

function formatarDataHora(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const PaginaPagamentos: React.FC<PaginaPagamentosProps> = ({
  tema,
  stats,
  pagamentos,
  metodosPagamento,
  adminNome,
  onRecarregar,
  onNotificar,
  pesquisaGlobal = "",
}) => {
  // Filtros da tabela de pagamentos (Secção 6.2)
  const [pesquisa, setPesquisa] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<string>("TODOS");
  const [filtroMetodo, setFiltroMetodo] = useState<string>("TODOS");
  const [filtroDataInicio, setFiltroDataInicio] = useState<string>("");
  const [filtroDataFim, setFiltroDataFim] = useState<string>("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(10);

  useEffect(() => {
    setPaginaAtual(1);
  }, [pesquisa, pesquisaGlobal, filtroEstado, filtroMetodo, filtroDataInicio, filtroDataFim]);

  // Modal de Detalhes e Validação de Pagamento (Secção 6.3)
  const [pagamentoSelecionado, setPagamentoSelecionado] =
    useState<PedidoPagamentoAdminItem | null>(null);
  const [confirmouRecebimentoReal, setConfirmouRecebimentoReal] =
    useState(false);
  const [modoRejeicao, setModoRejeicao] = useState(false);
  const [motivoRejeicao, setMotivoRejeicao] = useState("");
  const [aProcessarDecisao, setAProcessarDecisao] = useState(false);

  // Modal de Configuração dos Métodos de Pagamento (Secção 5.1)
  const [modalMetodosAberto, setModalMetodosAberto] = useState(false);
  const [metodosEdit, setMetodosEdit] = useState<MetodoPagamentoConfigItem[]>(
    metodosPagamento
  );
  const [aSalvarMetodo, setASalvarMetodo] = useState(false);

  const abrirDetalhesPagamento = async (item: PedidoPagamentoAdminItem) => {
    setConfirmouRecebimentoReal(false);
    setModoRejeicao(false);
    setMotivoRejeicao("");
    setPagamentoSelecionado(item);
    try {
      const res = await axios.get(`/admin/pagamentos/${item.id}`);
      if (res.data) {
        setPagamentoSelecionado(res.data);
      }
    } catch {
      // Mantém os dados da linha caso falhe o detalhe extra
    }
  };

  const aprovarPagamento = async () => {
    if (!pagamentoSelecionado) return;
    if (!confirmouRecebimentoReal) {
      alert(
        "Atenção: Confirme primeiro na caixa de verificação que o dinheiro entrou efetivamente na conta bancária ou no Multicaixa Express."
      );
      return;
    }

    setAProcessarDecisao(true);
    try {
      const res = await axios.post(
        `/admin/pagamentos/${pagamentoSelecionado.id}/aprovar`,
        {
          confirmacaoRecebimentoReal: true,
          adminNome,
        }
      );
      onNotificar(
        res.data?.message ||
          `Pagamento ${pagamentoSelecionado.referencia} aprovado e assinatura ativada!`
      );
      setPagamentoSelecionado(null);
      await onRecarregar();
    } catch (erro: any) {
      alert(
        erro?.response?.data?.error ||
          "Não foi possível aprovar o pagamento."
      );
    } finally {
      setAProcessarDecisao(false);
    }
  };

  const rejeitarPagamento = async () => {
    if (!pagamentoSelecionado) return;
    if (!motivoRejeicao.trim() || motivoRejeicao.trim().length < 5) {
      alert(
        "É obrigatório indicar o motivo da rejeição (mínimo de 5 caracteres) para informar o cliente."
      );
      return;
    }

    setAProcessarDecisao(true);
    try {
      const res = await axios.post(
        `/admin/pagamentos/${pagamentoSelecionado.id}/rejeitar`,
        {
          motivoRejeicao: motivoRejeicao.trim(),
          adminNome,
        }
      );
      onNotificar(
        res.data?.message ||
          `Pagamento ${pagamentoSelecionado.referencia} rejeitado.`
      );
      setPagamentoSelecionado(null);
      await onRecarregar();
    } catch (erro: any) {
      alert(
        erro?.response?.data?.error ||
          "Não foi possível rejeitar o pagamento."
      );
    } finally {
      setAProcessarDecisao(false);
    }
  };

  const salvarMetodoConfig = async (metodo: MetodoPagamentoConfigItem) => {
    setASalvarMetodo(true);
    try {
      await axios.put(`/admin/metodos-pagamento/${metodo.tipo}`, metodo);
      onNotificar(`Configuração de "${metodo.nomeExibicao}" atualizada com sucesso!`);
      await onRecarregar();
    } catch (erro: any) {
      alert(
        erro?.response?.data?.error ||
          "Erro ao guardar configuração do método de pagamento."
      );
    } finally {
      setASalvarMetodo(false);
    }
  };

  // Filtragem local instantânea
  const pagamentosFiltrados = pagamentos.filter((p) => {
    if (filtroEstado !== "TODOS" && p.estado !== filtroEstado) return false;
    if (filtroMetodo !== "TODOS" && p.metodoEscolhido !== filtroMetodo)
      return false;

    if (filtroDataInicio) {
      const inicio = new Date(filtroDataInicio).getTime();
      const dataItem = new Date(
        p.dataSubmissaoComprovativo || p.dataCriacao
      ).getTime();
      if (!isNaN(inicio) && dataItem < inicio) return false;
    }

    if (filtroDataFim) {
      const fim = new Date(filtroDataFim);
      fim.setHours(23, 59, 59, 999);
      const dataItem = new Date(
        p.dataSubmissaoComprovativo || p.dataCriacao
      ).getTime();
      if (!isNaN(fim.getTime()) && dataItem > fim.getTime()) return false;
    }

    const termoBusca = (pesquisa || pesquisaGlobal).trim().toLowerCase();
    if (termoBusca) {
      const match =
        p.referencia.toLowerCase().includes(termoBusca) ||
        p.cliente.nome.toLowerCase().includes(termoBusca) ||
        p.cliente.email.toLowerCase().includes(termoBusca) ||
        (p.cliente.telefone || "").toLowerCase().includes(termoBusca) ||
        p.loja.nomeLoja.toLowerCase().includes(termoBusca) ||
        p.plano.nome.toLowerCase().includes(termoBusca);
      if (!match) return false;
    }

    return true;
  });

  const renderBadgeEstado = (estado: PedidoPagamentoAdminItem["estado"]) => {
    switch (estado) {
      case "PENDENTE_VERIFICACAO":
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-[6px] text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
            <Clock size={11} />
            <span>Pendente de Verificação</span>
          </span>
        );
      case "APROVADO":
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-[6px] text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 size={11} />
            <span>Aprovado</span>
          </span>
        );
      case "REJEITADO":
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-[6px] text-[10px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
            <XCircle size={11} />
            <span>Rejeitado</span>
          </span>
        );
      case "AGUARDANDO_COMPROVATIVO":
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-[6px] text-[10px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">
            <span>Aguardando Comprovativo</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-[6px] text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            <span>Cancelado</span>
          </span>
        );
    }
  };

  const indicadores = stats || {
    totalPagamentosRecebidos: 0,
    valorTotalArrecadado: 0,
    pagamentosPendentes: 0,
    pagamentosAprovados: 0,
    pagamentosRejeitados: 0,
    aguardandoComprovativo: 0,
    assinaturasAtivas: 0,
    assinaturasEssencialAtivas: 0,
    assinaturasExpiradas: 0,
    assinaturasSuspensas: 0,
    assinaturasProximasVencimento: 0,
    receitaMensal: 0,
  };

  const ultimoComprovativo =
    pagamentoSelecionado?.comprovativos?.[0] || null;
  const urlComprovativoCompleto = ultimoComprovativo
    ? `${API_BASE}${ultimoComprovativo.urlVisualizacaoSegura}`
    : null;

  return (
    <div className="space-y-6">
      {/* 1. CABEÇALHO & BOTÃO DE CONFIGURAÇÃO DE DADOS DE PAGAMENTO (Secção 5.1) */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === "dark"
            ? "bg-emerald-950/30 border-emerald-900/60"
            : "bg-[#E8F5EE] border-[#C6E4D4]"
        }`}
      >
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Receipt size={20} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Central de Pagamentos, Comprovativos & Validação Manual
              </h2>
              {indicadores.pagamentosPendentes > 0 && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                    {indicadores.pagamentosPendentes} Pendente(s)
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Analise os comprovativos submetidos via Multicaixa Express ou
              Transferência Bancária, confirme o recebimento real na conta e
              ative automaticamente o Plano Profissional dos clientes.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => {
              setMetodosEdit(metodosPagamento);
              setModalMetodosAberto(true);
            }}
            className="px-3.5 py-2 rounded-[5px] bg-[#006C49] hover:bg-[#005238] text-white text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Sliders size={14} />
            <span>Configurar Multicaixa Express & IBAN</span>
          </button>
        </div>
      </div>

      {/* 2. DASHBOARD DE PAGAMENTOS — 9 INDICADORES REAIS DA BASE DE DADOS (Secção 6.1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Total de Pagamentos Recebidos & 2. Valor Total Arrecadado */}
        <div
          className={`p-4 rounded-[5px] border ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Valor Total Arrecadado
            </span>
            <TrendingUp size={16} className="text-[#006C49]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-[#006C49]">
              {formatarKz(indicadores.valorTotalArrecadado)}
            </span>
            <span className="text-xs font-bold text-slate-500">
              {indicadores.totalPagamentosRecebidos} pagamentos recebidos
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Receita Mensal (Mês Atual):</span>
            <span className="font-bold text-emerald-600">
              {formatarKz(indicadores.receitaMensal)}
            </span>
          </div>
        </div>

        {/* 3. Pagamentos Pendentes, 4. Aprovados, 5. Rejeitados */}
        <div
          className={`p-4 rounded-[5px] border ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Estado dos Pagamentos
            </span>
            <Clock size={16} className="text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline space-x-3">
            <div>
              <span className="text-2xl font-black text-amber-600">
                {indicadores.pagamentosPendentes}
              </span>
              <span className="text-[11px] text-slate-500 ml-1 font-semibold">
                Pendentes
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-emerald-600 font-bold">
              ✓ {indicadores.pagamentosAprovados} Aprovados
            </span>
            <span className="text-rose-600 font-bold">
              ✕ {indicadores.pagamentosRejeitados} Rejeitados
            </span>
            <span className="text-sky-600 font-medium">
              {indicadores.aguardandoComprovativo} s/ comprovativo
            </span>
          </div>
        </div>

        {/* 6. Assinaturas Ativas, 7. Expiradas, 8. Próximas do Vencimento */}
        <div
          className={`p-4 rounded-[5px] border ${
            tema === "dark"
              ? "bg-slate-900/60 border-slate-800"
              : "bg-white border-slate-200/70 shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Assinaturas Profissionais
            </span>
            <CreditCard size={16} className="text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {indicadores.assinaturasAtivas}
              </span>
              <span className="text-[11px] text-emerald-600 ml-1.5 font-bold">
                Ativas (PRO)
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              +{indicadores.assinaturasEssencialAtivas} Essencial
            </span>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-amber-600 font-bold">
              ⏰ {indicadores.assinaturasProximasVencimento} próx. vencimento (≤7d)
            </span>
            <span className="text-rose-600 font-bold">
              {indicadores.assinaturasExpiradas} Expiradas
            </span>
          </div>
        </div>
      </div>

      {/* 3. BARRA DE PESQUISA E FILTROS (Secção 6.2) */}
      <div
        className={`p-4 rounded-[5px] border space-y-3 ${
          tema === "dark"
            ? "bg-slate-900/60 border-slate-800"
            : "bg-white border-slate-200/70 shadow-xs"
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Pesquisa por código, cliente, loja, email ou contacto */}
          <div className="relative flex-1 max-w-md">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              placeholder="Pesquisar por código (KDG-...), cliente, loja, email ou telefone..."
              className={`w-full pl-9 pr-8 py-2 text-xs rounded-[5px] border outline-none ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]"
                  : "bg-slate-50 border-slate-200 text-slate-800 focus:bg-white focus:border-[#006C49]"
              }`}
            />
            {pesquisa && (
              <button
                onClick={() => setPesquisa("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Filtros de Estado, Método e Período */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className={`px-2.5 py-1.5 rounded-[5px] border outline-none font-medium cursor-pointer ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              <option value="TODOS">Todos os Estados</option>
              <option value="PENDENTE_VERIFICACAO">
                Pendentes de Verificação ({indicadores.pagamentosPendentes})
              </option>
              <option value="AGUARDANDO_COMPROVATIVO">
                Aguardando Comprovativo
              </option>
              <option value="APROVADO">Aprovados</option>
              <option value="REJEITADO">Rejeitados</option>
              <option value="CANCELADO">Cancelados</option>
            </select>

            <select
              value={filtroMetodo}
              onChange={(e) => setFiltroMetodo(e.target.value)}
              className={`px-2.5 py-1.5 rounded-[5px] border outline-none font-medium cursor-pointer ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              <option value="TODOS">Todos os Métodos</option>
              <option value="MULTICAIXA_EXPRESS">Multicaixa Express</option>
              <option value="TRANSFERENCIA_BANCARIA">
                Transferência Bancária
              </option>
            </select>

            <input
              type="date"
              value={filtroDataInicio}
              onChange={(e) => setFiltroDataInicio(e.target.value)}
              className={`px-2 py-1.5 rounded-[5px] border outline-none text-[11px] ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
              title="Data inicial"
            />
            <input
              type="date"
              value={filtroDataFim}
              onChange={(e) => setFiltroDataFim(e.target.value)}
              className={`px-2 py-1.5 rounded-[5px] border outline-none text-[11px] ${
                tema === "dark"
                  ? "bg-slate-800 border-slate-700 text-slate-200"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
              title="Data final"
            />
          </div>
        </div>
      </div>

      {/* 4. TABELA DE PAGAMENTOS (Secção 6.2) */}
      <div
        className={`rounded-[5px] border overflow-hidden ${
          tema === "dark"
            ? "bg-slate-900/60 border-slate-800"
            : "bg-white border-slate-200/70 shadow-xs"
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className={`border-b text-[11px] font-semibold text-slate-400 uppercase tracking-wider ${
                tema === "dark"
                  ? "border-slate-800 bg-slate-900"
                  : "border-slate-100 bg-slate-50/80"
              }`}
            >
              <tr>
                <th className="px-4 py-3.5">Código do Pagamento</th>
                <th className="px-4 py-3.5">Cliente & Loja</th>
                <th className="px-4 py-3.5">Email / Contacto</th>
                <th className="px-4 py-3.5">Plano Solicitado</th>
                <th className="px-4 py-3.5">Valor</th>
                <th className="px-4 py-3.5">Método de Pagamento</th>
                <th className="px-4 py-3.5">Data de Submissão</th>
                <th className="px-4 py-3.5">Estado</th>
                <th className="px-4 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {pagamentosFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-slate-400 text-xs"
                  >
                    Nenhum pedido de pagamento encontrado para os filtros
                    selecionados.
                  </td>
                </tr>
              ) : (
                pagamentosFiltrados
                  .slice(
                    (Math.min(paginaAtual, Math.max(1, Math.ceil(pagamentosFiltrados.length / itensPorPagina))) - 1) * itensPorPagina,
                    Math.min(paginaAtual, Math.max(1, Math.ceil(pagamentosFiltrados.length / itensPorPagina))) * itensPorPagina
                  )
                  .map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3.5 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {item.referencia}
                      <span className="block text-[10px] font-sans font-normal text-slate-400">
                        {item.tipoPedido}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        {item.cliente.nome}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        Loja: {item.loja.nomeLoja}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="text-slate-700 dark:text-slate-300">
                        {item.cliente.email}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {item.cliente.telefone || item.loja.telefone}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded-[5px] text-[10px] font-bold bg-[#006C49]/10 text-[#006C49]">
                        {item.plano.nome}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-slate-100">
                      {formatarKz(item.valorEsperado)}
                    </td>

                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {item.metodoEscolhido === "MULTICAIXA_EXPRESS"
                        ? "Multicaixa Express"
                        : "Transferência Bancária"}
                    </td>

                    <td className="px-4 py-3.5 text-slate-500 text-[11px]">
                      {formatarDataHora(
                        item.dataSubmissaoComprovativo || item.dataCriacao
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      {renderBadgeEstado(item.estado)}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => abrirDetalhesPagamento(item)}
                        className="px-3 py-1.5 rounded-[7px] bg-[#006C49] hover:bg-[#005238] text-white text-[11px] font-semibold inline-flex items-center space-x-1 cursor-pointer transition-colors"
                      >
                        <Eye size={12} />
                        <span>
                          {item.estado === "PENDENTE_VERIFICACAO"
                            ? "Validar"
                            : "Detalhes"}
                        </span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <PaginacaoTabela
          paginaAtual={paginaAtual}
          totalItens={pagamentosFiltrados.length}
          itensPorPagina={itensPorPagina}
          onMudarPagina={setPaginaAtual}
          onMudarItensPorPagina={setItensPorPagina}
          tema={tema}
          rotuloItem="pagamentos"
        />
      </div>

      {/* =====================================================================
          5. MODAL DE DETALHES E VALIDAÇÃO DO PAGAMENTO (Secção 6.3)
         ===================================================================== */}
      {pagamentoSelecionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <div
            className={`w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[14px] border p-6 shadow-2xl space-y-5 ${
              tema === "dark"
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {/* Topo do Modal */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex items-center space-x-2.5">
                  <h3 className="text-base font-bold">
                    Pedido de Pagamento #{pagamentoSelecionado.referencia}
                  </h3>
                  {renderBadgeEstado(pagamentoSelecionado.estado)}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Criado em {formatarDataHora(pagamentoSelecionado.dataCriacao)}
                  {pagamentoSelecionado.dataSubmissaoComprovativo
                    ? ` • Comprovativo enviado em ${formatarDataHora(
                        pagamentoSelecionado.dataSubmissaoComprovativo
                      )}`
                    : ""}
                </p>
              </div>
              <button
                onClick={() => setPagamentoSelecionado(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Corpo em 2 Colunas: Dados vs Comprovativo */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              {/* Coluna Esquerda (6 cols): Dados do Cliente, Plano e Declaração */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-4 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px] tracking-wider">
                    1. Dados do Cliente & Loja
                  </h4>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        Loja
                      </span>
                      <span className="font-bold">
                        {pagamentoSelecionado.loja.nomeLoja}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        Cliente / Proprietário
                      </span>
                      <span className="font-bold">
                        {pagamentoSelecionado.cliente.nome}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        E-mail
                      </span>
                      <span>{pagamentoSelecionado.cliente.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        Telefone
                      </span>
                      <span>
                        {pagamentoSelecionado.cliente.telefone ||
                          pagamentoSelecionado.loja.telefone}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px] tracking-wider">
                    2. Plano Solicitado & Valor Esperado
                  </h4>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        Plano
                      </span>
                      <span className="font-bold text-[#006C49]">
                        {pagamentoSelecionado.plano.nome} (
                        {pagamentoSelecionado.tipoPedido})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        Valor Esperado (Oficial)
                      </span>
                      <span className="font-black text-sm text-[#006C49]">
                        {formatarKz(pagamentoSelecionado.valorEsperado)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dados Declarados pelo Cliente no Comprovativo */}
                <div className="p-4 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px] tracking-wider">
                    3. Dados Declarados pelo Cliente
                  </h4>
                  {ultimoComprovativo ? (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Titular da Transferência:
                        </span>
                        <span className="font-bold">
                          {ultimoComprovativo.nomeTitularTransferencia}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Método Declarado:
                        </span>
                        <span className="font-semibold">
                          {ultimoComprovativo.metodoPagamento ===
                          "MULTICAIXA_EXPRESS"
                            ? "Multicaixa Express"
                            : "Transferência Bancária"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Valor Declarado:
                        </span>
                        <span className="font-bold text-emerald-600">
                          {formatarKz(ultimoComprovativo.valorTransferido)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Data da Transferência:
                        </span>
                        <span>
                          {new Date(
                            ultimoComprovativo.dataTransferencia
                          ).toLocaleDateString("pt-PT")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Referência Bancária:
                        </span>
                        <span className="font-mono">
                          {ultimoComprovativo.referenciaBancaria ||
                            "Não informada"}
                        </span>
                      </div>
                      {ultimoComprovativo.observacoes && (
                        <div className="pt-1 border-t border-slate-200/60 dark:border-slate-700">
                          <span className="text-slate-400 block">
                            Observações do Cliente:
                          </span>
                          <p className="italic text-slate-600 dark:text-slate-300">
                            "{ultimoComprovativo.observacoes}"
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-400 py-2">
                      O cliente ainda não submeteu o comprovativo para este
                      pedido.
                    </p>
                  )}
                </div>

                {/* Histórico de Alterações */}
                {pagamentoSelecionado.historico &&
                  pagamentoSelecionado.historico.length > 0 && (
                    <div className="p-4 rounded-[5px] border border-slate-200 dark:border-slate-800 space-y-2 max-h-44 overflow-y-auto">
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px] tracking-wider">
                        4. Histórico de Operações
                      </h4>
                      {pagamentoSelecionado.historico.map((h) => (
                        <div
                          key={h.id}
                          className="text-[11px] pb-1.5 border-b border-slate-100 dark:border-slate-800 last:border-none"
                        >
                          <div className="flex justify-between font-bold">
                            <span>{h.acao}</span>
                            <span className="text-slate-400 font-normal">
                              {formatarDataHora(h.dataCriacao)}
                            </span>
                          </div>
                          <p className="text-slate-500">{h.detalhes}</p>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              {/* Coluna Direita (6 cols): Visualização do Comprovativo (Imagem ou PDF) */}
              <div className="lg:col-span-6 flex flex-col justify-between p-4 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px] tracking-wider">
                    Comprovativo Anexado
                  </h4>
                  {urlComprovativoCompleto && (
                    <a
                      href={urlComprovativoCompleto}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#006C49] hover:underline font-bold inline-flex items-center space-x-1 text-[11px]"
                    >
                      <span>Abrir em Ecrã Inteiro</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                {ultimoComprovativo && urlComprovativoCompleto ? (
                  <div className="flex-1 min-h-[260px] rounded-[5px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden flex items-center justify-center">
                    {ultimoComprovativo.mimeType === "application/pdf" ? (
                      <iframe
                        src={urlComprovativoCompleto}
                        title="Comprovativo PDF"
                        className="w-full h-[320px] border-0"
                      />
                    ) : (
                      <img
                        src={urlComprovativoCompleto}
                        alt="Comprovativo de Transferência"
                        className="max-h-[320px] w-auto object-contain"
                      />
                    )}
                  </div>
                ) : (
                  <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-slate-400">
                    <FileText size={36} className="mb-2 opacity-50" />
                    <p>Sem ficheiro de comprovativo anexado.</p>
                  </div>
                )}

                {ultimoComprovativo && (
                  <div className="text-[11px] text-slate-400 flex justify-between">
                    <span>
                      Ficheiro: {ultimoComprovativo.nomeFicheiroOriginal}
                    </span>
                    <span>
                      {Math.max(
                        1,
                        Math.round(ultimoComprovativo.tamanhoBytes / 1024)
                      )}{" "}
                      KB • {ultimoComprovativo.mimeType}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* SECÇÃO DE DECISÃO ADMINISTRATIVA: APROVAR OU REJEITAR (Secção 6.3) */}
            {pagamentoSelecionado.estado === "PENDENTE_VERIFICACAO" && (
              <div className="p-4 rounded-[5px] border-2 border-[#006C49]/30 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-4">
                <label className="flex items-start space-x-2.5 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={confirmouRecebimentoReal}
                    onChange={(e) =>
                      setConfirmouRecebimentoReal(e.target.checked)
                    }
                    className="mt-0.5 rounded text-[#006C49] focus:ring-[#006C49]"
                  />
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Confirmo manualmente que verifiquei o extrato bancário /
                    Multicaixa Express e que o valor de{" "}
                    <strong className="text-[#006C49]">
                      {formatarKz(pagamentoSelecionado.valorEsperado)}
                    </strong>{" "}
                    deu entrada efetiva na conta. (O comprovativo por si só não
                    dispensa esta verificação).
                  </span>
                </label>

                {modoRejeicao && (
                  <div className="space-y-2 pt-2 border-t border-rose-200 dark:border-rose-900">
                    <label className="block text-xs font-bold text-rose-600">
                      Motivo Obrigatório da Rejeição (será enviado ao cliente):
                    </label>
                    <textarea
                      value={motivoRejeicao}
                      onChange={(e) => setMotivoRejeicao(e.target.value)}
                      placeholder="Ex: O valor ainda não deu entrada na conta bancária ou o comprovativo anexado está ilegível..."
                      className="w-full p-2.5 rounded-[5px] border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-800 text-xs outline-none"
                      rows={2}
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3">
                  {!modoRejeicao ? (
                    <button
                      onClick={() => setModoRejeicao(true)}
                      disabled={aProcessarDecisao}
                      className="px-4 py-2 rounded-[5px] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      Rejeitar Pagamento
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => setModoRejeicao(false)}
                        disabled={aProcessarDecisao}
                        className="px-3 py-2 rounded-[5px] border border-slate-300 text-xs font-semibold cursor-pointer"
                      >
                        Cancelar Rejeição
                      </button>
                      <button
                        onClick={rejeitarPagamento}
                        disabled={aProcessarDecisao}
                        className="px-4 py-2 rounded-[5px] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                      >
                        {aProcessarDecisao
                          ? "A rejeitar..."
                          : "Confirmar Rejeição"}
                      </button>
                    </>
                  )}

                  {!modoRejeicao && (
                    <button
                      onClick={aprovarPagamento}
                      disabled={!confirmouRecebimentoReal || aProcessarDecisao}
                      className={`px-5 py-2 rounded-[5px] text-white text-xs font-bold flex items-center space-x-1.5 transition-all ${
                        confirmouRecebimentoReal
                          ? "bg-[#006C49] hover:bg-[#005238] cursor-pointer shadow-md"
                          : "bg-slate-400 cursor-not-allowed opacity-60"
                      }`}
                    >
                      <CheckCircle2 size={15} />
                      <span>
                        {aProcessarDecisao
                          ? "A aprovar e ativar..."
                          : "Aprovar Pagamento & Ativar Plano Profissional"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          6. MODAL DE CONFIGURAÇÃO DOS MÉTODOS DE PAGAMENTO (Secção 5.1)
         ===================================================================== */}
      {modalMetodosAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <div
            className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[14px] border p-6 shadow-2xl space-y-5 ${
              tema === "dark"
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold">
                  Configuração dos Métodos de Pagamento
                </h3>
                <p className="text-xs text-slate-400">
                  Estes dados são exibidos imediatamente na aplicação mobile
                  quando o cliente solicita o Plano Profissional.
                </p>
              </div>
              <button
                onClick={() => setModalMetodosAberto(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 text-xs">
              {metodosEdit.map((m, idx) => (
                <div
                  key={m.tipo}
                  className="p-4 rounded-[5px] border border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/60 dark:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#006C49]">
                      {m.tipo === "MULTICAIXA_EXPRESS"
                        ? "📱 1. Multicaixa Express"
                        : "🏦 2. Transferência Bancária"}
                    </h4>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={m.ativo}
                        onChange={(e) => {
                          const copia = [...metodosEdit];
                          copia[idx] = { ...m, ativo: e.target.checked };
                          setMetodosEdit(copia);
                        }}
                      />
                      <span className="font-bold">
                        {m.ativo ? "Método Ativo" : "Método Inativo"}
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Nome do Titular *
                      </label>
                      <input
                        type="text"
                        value={m.nomeTitular}
                        onChange={(e) => {
                          const copia = [...metodosEdit];
                          copia[idx] = { ...m, nomeTitular: e.target.value };
                          setMetodosEdit(copia);
                        }}
                        className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Instituição Bancária / Rede
                      </label>
                      <input
                        type="text"
                        value={m.nomeBanco || ""}
                        onChange={(e) => {
                          const copia = [...metodosEdit];
                          copia[idx] = { ...m, nomeBanco: e.target.value };
                          setMetodosEdit(copia);
                        }}
                        className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>

                    {m.tipo === "MULTICAIXA_EXPRESS" ? (
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Número de Telefone Multicaixa Express *
                        </label>
                        <input
                          type="text"
                          value={m.telefoneExpress || ""}
                          onChange={(e) => {
                            const copia = [...metodosEdit];
                            copia[idx] = {
                              ...m,
                              telefoneExpress: e.target.value,
                            };
                            setMetodosEdit(copia);
                          }}
                          className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold"
                        />
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            IBAN *
                          </label>
                          <input
                            type="text"
                            value={m.iban || ""}
                            onChange={(e) => {
                              const copia = [...metodosEdit];
                              copia[idx] = { ...m, iban: e.target.value };
                              setMetodosEdit(copia);
                            }}
                            className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Número da Conta
                          </label>
                          <input
                            type="text"
                            value={m.numeroConta || ""}
                            onChange={(e) => {
                              const copia = [...metodosEdit];
                              copia[idx] = {
                                ...m,
                                numeroConta: e.target.value,
                              };
                              setMetodosEdit(copia);
                            }}
                            className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                          />
                        </div>
                      </>
                    )}

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Instruções de Pagamento para o Cliente
                      </label>
                      <textarea
                        value={m.instrucoes || ""}
                        onChange={(e) => {
                          const copia = [...metodosEdit];
                          copia[idx] = { ...m, instrucoes: e.target.value };
                          setMetodosEdit(copia);
                        }}
                        rows={2}
                        className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => salvarMetodoConfig(m)}
                      disabled={aSalvarMetodo}
                      className="px-4 py-1.5 rounded-[5px] bg-[#006C49] hover:bg-[#005238] text-white font-bold inline-flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Save size={13} />
                      <span>Guardar {m.nomeExibicao}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

