/** @format */

import React, { useState } from "react";
import axios from "axios";
import {
  Check,
  CreditCard,
  TrendingUp,
  Store,
  Zap,
  Calendar,
  CheckCircle2,
  Edit3,
  Plus,
  PauseCircle,
  PlayCircle,
  Gift,
  Eye,
  X,
  ExternalLink,
} from "lucide-react";
import {
  AssinaturaClienteAdminItem,
  LojaItem,
  PlanoAdminItem,
} from "../types";
import { PaginacaoTabela } from "../componentes/comum/PaginacaoTabela";

interface PaginaPlanosProps {
  tema: "light" | "dark";
  lojas: LojaItem[];
  planos?: PlanoAdminItem[];
  assinaturasClientes?: AssinaturaClienteAdminItem[];
  adminNome?: string;
  onRecarregar?: () => Promise<void>;
  onNotificar?: (msg: string) => void;
}

const API_BASE =
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
    /\/$/,
    ""
  );

export const PaginaPlanos: React.FC<PaginaPlanosProps> = ({
  tema,
  planos = [],
  assinaturasClientes = [],
  adminNome = "Weza Santos",
  onRecarregar,
  onNotificar,
}) => {
  // Modal Editar / Criar Plano (Secção 3)
  const [planoEditando, setPlanoEditando] = useState<Partial<PlanoAdminItem> | null>(
    null
  );
  const [aSalvarPlano, setASalvarPlano] = useState(false);

  // Modal Gestão de Assinatura de Cliente (Secção 10)
  const [clienteSelecionado, setClienteSelecionado] =
    useState<AssinaturaClienteAdminItem | null>(null);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [itensPorPagina, setItensPorPagina] = useState(10);
  const [acaoAdmin, setAcaoAdmin] = useState<
    "SUSPENDER" | "REATIVAR" | "ALTERAR_PLANO" | "CONCEDER_GRATUITA"
  >("ALTERAR_PLANO");
  const [codigoPlanoAlvo, setCodigoPlanoAlvo] = useState("PROFISSIONAL");
  const [diasCortesia, setDiasCortesia] = useState("30");
  const [motivoAcao, setMotivoAcao] = useState("");
  const [aProcessarAcao, setAProcessarAcao] = useState(false);

  const listaPlanos: PlanoAdminItem[] =
    planos.length > 0
      ? planos
      : [
          {
            id: "1",
            codigo: "ESSENCIAL",
            nome: "Plano Essencial",
            descricao:
              "Gestão essencial de produtos, vendas diárias e fiados com funcionamento 100% offline.",
            precoMensal: 0,
            moeda: "Kz",
            duracaoDias: 0,
            limiteProdutos: 200,
            limiteUtilizadores: 1,
            destaque: false,
            ativo: true,
            ordem: 1,
            funcionalidades: [
              {
                codigo: "GESTAO_PRODUTOS",
                nome: "Gestão de produtos e categorias",
                incluida: true,
              },
              {
                codigo: "REGISTO_VENDAS",
                nome: "Registo de vendas diárias",
                incluida: true,
              },
              {
                codigo: "REGISTO_FIADOS",
                nome: "Registo básico de fiados",
                incluida: true,
              },
              {
                codigo: "MODO_OFFLINE",
                nome: "Funcionamento 100% offline",
                incluida: true,
              },
            ],
          },
          {
            id: "2",
            codigo: "PROFISSIONAL",
            nome: "Plano Profissional",
            descricao:
              "Multiutilizador, exportação Excel/PDF, backup automático na nuvem, alertas de cobrança e apoio 24/7.",
            precoMensal: 4990,
            moeda: "Kz",
            duracaoDias: 30,
            limiteProdutos: 10000,
            limiteUtilizadores: 10,
            destaque: true,
            ativo: true,
            ordem: 2,
            funcionalidades: [
              {
                codigo: "MULTIUTILIZADOR",
                nome: "Multiutilizador com níveis de permissão",
                incluida: true,
              },
              {
                codigo: "EXPORTACAO_EXCEL_PDF",
                nome: "Exportação de faturas em Excel e PDF",
                incluida: true,
              },
              {
                codigo: "BACKUP_NUVEM_TEMPO_REAL",
                nome: "Backup automático na nuvem em tempo real",
                incluida: true,
              },
              {
                codigo: "ALERTAS_COBRANCA_FIADOS",
                nome: "Alertas automáticos de cobrança de fiados",
                incluida: true,
              },
              {
                codigo: "APOIO_PRIORITARIO_WHATSAPP",
                nome: "Apoio prioritário 24/7 via WhatsApp",
                incluida: true,
              },
            ],
          },
        ];

  const salvarPlano = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planoEditando || !planoEditando.codigo || !planoEditando.nome) return;
    setASalvarPlano(true);
    try {
      await axios.post("/admin/planos", planoEditando);
      onNotificar?.(`Plano "${planoEditando.nome}" guardado na base de dados!`);
      setPlanoEditando(null);
      await onRecarregar?.();
    } catch (erro: any) {
      alert(erro?.response?.data?.error || "Erro ao guardar o plano.");
    } finally {
      setASalvarPlano(false);
    }
  };

  const executarAcaoAssinatura = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clienteSelecionado) return;
    setAProcessarAcao(true);
    try {
      const res = await axios.post(
        `/admin/assinaturas/${clienteSelecionado.lojaId}/gerir`,
        {
          acao: acaoAdmin,
          codigoPlano: codigoPlanoAlvo,
          diasCortesia: Number(diasCortesia) || 30,
          motivo: motivoAcao,
          adminNome,
        }
      );
      onNotificar?.(
        res.data?.message || "Assinatura do cliente atualizada com sucesso!"
      );
      setClienteSelecionado(null);
      setMotivoAcao("");
      await onRecarregar?.();
    } catch (erro: any) {
      alert(
        erro?.response?.data?.error ||
          "Erro ao executar ação na assinatura do cliente."
      );
    } finally {
      setAProcessarAcao(false);
    }
  };

  const totalClientes = Math.max(1, assinaturasClientes.length);
  const clientesProAtivos = assinaturasClientes.filter(
    (c) =>
      c.assinatura?.estado === "ATIVA" &&
      c.assinatura?.planoCodigo !== "ESSENCIAL"
  ).length;
  const precoPro =
    listaPlanos.find((p) => p.codigo === "PROFISSIONAL")?.precoMensal || 4990;
  const mrrKz = clientesProAtivos * precoPro;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === "dark"
            ? "bg-emerald-950/30 border-emerald-900/60"
            : "bg-[#E8F5EE] border-[#C6E4D4]"
        }`}
      >
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <CreditCard size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Gestão de Planos, Preços & Assinaturas de Clientes
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Configure os preços e funcionalidades do Plano Essencial e do
              Plano Profissional diretamente na base de dados e gira as
              assinaturas das lojas.
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            setPlanoEditando({
              codigo: "",
              nome: "",
              descricao: "",
              precoMensal: 9990,
              duracaoDias: 30,
              limiteProdutos: 5000,
              limiteUtilizadores: 5,
              destaque: false,
              ativo: true,
              funcionalidades: listaPlanos[1]?.funcionalidades || [],
            })
          }
          className="px-3.5 py-2 rounded-[5px] bg-[#006C49] hover:bg-[#005238] text-white text-xs font-bold flex items-center space-x-1.5 cursor-pointer shrink-0"
        >
          <Plus size={14} />
          <span>Adicionar Novo Plano</span>
        </button>
      </div>

      {/* Cartões dos Planos Ativos na Base de Dados (Secção 3) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {listaPlanos.map((plano) => {
          const ehPro = plano.codigo !== "ESSENCIAL";
          return (
            <div
              key={plano.codigo}
              className={`p-5 rounded-[5px] border-2 flex flex-col justify-between transition-all ${
                ehPro
                  ? tema === "dark"
                    ? "bg-slate-900/90 border-[#006C49]"
                    : "bg-white border-[#006C49] shadow-md"
                  : tema === "dark"
                    ? "bg-slate-900/60 border-slate-800"
                    : "bg-white border-slate-200/70 shadow-xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-[6px] uppercase tracking-wider ${
                      ehPro
                        ? "bg-[#006C49]/10 text-[#006C49]"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    Código: {plano.codigo}
                  </span>
                  <button
                    onClick={() => setPlanoEditando({ ...plano })}
                    className="text-xs font-semibold text-[#006C49] hover:underline inline-flex items-center space-x-1 cursor-pointer"
                  >
                    <Edit3 size={12} />
                    <span>Editar Preço / Plano</span>
                  </button>
                </div>

                <h3 className="text-lg font-bold mt-3 text-slate-900 dark:text-slate-100">
                  {plano.nome}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {plano.descricao}
                </p>

                <div className="mt-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-3xl font-black text-[#006C49]">
                    {plano.precoMensal.toLocaleString("pt-PT")}{" "}
                    <span className="text-xs font-semibold text-slate-400">
                      {plano.moeda} /{" "}
                      {plano.duracaoDias === 0 ? "Sempre" : "mês"}
                    </span>
                  </p>
                </div>

                <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-200">
                  {(plano.funcionalidades || [])
                    .filter((f) => f.incluida)
                    .map((f) => (
                      <li
                        key={f.codigo}
                        className="flex items-center space-x-2"
                      >
                        <Check
                          size={14}
                          className="text-[#006C49] shrink-0 font-bold"
                        />
                        <span>{f.nome}</span>
                      </li>
                    ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-5 flex items-center justify-between text-[11px] text-slate-400">
                <span>Limite: {plano.limiteProdutos} artigos</span>
                <span>Até {plano.limiteUtilizadores} utilizador(es)</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabela de Gestão de Clientes e Assinaturas (Secção 10) */}
      <div
        className={`rounded-[5px] border overflow-hidden ${
          tema === "dark"
            ? "bg-slate-900/60 border-slate-800"
            : "bg-white border-slate-200/70 shadow-xs"
        }`}
      >
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Gestão de Clientes, Assinaturas e Comprovativos
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Consulte o plano atual, estado, datas de início/expiração,
              comprovativos e execute ações administrativas auditadas (MRR
              Atual: {mrrKz.toLocaleString("pt-PT")} Kz/mês)
            </p>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            {assinaturasClientes.length} Clientes Registados
          </span>
        </div>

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
                <th className="px-4 py-3.5">Cliente & Loja</th>
                <th className="px-4 py-3.5">Plano Atual</th>
                <th className="px-4 py-3.5">Estado da Assinatura</th>
                <th className="px-4 py-3.5">Início / Expiração</th>
                <th className="px-4 py-3.5">Pagamentos & Comprovativos</th>
                <th className="px-4 py-3.5 text-right">Ações Administrativas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {assinaturasClientes
                .slice(
                  (Math.min(paginaAtual, Math.max(1, Math.ceil(assinaturasClientes.length / itensPorPagina))) - 1) * itensPorPagina,
                  Math.min(paginaAtual, Math.max(1, Math.ceil(assinaturasClientes.length / itensPorPagina))) * itensPorPagina
                )
                .map((c) => {
                const ass = c.assinatura;
                const ultimoPag = c.historicoPagamentos?.[0] || null;
                const ultimoComp = ultimoPag?.comprovativos?.[0] || null;

                return (
                  <tr
                    key={c.lojaId}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900 dark:text-slate-100">
                        {c.nomeLoja}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {c.proprietario.nome} • {c.proprietario.email}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-[6px] text-[10px] font-bold ${
                          ass?.planoCodigo === "PROFISSIONAL"
                            ? "bg-[#006C49]/15 text-[#006C49] border border-[#006C49]/30"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {ass?.planoNome || "Plano Essencial"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-[6px] text-[10px] font-bold ${
                          ass?.estado === "ATIVA"
                            ? "bg-emerald-500/15 text-emerald-700"
                            : ass?.estado === "SUSPENSA" ||
                                ass?.estado === "EXPIRADA"
                              ? "bg-rose-500/15 text-rose-700"
                              : "bg-amber-500/15 text-amber-700"
                        }`}
                      >
                        {ass?.estado || "ATIVA"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-[11px] text-slate-500">
                      <div>
                        Início:{" "}
                        {ass?.dataInicio
                          ? new Date(ass.dataInicio).toLocaleDateString("pt-PT")
                          : "—"}
                      </div>
                      <div>
                        Expira:{" "}
                        {ass?.dataExpiracao
                          ? new Date(ass.dataExpiracao).toLocaleDateString(
                              "pt-PT"
                            )
                          : "Sempre"}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-[11px]">
                      {ultimoPag ? (
                        <div>
                          <span className="font-mono font-bold">
                            {ultimoPag.referencia}
                          </span>{" "}
                          ({ultimoPag.estado})
                          {ultimoComp && (
                            <a
                              href={`${API_BASE}${ultimoComp.urlVisualizacaoSegura}`}
                              target="_blank"
                              rel="noreferrer"
                              className="block text-[#006C49] hover:underline font-semibold"
                            >
                              Ver Comprovativo ➔
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">Sem pagamentos</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => {
                          setClienteSelecionado(c);
                          setCodigoPlanoAlvo(
                            c.assinatura?.planoCodigo || "PROFISSIONAL"
                          );
                          setAcaoAdmin("ALTERAR_PLANO");
                          setMotivoAcao("");
                        }}
                        className="px-3 py-1.5 rounded-[7px] bg-[#006C49] hover:bg-[#005238] text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Gerir Assinatura
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PaginacaoTabela
          paginaAtual={paginaAtual}
          totalItens={assinaturasClientes.length}
          itensPorPagina={itensPorPagina}
          onMudarPagina={setPaginaAtual}
          onMudarItensPorPagina={setItensPorPagina}
          tema={tema}
          rotuloItem="assinaturas"
        />
      </div>

      {/* Modal de Edição / Criação de Plano (Secção 3) */}
      {planoEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <form
            onSubmit={salvarPlano}
            className={`w-full max-w-md rounded-[12px] border p-6 shadow-2xl space-y-4 text-xs ${
              tema === "dark"
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold">
                Configurar Plano na Base de Dados
              </h3>
              <button
                type="button"
                onClick={() => setPlanoEditando(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">
                  Código Único do Plano *
                </label>
                <input
                  type="text"
                  required
                  value={planoEditando.codigo || ""}
                  onChange={(e) =>
                    setPlanoEditando({
                      ...planoEditando,
                      codigo: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="Ex: PROFISSIONAL"
                  className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Nome Comercial do Plano *
                </label>
                <input
                  type="text"
                  required
                  value={planoEditando.nome || ""}
                  onChange={(e) =>
                    setPlanoEditando({ ...planoEditando, nome: e.target.value })
                  }
                  placeholder="Ex: Plano Profissional"
                  className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">
                    Preço Mensal (Kz) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={planoEditando.precoMensal ?? 0}
                    onChange={(e) =>
                      setPlanoEditando({
                        ...planoEditando,
                        precoMensal: Number(e.target.value),
                      })
                    }
                    className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    Duração (Dias, 0=Sempre)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={planoEditando.duracaoDias ?? 30}
                    onChange={(e) =>
                      setPlanoEditando({
                        ...planoEditando,
                        duracaoDias: Number(e.target.value),
                      })
                    }
                    className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Descrição</label>
                <textarea
                  value={planoEditando.descricao || ""}
                  onChange={(e) =>
                    setPlanoEditando({
                      ...planoEditando,
                      descricao: e.target.value,
                    })
                  }
                  rows={2}
                  className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPlanoEditando(null)}
                className="px-3.5 py-2 rounded-[5px] border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={aSalvarPlano}
                className="px-4 py-2 rounded-[5px] bg-[#006C49] text-white font-bold cursor-pointer"
              >
                {aSalvarPlano ? "A guardar..." : "Guardar Plano"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal de Gestão Administrativa da Assinatura de um Cliente (Secção 10) */}
      {clienteSelecionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
          <form
            onSubmit={executarAcaoAssinatura}
            className={`w-full max-w-lg rounded-[12px] border p-6 shadow-2xl space-y-4 text-xs ${
              tema === "dark"
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold">
                  Gerir Assinatura: {clienteSelecionado.nomeLoja}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Proprietário: {clienteSelecionado.proprietario.nome} (
                  {clienteSelecionado.proprietario.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClienteSelecionado(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block font-semibold">
                Selecione a Ação Administrativa:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "ALTERAR_PLANO", label: "Alterar Plano Manualmente" },
                  {
                    id: "CONCEDER_GRATUITA",
                    label: "Conceder Assinatura Gratuita",
                  },
                  { id: "SUSPENDER", label: "Suspender Assinatura" },
                  { id: "REATIVAR", label: "Reativar Assinatura" },
                ].map((op) => (
                  <button
                    type="button"
                    key={op.id}
                    onClick={() => setAcaoAdmin(op.id as any)}
                    className={`p-2.5 rounded-[5px] border text-left font-bold cursor-pointer ${
                      acaoAdmin === op.id
                        ? "border-[#006C49] bg-[#006C49]/10 text-[#006C49]"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {op.label}
                  </button>
                ))}
              </div>

              {(acaoAdmin === "ALTERAR_PLANO" ||
                acaoAdmin === "CONCEDER_GRATUITA") && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-semibold mb-1">
                      Plano a Atribuir
                    </label>
                    <select
                      value={codigoPlanoAlvo}
                      onChange={(e) => setCodigoPlanoAlvo(e.target.value)}
                      className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {listaPlanos.map((pl) => (
                        <option key={pl.codigo} value={pl.codigo}>
                          {pl.nome} ({pl.precoMensal} Kz)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">
                      Período de Validade (Dias)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={diasCortesia}
                      onChange={(e) => setDiasCortesia(e.target.value)}
                      className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold mb-1">
                  Motivo / Justificação (Registado na Auditoria) *
                </label>
                <textarea
                  required
                  value={motivoAcao}
                  onChange={(e) => setMotivoAcao(e.target.value)}
                  placeholder="Indique o motivo desta decisão administrativa..."
                  rows={2}
                  className="w-full p-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setClienteSelecionado(null)}
                className="px-3.5 py-2 rounded-[5px] border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={aProcessarAcao}
                className="px-4 py-2 rounded-[5px] bg-[#006C49] text-white font-bold cursor-pointer"
              >
                {aProcessarAcao ? "A aplicar..." : "Confirmar e Auditar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
