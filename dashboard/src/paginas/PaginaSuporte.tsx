import React, { useState } from 'react';
import {
  Phone,
  CheckCircle2,
  Headphones,
  Clock,
  Search,
  Filter,
  MessageCircle,
  Check,
  RotateCcw,
  Store,
  User,
  ExternalLink,
  ShieldCheck,
  HelpCircle,
  ThumbsUp,
  X
} from 'lucide-react';
import { PedidoSuporteItem } from '../types';

interface PaginaSuporteProps {
  tema: 'light' | 'dark';
  pedidosSuporte: PedidoSuporteItem[];
  onResolverPedido: (id: string) => void;
}

export const PaginaSuporte: React.FC<PaginaSuporteProps> = ({
  tema,
  pedidosSuporte,
  onResolverPedido,
}) => {
  const [filtroStatus, setFiltroStatus] = useState<'TODOS' | 'PENDENTE' | 'RESOLVIDO'>('TODOS');
  const [termoPesquisa, setTermoPesquisa] = useState('');
  const [ticketModal, setTicketModal] = useState<PedidoSuporteItem | null>(null);
  const [toastAtendimento, setToastAtendimento] = useState<string | null>(null);

  const pendentes = pedidosSuporte.filter((p) => p.status === 'PENDENTE');
  const resolvidos = pedidosSuporte.filter((p) => p.status === 'RESOLVIDO');

  const pedidosFiltrados = pedidosSuporte
    .filter((p) => filtroStatus === 'TODOS' || p.status === filtroStatus)
    .filter((p) => {
      if (!termoPesquisa) return true;
      const t = termoPesquisa.toLowerCase();
      return (
        p.assunto.toLowerCase().includes(t) ||
        p.mensagem.toLowerCase().includes(t) ||
        p.lojaNome.toLowerCase().includes(t) ||
        p.proprietarioNome.toLowerCase().includes(t) ||
        p.telefone.includes(t)
      );
    });

  const mostrarToast = (msg: string) => {
    setToastAtendimento(msg);
    setTimeout(() => setToastAtendimento(null), 4000);
  };

  const getWhatsappUrl = (ticket: PedidoSuporteItem) => {
    const tel = ticket.telefone.replace(/\D/g, '');
    const mensagem = encodeURIComponent(
      `Olá ${ticket.proprietarioNome}, sou do Apoio ao Cliente +Kandonga!\nRecebemos o seu pedido de suporte a respeito de: "${ticket.assunto}".\nComo posso ajudá-lo a resolver esta questão na sua loja ${ticket.lojaNome}?`
    );
    return `https://wa.me/${tel}?text=${mensagem}`;
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastAtendimento && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-[5px] bg-[#052e21] text-white border border-emerald-500/50 shadow-2xl flex items-center space-x-3 max-w-md animate-in slide-in-from-bottom-5 duration-200">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} />
          </div>
          <p className="text-xs font-semibold">{toastAtendimento}</p>
        </div>
      )}

      {/* Top Banner Informativo de Suporte */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === 'dark'
            ? 'bg-emerald-950/30 border-emerald-900/60'
            : 'bg-[#E8F5EE] border-[#C6E4D4]'
        }`}
      >
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Headphones size={20} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Central de Suporte & Atendimento aos Lojistas
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                WhatsApp Oficial Integrado
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Acompanhe dúvidas técnicas, configuração de impressoras térmicas Bluetooth e preste suporte em tempo real aos comerciantes parceiros da rede.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5 shrink-0">
          <a
            href="https://wa.me/244923000111?text=Ol%C3%A1%20Equipa%20%2BKandonga,%20preciso%20de%20assist%C3%AAncia."
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-1.5 px-4 py-2 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Phone size={14} />
            <span>Linha de Suporte WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Grid de 4 Indicadores Estratégicos de SLA e Suporte */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Chamados Pendentes */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            pendentes.length > 0
              ? 'border-amber-300 dark:border-amber-900/50 bg-amber-50/20 dark:bg-amber-950/10'
              : tema === 'dark'
              ? 'bg-slate-900/60 border-slate-800'
              : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider">
              Chamados Pendentes
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Clock size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-amber-600 tracking-tight">
              {pendentes.length}
            </span>
            <span className="text-[11px] font-medium text-amber-500">
              aguardando resposta
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Tempo limite de SLA: 30 minutos
          </div>
        </div>

        {/* Resolvidos */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Casos Resolvidos
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {resolvidos.length}
            </span>
            <span className="text-[11px] font-medium text-emerald-600">
              {((resolvidos.length / Math.max(1, pedidosSuporte.length)) * 100).toFixed(0)}% de taxa
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Chamados solucionados com sucesso
          </div>
        </div>

        {/* Tempo Médio de Resposta */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Tempo Médio Resposta
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
              <Headphones size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-[#006C49] tracking-tight">
              12
            </span>
            <span className="text-xs font-semibold text-slate-400">minutos (SLA)</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-600 font-medium">
            Atendimento prioritário WhatsApp
          </div>
        </div>

        {/* Satisfação do Comerciante */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Satisfação (CSAT)
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <ThumbsUp size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-blue-600 tracking-tight">
              4.9
            </span>
            <span className="text-[11px] font-bold text-amber-500">
              ★★★★★
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Avaliação média dos comerciantes
          </div>
        </div>
      </div>

      {/* Barra de Filtros e Pesquisa */}
      <div
        className={`p-4 rounded-[5px] border space-y-3 ${
          tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={termoPesquisa}
              onChange={(e) => setTermoPesquisa(e.target.value)}
              placeholder="Pesquisar por assunto, mensagem, lojista ou telemóvel..."
              className={`w-full pl-9 pr-8 py-2 text-xs rounded-[5px] border outline-none transition-all ${
                tema === 'dark'
                  ? 'bg-slate-800 border-slate-700 text-slate-200 focus:border-[#006C49]'
                  : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-[#006C49] focus:bg-white'
              }`}
            />
            {termoPesquisa && (
              <button
                onClick={() => setTermoPesquisa('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Abas de Filtro de Estado */}
          <div className="flex items-center p-0.5 rounded-[5px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {(['TODOS', 'PENDENTE', 'RESOLVIDO'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFiltroStatus(st)}
                className={`px-3 py-1 text-[11px] font-semibold rounded-[6px] transition-all cursor-pointer ${
                  filtroStatus === st
                    ? 'bg-white dark:bg-slate-700 text-[#006C49] font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {st === 'TODOS' ? 'Todos os Chamados' : st === 'PENDENTE' ? `Pendentes (${pendentes.length})` : `Resolvidos (${resolvidos.length})`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
          <span>
            A exibir <strong className="text-slate-700 dark:text-slate-200">{pedidosFiltrados.length}</strong> de {pedidosSuporte.length} pedidos de apoio
          </span>
          <span className="text-emerald-600 font-medium">Equipa de apoio operacional online</span>
        </div>
      </div>

      {/* Lista de Chamados de Suporte */}
      <div
        className={`rounded-[5px] border overflow-hidden ${
          tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
        }`}
      >
        <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
          {pedidosFiltrados.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              <Headphones size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                Nenhum pedido de suporte encontrado.
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Não existem chamados para os filtros selecionados.
              </p>
            </div>
          ) : (
            pedidosFiltrados.map((ticket) => {
              const isPendente = ticket.status === 'PENDENTE';

              return (
                <div
                  key={ticket.id}
                  className={`p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
                    isPendente ? 'border-l-4 border-l-amber-500' : 'border-l-4 border-l-emerald-500'
                  }`}
                >
                  {/* Dados do Chamado */}
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-[4px] text-[10px] font-bold ${
                          isPendente
                            ? 'bg-amber-500/10 text-amber-700 border border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isPendente ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                          }`}
                        />
                        <span>{ticket.status}</span>
                      </span>

                      <span className="font-mono text-[10px] text-slate-400">
                        ID: #CHAMADO-{ticket.id}
                      </span>

                      <span className="text-[11px] text-slate-400">
                        • {ticket.dataCriacao}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {ticket.assunto}
                    </h4>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-[5px] border border-slate-100 dark:border-slate-800/80">
                      "{ticket.mensagem}"
                    </p>

                    {/* Dados do Lojista */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                      <div className="flex items-center space-x-1.5">
                        <Store size={12} className="text-slate-400" />
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {ticket.lojaNome}
                        </span>
                      </div>

                      <span>•</span>

                      <div className="flex items-center space-x-1.5">
                        <User size={12} className="text-slate-400" />
                        <span>{ticket.proprietarioNome}</span>
                      </div>

                      <span>•</span>

                      <div className="flex items-center space-x-1.5 text-[#006C49] font-medium">
                        <Phone size={12} />
                        <span>{ticket.telefone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Ações Rápidas */}
                  <div className="flex items-center space-x-2 shrink-0 self-end lg:self-center">
                    <a
                      href={getWhatsappUrl(ticket)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() =>
                        mostrarToast(`Abertura da linha de WhatsApp com ${ticket.proprietarioNome}...`)
                      }
                      className="flex items-center space-x-1.5 px-3.5 py-2 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <Phone size={13} />
                      <span>Falar no WhatsApp</span>
                    </a>

                    {isPendente ? (
                      <button
                        onClick={() => {
                          onResolverPedido(ticket.id);
                          mostrarToast(`Chamado #${ticket.id} marcado como resolvido!`);
                        }}
                        className="flex items-center space-x-1 px-3 py-2 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <Check size={13} className="text-emerald-600" />
                        <span>Marcar Resolvido</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-[5px] bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-medium">
                        Concluído
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

