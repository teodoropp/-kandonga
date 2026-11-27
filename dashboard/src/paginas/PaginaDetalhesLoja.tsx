/** @format */

import React, { useState } from "react";
import {
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  MapPin,
  FileText,
  KeyRound,
  Edit3,
  Lock,
  Unlock,
  Trash2,
  Package,
  TrendingUp,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Shield,
  ExternalLink,
  CreditCard,
  Download,
  Eye,
  Clock,
  ChevronRight,
  Upload,
  Check,
} from "lucide-react";
import { LojaItem, ProdutoItem, UtilizadorItem } from "../types";

interface PaginaDetalhesLojaProps {
  loja: LojaItem;
  produtos: ProdutoItem[];
  tema: "light" | "dark";
  onVoltar: () => void;
  onEditar: (loja: LojaItem) => void;
  onBloquear: (loja: LojaItem) => void;
  onEliminar: (loja: LojaItem) => void;
  onResetSenhaProprietario?: (utilizador: UtilizadorItem) => void;
}

type AbaInternaLoja = "visao-geral" | "documentos" | "catalogo" | "faturacao";

export const PaginaDetalhesLoja: React.FC<PaginaDetalhesLojaProps> = ({
  loja,
  produtos,
  tema,
  onVoltar,
  onEditar,
  onBloquear,
  onEliminar,
  onResetSenhaProprietario,
}) => {
  const [abaInterna, setAbaInterna] = useState<AbaInternaLoja>("visao-geral");
  const [pesquisaProduto, setPesquisaProduto] = useState("");
  const [modalDocumentoAberto, setModalDocumentoAberto] = useState<string | null>(null);

  const produtosDaLoja = produtos.filter(
    (p) => p.lojaId === loja.id || p.lojaNome === loja.nomeLoja
  );

  const produtosFiltrados = produtosDaLoja.filter((p) =>
    !pesquisaProduto ||
    p.nome.toLowerCase().includes(pesquisaProduto.toLowerCase()) ||
    p.categoria.toLowerCase().includes(pesquisaProduto.toLowerCase())
  );

  const totalProdutos = loja.totalProdutos || produtosDaLoja.length;
  const limiteProdutos = loja.limiteProdutos || 50;
  const percentagemLimite = Math.min(
    100,
    Math.round((totalProdutos / limiteProdutos) * 100)
  );

  const telefoneLimpo = (loja.telefone || "").replace(/\D/g, "");
  const telefoneProprietarioLimpo = (
    loja.proprietario.telefone || loja.telefone || ""
  ).replace(/\D/g, "");

  // Documentos mock oficiais da empresa
  const documentosEmpresa = [
    {
      id: "doc-1",
      tipo: "Alvará Comercial",
      titulo: "Licença de Atividade Comercial",
      numero: "ALV-2026/LU-08421",
      emissor: "Governo Provincial de Luanda / MINCO",
      validade: "15/12/2027",
      status: "VÁLIDO",
      tamanho: "2.4 MB (PDF)",
      dataEmissao: "15/12/2022",
    },
    {
      id: "doc-2",
      tipo: "Registo Comercial",
      titulo: "Certidão de Matrícula & Constituição",
      numero: "MATR-3841-26/180905",
      emissor: "Conservatória do Registo Comercial de Luanda",
      validade: "Permanente",
      status: "VÁLIDO",
      tamanho: "1.8 MB (PDF)",
      dataEmissao: "10/01/2023",
    },
    {
      id: "doc-3",
      tipo: "Cartão de Contribuinte",
      titulo: "Certificado de Cadastro Fiscal (NIF)",
      numero: loja.nif || "5418290132",
      emissor: "Administração Geral Tributária (AGT)",
      validade: "Atualizado 2026",
      status: "VÁLIDO",
      tamanho: "890 KB (PDF)",
      dataEmissao: "05/02/2023",
    },
    {
      id: "doc-4",
      tipo: "Comprovativo Bancário",
      titulo: "Declaração de Titularidade de Conta (IBAN)",
      numero: "AO06.0040.0000.1234.5678.9012.3",
      emissor: "Banco Angolano de Investimentos (BAI)",
      validade: "Válido",
      status: "VERIFICADO",
      tamanho: "1.1 MB (PDF)",
      dataEmissao: "12/03/2024",
    },
  ];

  const codigoCurtoLoja = `KD-${(loja.id || "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 6)
    .toUpperCase()}`;

  return (
    <div className="space-y-6">
      {/* 1. Banner Retangular de Cabeçalho & Ações da Loja (Sem curva, fundo verde suave) */}
      <div
        className={`p-5 rounded-none border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
          tema === "dark"
            ? "bg-emerald-950/30 border-emerald-900/60"
            : "bg-[#E8F5EE] border-[#C6E4D4]"
        }`}>
        <div className="flex items-start sm:items-center space-x-3.5">
          <button
            onClick={onVoltar}
            className={`px-1.5 py-1 transition-colors cursor-pointer flex items-center space-x-1.5 shrink-0 ${
              tema === "dark"
                ? "text-emerald-300 hover:text-white"
                : "text-[#006C49] hover:text-[#004d34]"
            }`}
            title="Voltar à lista de lojas">
            <ArrowLeft size={16} />
            <span className="text-xs font-bold">Voltar às Lojas</span>
          </button>

          <div className="w-11 h-11 rounded-none bg-[#006C49] text-white hidden sm:flex items-center justify-center shrink-0 shadow-xs">
            <Building2 size={20} />
          </div>

          <div>
            <div className="flex items-center flex-wrap gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                {loja.nomeLoja}
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span
                className={`text-[11px] font-bold uppercase tracking-wide ${
                  loja.estado === "ATIVA"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}>
                {loja.estado}
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span
                className={`text-[11px] font-bold uppercase tracking-wide ${
                  loja.plano === "PRO"
                    ? "text-[#006C49] dark:text-emerald-400"
                    : loja.plano === "EMPRESARIAL"
                      ? "text-purple-700 dark:text-purple-400"
                      : "text-slate-700 dark:text-slate-300"
                }`}>
                Plano {loja.plano}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Código: <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">#{codigoCurtoLoja}</span> • Registada em{" "}
              {loja.dataCriacao
                ? new Date(loja.dataCriacao).toLocaleDateString("pt-PT")
                : "11/09/2026"}{" "}
              • Proprietário: <strong className="text-slate-800 dark:text-slate-200">{loja.proprietario.nome}</strong>
            </p>
          </div>
        </div>

        {/* Botões de Ação na Ficha */}
        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            onClick={() => onEditar(loja)}
            className={`px-3.5 py-2 rounded-[5px] border text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-colors ${
              tema === "dark"
                ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs"
            }`}>
            <Edit3 size={13} className="text-[#006C49]" />
            <span>Editar Informações</span>
          </button>

          <button
            onClick={() => onBloquear(loja)}
            className={`px-3.5 py-2 rounded-[5px] text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-colors ${
              loja.estado === "ATIVA"
                ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 hover:bg-amber-500/20"
                : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500/20"
            }`}>
            {loja.estado === "ATIVA" ? <Lock size={13} /> : <Unlock size={13} />}
            <span>{loja.estado === "ATIVA" ? "Bloquear Loja" : "Desbloquear"}</span>
          </button>

          <button
            onClick={() => onEliminar(loja)}
            className="px-3 py-2 rounded-[5px] bg-rose-500/10 text-rose-600 border border-rose-500/20 hover:bg-rose-600 hover:text-white text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-colors"
            title="Eliminar Loja">
            <Trash2 size={14} />
            <span>Eliminar</span>
          </button>
        </div>
      </div>

      {/* 2. Separador com Linha em Baixo (Underline Tabs) */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="flex space-x-8 -mb-px overflow-x-auto">
          <button
            onClick={() => setAbaInterna("visao-geral")}
            className={`py-3 text-xs font-semibold flex items-center space-x-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              abaInterna === "visao-geral"
                ? "border-[#006C49] text-[#006C49] dark:text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300"
            }`}>
            <Building2 size={15} />
            <span>Visão Geral & Cadastro</span>
          </button>

          <button
            onClick={() => setAbaInterna("documentos")}
            className={`py-3 text-xs font-semibold flex items-center space-x-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              abaInterna === "documentos"
                ? "border-[#006C49] text-[#006C49] dark:text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300"
            }`}>
            <FileText size={15} />
            <span>Documentos da Empresa</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-bold">
              {documentosEmpresa.length}
            </span>
          </button>

          <button
            onClick={() => setAbaInterna("catalogo")}
            className={`py-3 text-xs font-semibold flex items-center space-x-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              abaInterna === "catalogo"
                ? "border-[#006C49] text-[#006C49] dark:text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300"
            }`}>
            <Package size={15} />
            <span>Catálogo em Stock</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px]">
              {produtosDaLoja.length}
            </span>
          </button>

          <button
            onClick={() => setAbaInterna("faturacao")}
            className={`py-3 text-xs font-semibold flex items-center space-x-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              abaInterna === "faturacao"
                ? "border-[#006C49] text-[#006C49] dark:text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300"
            }`}>
            <CreditCard size={15} />
            <span>Faturação & Subscrição</span>
          </button>
        </nav>
      </div>

      {/* 3. Conteúdo Dinâmico por Separador */}

      {/* ======================= ABA 1: VISÃO GERAL & CADASTRO ======================= */}
      {abaInterna === "visao-geral" && (
        <div className="space-y-6">
          {/* Faixa de Mini-Indicadores da Loja */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              className={`p-4 rounded-[5px] border ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>Capacidade de Stock</span>
                <Package size={14} className="text-[#006C49]" />
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">
                {totalProdutos} <span className="text-xs font-normal text-slate-400">/ {limiteProdutos} artigos</span>
              </div>
              <div className="mt-2 w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#006C49] h-full rounded-full"
                  style={{ width: `${percentagemLimite}%` }}
                />
              </div>
            </div>

            <div
              className={`p-4 rounded-[5px] border ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>Vendas Registadas</span>
                <TrendingUp size={14} className="text-blue-500" />
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">
                {loja.totalVendas || 0}{" "}
                <span className="text-xs font-normal text-slate-400">vendas</span>
              </div>
              <span className="text-[10px] text-emerald-600 font-medium">
                Terminal Bluetooth Ativo
              </span>
            </div>

            <div
              className={`p-4 rounded-[5px] border ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>Volume Estimado</span>
                <CreditCard size={14} className="text-purple-500" />
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">
                {((loja.totalVendas || 1) * 24125).toLocaleString("pt-PT")}{" "}
                <span className="text-xs font-normal text-slate-400">Kz</span>
              </div>
              <span className="text-[10px] text-slate-400">
                Faturação processada no app
              </span>
            </div>

            <div
              className={`p-4 rounded-[5px] border ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                <span>Conformidade Fiscal</span>
                <Shield size={14} className="text-emerald-500" />
              </div>
              <div className="text-xl font-bold text-emerald-600">
                100% Regular
              </div>
              <span className="text-[10px] text-slate-400">
                NIF & Alvará Validados
              </span>
            </div>
          </div>

          {/* Grid de Cards: Informações da Loja e do Proprietário */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Card da Loja (7 Colunas) */}
            <div
              className={`lg:col-span-7 p-6 rounded-[5px] border space-y-4 ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <Building2 size={16} className="text-[#006C49]" />
                  <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Informações Cadastrais da Loja
                  </h3>
                </div>
                <span className="text-[10px] text-slate-400 font-medium">
                  Dados Oficiais
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[11px] text-slate-400 block mb-0.5">Nome Comercial / Estabelecimento</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {loja.nomeLoja}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block mb-0.5">Número de Contribuinte (NIF)</span>
                  <p className="font-mono font-medium text-slate-700 dark:text-slate-300">
                    {loja.nif || "5418290132 (Atribuído)"}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block mb-0.5">Telefone da Loja</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {loja.telefone}
                    </span>
                    {telefoneLimpo && (
                      <a
                        href={`https://wa.me/${telefoneLimpo}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-[4px] bg-emerald-500/10 text-emerald-600 text-[10px] font-semibold hover:bg-emerald-500/20">
                        <Phone size={10} />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block mb-0.5">Endereço Completo</span>
                  <p className="text-slate-700 dark:text-slate-300 flex items-start space-x-1">
                    <MapPin size={13} className="text-slate-400 shrink-0 mt-0.5" />
                    <span>{loja.endereco || "Luanda, Angola"}</span>
                  </p>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block mb-0.5">Regime Fiscal AGT</span>
                  <p className="text-slate-700 dark:text-slate-300 font-medium">
                    Regime Geral / Simplificado do IVA
                  </p>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block mb-0.5">Setor de Atividade</span>
                  <p className="text-slate-700 dark:text-slate-300 font-medium">
                    Comércio Geral & Retalho Alimentar
                  </p>
                </div>
              </div>
            </div>

            {/* Card do Proprietário (5 Colunas) */}
            <div
              className={`lg:col-span-5 p-6 rounded-[5px] border flex flex-col justify-between space-y-4 ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center space-x-2">
                    <Shield size={16} className="text-purple-600" />
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Informações do Proprietário
                    </h3>
                  </div>
                  <span className="text-[10px] text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded-[4px] font-semibold">
                    {loja.proprietario.cargo || "Sócio-Gerente"}
                  </span>
                </div>

                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-base border border-slate-200/80 dark:border-slate-700">
                    {loja.proprietario.nome
                      ? loja.proprietario.nome
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")
                      : "PR"}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {loja.proprietario.nome}
                    </h4>
                    <p className="text-xs text-slate-400">{loja.proprietario.email}</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs pt-1">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                    <span className="text-slate-400 text-[11px] flex items-center space-x-1.5">
                      <Mail size={12} />
                      <span>E-mail:</span>
                    </span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {loja.proprietario.email}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                    <span className="text-slate-400 text-[11px] flex items-center space-x-1.5">
                      <Phone size={12} />
                      <span>Contacto:</span>
                    </span>
                    <div className="flex items-center space-x-1.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {loja.proprietario.telefone || loja.telefone}
                      </span>
                      {telefoneProprietarioLimpo && (
                        <a
                          href={`https://wa.me/${telefoneProprietarioLimpo}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-600 hover:text-emerald-500 font-semibold text-[10px]"
                          title="Abrir no WhatsApp">
                          (WhatsApp)
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Botão de Recuperação de Palavra-passe */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    if (onResetSenhaProprietario) {
                      onResetSenhaProprietario({
                        id: loja.proprietario.id,
                        nome: loja.proprietario.nome,
                        email: loja.proprietario.email,
                        telefone: loja.proprietario.telefone || loja.telefone,
                        cargo: loja.proprietario.cargo,
                        lojas: [{ id: loja.id, nomeLoja: loja.nomeLoja, estado: loja.estado }],
                        totalVendas: loja.totalVendas,
                        dataCriacao: loja.dataCriacao,
                      });
                    }
                  }}
                  className="w-full py-2 px-3 rounded-[5px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-medium flex items-center justify-center space-x-1.5 cursor-pointer transition-colors">
                  <KeyRound size={13} />
                  <span>Redefinir Palavra-passe do Proprietário</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================= ABA 2: DOCUMENTOS DA EMPRESA ======================= */}
      {abaInterna === "documentos" && (
        <div className="space-y-6">
          {/* Card de Resumo de Conformidade */}
          <div
            className={`p-5 rounded-[5px] border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              tema === "dark"
                ? "bg-slate-900/60 border-slate-800 shadow-xs"
                : "bg-white border-slate-200/70 shadow-xs"
            }`}>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Dossiê de Conformidade Jurídica & Fiscal
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Todos os documentos regulamentares foram submetidos e validados pela equipa de conformidade +Kandonga.
              </p>
            </div>

            <button
              onClick={() => alert("Upload de documentos: Selecione o ficheiro PDF (Alvará ou Certidão Comercial)")}
              className="px-3.5 py-1.5 rounded-[5px] bg-[#006C49] hover:bg-[#085a3f] text-white text-xs font-medium flex items-center space-x-1.5 cursor-pointer shadow-xs shrink-0 transition-colors">
              <Upload size={13} />
              <span>Anexar Novo Documento</span>
            </button>
          </div>

          {/* Grelha de Documentos da Empresa */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {documentosEmpresa.map((doc) => (
              <div
                key={doc.id}
                className={`p-5 rounded-[5px] border flex flex-col justify-between space-y-4 transition-all hover:border-[#006C49]/40 ${
                  tema === "dark"
                    ? "bg-slate-900/60 border-slate-800 shadow-xs"
                    : "bg-white border-slate-200/70 shadow-xs"
                }`}>
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-[6px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center shrink-0">
                        <FileText size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                          {doc.tipo}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {doc.titulo}
                        </h4>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-[4px] bg-emerald-500/10 text-emerald-600 text-[10px] font-bold border border-emerald-500/20">
                      {doc.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Registo / Matrícula:</span>
                      <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                        {doc.numero}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Entidade Emissora:</span>
                      <span className="text-slate-600 dark:text-slate-300 text-[11px] truncate max-w-[200px] text-right">
                        {doc.emissor}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Validade:</span>
                      <span className="text-emerald-600 font-medium text-[11px]">
                        {doc.validade}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">Ficheiro & Data:</span>
                      <span className="text-slate-400 text-[10px]">
                        {doc.tamanho} • Emitido em {doc.dataEmissao}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Botões de Ação do Documento */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setModalDocumentoAberto(doc.titulo)}
                    className="flex-1 py-1.5 px-3 rounded-[6px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center space-x-1 cursor-pointer transition-colors">
                    <Eye size={13} />
                    <span>Visualizar Documento</span>
                  </button>

                  <button
                    onClick={() => alert(`Download do documento: ${doc.titulo} (${doc.tamanho})`)}
                    className="p-1.5 rounded-[6px] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    title="Descarregar ficheiro">
                    <Download size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Modal de Pré-visualização Simulado */}
          {modalDocumentoAberto && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="max-w-md w-full p-6 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {modalDocumentoAberto}
                  </h3>
                  <button
                    onClick={() => setModalDocumentoAberto(null)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
                    ✕
                  </button>
                </div>
                <div className="p-8 rounded-[5px] bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-center space-y-3">
                  <FileText size={42} className="mx-auto text-[#006C49]" />
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Documento Oficial Registado e Autenticado Digitalmente
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Emitido em conformidade com as leis comerciais da República de Angola.
                  </p>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setModalDocumentoAberto(null)}
                    className="px-4 py-2 rounded-[5px] bg-[#006C49] text-white text-xs font-semibold cursor-pointer">
                    Fechar Pré-visualização
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================= ABA 3: CATÁLOGO EM STOCK ======================= */}
      {abaInterna === "catalogo" && (
        <div className="space-y-4">
          <div
            className={`p-4 rounded-[5px] border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              tema === "dark"
                ? "bg-slate-900/60 border-slate-800 shadow-xs"
                : "bg-white border-slate-200/70 shadow-xs"
            }`}>
            <div>
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Inventário Registado por {loja.nomeLoja}
              </h3>
              <p className="text-[11px] text-slate-400">
                Supervisão de preços, custos e roturas de artigos comercializados
              </p>
            </div>

            <div className="w-full sm:w-64">
              <input
                type="text"
                placeholder="Pesquisar artigos desta loja..."
                value={pesquisaProduto}
                onChange={(e) => setPesquisaProduto(e.target.value)}
                className={`w-full p-2 text-xs rounded-[6px] border outline-none ${
                  tema === "dark"
                    ? "bg-slate-800 border-slate-700 text-slate-200"
                    : "bg-slate-50 border-slate-200 text-slate-700"
                }`}
              />
            </div>
          </div>

          <div
            className={`rounded-[5px] border overflow-hidden ${
              tema === "dark"
                ? "bg-slate-900/60 border-slate-800 shadow-xs"
                : "bg-white border-slate-200/70 shadow-xs"
            }`}>
            {produtosFiltrados.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400">
                Nenhum artigo encontrado para esta loja.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead
                    className={`border-b text-[11px] font-semibold text-slate-400 ${
                      tema === "dark"
                        ? "border-slate-800 bg-slate-900/50"
                        : "border-slate-100 bg-slate-50"
                    }`}>
                    <tr>
                      <th className="px-5 py-3">Nome do Artigo</th>
                      <th className="px-5 py-3">Categoria</th>
                      <th className="px-5 py-3">Preço de Venda</th>
                      <th className="px-5 py-3">Preço de Custo</th>
                      <th className="px-5 py-3">Margem Bruta</th>
                      <th className="px-5 py-3">Stock Disponível</th>
                      <th className="px-5 py-3 text-right">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {produtosFiltrados.map((prod) => {
                      const margem = prod.precoVenda - prod.precoCompra;
                      const isCritico = prod.stockAtual <= 5;

                      return (
                        <tr
                          key={prod.id}
                          className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-5 py-3 font-medium text-slate-800 dark:text-slate-200">
                            {prod.nome}
                          </td>
                          <td className="px-5 py-3">
                            <span className="px-2 py-0.5 rounded-[4px] bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-400">
                              {prod.categoria}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">
                            {prod.precoVenda.toLocaleString("pt-PT")} Kz
                          </td>
                          <td className="px-5 py-3 text-slate-400">
                            {prod.precoCompra.toLocaleString("pt-PT")} Kz
                          </td>
                          <td className="px-5 py-3 text-emerald-600 font-medium">
                            +{margem.toLocaleString("pt-PT")} Kz
                          </td>
                          <td className="px-5 py-3">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {prod.stockAtual} un
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <span
                              className={`px-2 py-0.5 rounded-[4px] text-[10px] font-semibold ${
                                isCritico
                                  ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                                  : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                              }`}>
                              {isCritico ? "Stock Crítico" : "Normal"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================= ABA 4: FATURAÇÃO & SUBSCRIÇÃO ======================= */}
      {abaInterna === "faturacao" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div
              className={`p-5 rounded-[5px] border space-y-3 ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <span className="text-[11px] text-slate-400 block">Plano Subscrito</span>
              <div className="text-2xl font-bold text-[#006C49]">
                {loja.plano === "PRO" ? "Plano Profissional" : "Plano Essencial"}
              </div>
              <p className="text-xs text-slate-500">
                {loja.plano === "PRO"
                  ? "4 990 Kz / mês • Multiutilizador, Exportação Excel/PDF & Backup Nuvem"
                  : "0 Kz / Sempre • Gestão Essencial & 100% Offline"}
              </p>
            </div>

            <div
              className={`p-5 rounded-[5px] border space-y-3 ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <span className="text-[11px] text-slate-400 block">Renovação</span>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {loja.plano === "PRO" ? "Ciclo Mensal (30d)" : "Permanente"}
              </div>
              <span className="inline-block px-2 py-0.5 rounded-[4px] bg-emerald-500/10 text-emerald-600 text-[10px] font-semibold">
                Validação Manual de Comprovativo
              </span>
            </div>

            <div
              className={`p-5 rounded-[5px] border space-y-3 ${
                tema === "dark"
                  ? "bg-slate-900/60 border-slate-800 shadow-xs"
                  : "bg-white border-slate-200/70 shadow-xs"
              }`}>
              <span className="text-[11px] text-slate-400 block">Canais de Pagamento Aceites</span>
              <div className="text-base font-semibold text-slate-800 dark:text-slate-200">
                Multicaixa Express / Transferência Bancária
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Consulte os comprovativos na aba Pagamentos
              </p>
            </div>
          </div>

          {/* Histórico de Pagamentos de Mensalidade */}
          <div
            className={`rounded-[5px] border overflow-hidden ${
              tema === "dark"
                ? "bg-slate-900/60 border-slate-800 shadow-xs"
                : "bg-white border-slate-200/70 shadow-xs"
            }`}>
            <div className="p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Histórico de Faturas de Subscrição da Plataforma
              </h3>
            </div>

            <table className="w-full text-left text-xs">
              <thead
                className={`border-b text-[11px] font-semibold text-slate-400 ${
                  tema === "dark"
                    ? "border-slate-800 bg-slate-900/50"
                    : "border-slate-100 bg-slate-50"
                }`}>
                <tr>
                  <th className="px-5 py-3">Número da Fatura</th>
                  <th className="px-5 py-3">Período</th>
                  <th className="px-5 py-3">Valor (Kz)</th>
                  <th className="px-5 py-3">Método</th>
                  <th className="px-5 py-3">Data de Liquidação</th>
                  <th className="px-5 py-3 text-right">Recibo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                <tr>
                  <td className="px-5 py-3 font-mono font-medium text-slate-800 dark:text-slate-200">
                    FT-2026/09-0012
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">Setembro 2026</td>
                  <td className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {loja.plano === "EMPRESARIAL" ? "35 000" : loja.plano === "PRO" ? "15 000" : "0"} Kz
                  </td>
                  <td className="px-5 py-3 text-slate-500">Multicaixa Express</td>
                  <td className="px-5 py-3 text-emerald-600 font-medium">11/09/2026 (Liquidado)</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => alert("Recibo de subscrição descarregado com sucesso.")}
                      className="p-1 rounded text-[#006C49] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      title="Descarregar Recibo">
                      <Download size={14} />
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-mono font-medium text-slate-800 dark:text-slate-200">
                    FT-2026/08-0009
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-400">Agosto 2026</td>
                  <td className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    {loja.plano === "EMPRESARIAL" ? "35 000" : loja.plano === "PRO" ? "15 000" : "0"} Kz
                  </td>
                  <td className="px-5 py-3 text-slate-500">Transferência BAI</td>
                  <td className="px-5 py-3 text-emerald-600 font-medium">11/08/2026 (Liquidado)</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => alert("Recibo de subscrição descarregado com sucesso.")}
                      className="p-1 rounded text-[#006C49] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      title="Descarregar Recibo">
                      <Download size={14} />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
