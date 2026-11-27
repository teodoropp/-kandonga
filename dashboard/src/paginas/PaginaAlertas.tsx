import React, { useState } from 'react';
import {
  Send,
  Trash2,
  Bell,
  AlertTriangle,
  Info,
  Wrench,
  Radio,
  Users,
  CheckCircle2,
  Smartphone,
  Search,
  Filter,
  X,
  ExternalLink,
  Store,
  Clock
} from 'lucide-react';
import { AlertaItem, LojaItem } from '../types';

interface PaginaAlertasProps {
  tema: 'light' | 'dark';
  alertas: AlertaItem[];
  lojas?: LojaItem[];
  onAbrirModalNovoAlerta: () => void;
  onAlternarEstadoAlerta: (id: string) => void;
  onEliminarAlerta: (id: string) => void;
}

export const PaginaAlertas: React.FC<PaginaAlertasProps> = ({
  tema,
  alertas,
  lojas = [],
  onAbrirModalNovoAlerta,
  onAlternarEstadoAlerta,
  onEliminarAlerta,
}) => {
  const [pesquisa, setPesquisa] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<string>('TODOS');
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | 'ATIVOS' | 'PAUSADOS'>('TODOS');
  const [alertaVisualizandoPush, setAlertaVisualizandoPush] = useState<AlertaItem | null>(null);
  const [toastDisparo, setToastDisparo] = useState<string | null>(null);

  const alertasAtivos = alertas.filter((a) => a.ativo);

  const alertasFiltrados = alertas
    .filter((a) => filtroTipo === 'TODOS' || a.tipo === filtroTipo)
    .filter((a) => {
      if (filtroEstado === 'ATIVOS') return a.ativo;
      if (filtroEstado === 'PAUSADOS') return !a.ativo;
      return true;
    })
    .filter((a) => {
      if (!pesquisa) return true;
      const t = pesquisa.toLowerCase();
      return (
        a.titulo.toLowerCase().includes(t) ||
        a.mensagem.toLowerCase().includes(t) ||
        (a.loja?.nomeLoja && a.loja.nomeLoja.toLowerCase().includes(t))
      );
    });

  // Métricas
  const totalAlertas = alertas.length;
  const totalAtivos = alertasAtivos.length;
  const totalUrgentes = alertas.filter((a) => a.tipo === 'URGENTE').length;
  const alcanceLojas = lojas.length > 0 ? lojas.length : 3;

  const dispararTestePush = (alerta: AlertaItem) => {
    setToastDisparo(`Disparo de teste efetuado: Alerta "${alerta.titulo}" retransmitido com sucesso via Push!`);
    setTimeout(() => setToastDisparo(null), 4000);
  };

  const getEstiloTipo = (tipo: AlertaItem['tipo']) => {
    switch (tipo) {
      case 'URGENTE':
        return {
          badge: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
          icon: AlertTriangle,
          corIcone: 'text-rose-600',
          bgIcone: 'bg-rose-500/10'
        };
      case 'MANUTENCAO':
        return {
          badge: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
          icon: Wrench,
          corIcone: 'text-amber-600',
          bgIcone: 'bg-amber-500/10'
        };
      case 'AVISO':
        return {
          badge: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20',
          icon: Radio,
          corIcone: 'text-[#006C49]',
          bgIcone: 'bg-[#006C49]/10'
        };
      default:
        return {
          badge: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
          icon: Info,
          corIcone: 'text-blue-600',
          bgIcone: 'bg-blue-500/10'
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastDisparo && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-[5px] bg-[#052e21] text-white border border-emerald-500/50 shadow-2xl flex items-center space-x-3 max-w-md animate-in slide-in-from-bottom-5 duration-200">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} />
          </div>
          <p className="text-xs font-semibold">{toastDisparo}</p>
        </div>
      )}

      {/* Top Banner de Contexto Operacional */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === 'dark'
            ? 'bg-emerald-950/30 border-emerald-900/60'
            : 'bg-[#E8F5EE] border-[#C6E4D4]'
        }`}
      >
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Bell size={20} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Central de Notificações, Avisos & Comunicados Globais
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                Transmissão Push em Tempo Real
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Transmita avisos urgentes, janelas de manutenção de servidores e comunicados oficiais que aparecem diretamente no topo da app dos comerciantes.
            </p>
          </div>
        </div>

        <button
          onClick={onAbrirModalNovoAlerta}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-[5px] bg-[#006C49] text-white text-xs font-semibold hover:bg-[#005238] shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <Send size={14} />
          <span>Transmitir Novo Comunicado</span>
        </button>
      </div>

      {/* Grid de 4 Indicadores Estratégicos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Alertas Ativos */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Alertas Ativos
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Radio size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {totalAtivos}
            </span>
            <span className="text-[11px] font-medium text-emerald-600">
              em transmissão ativa
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            {totalAlertas - totalAtivos} comunicados arquivados
          </div>
        </div>

        {/* Alcance da Rede */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Alcance de Lojas
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
              <Users size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {alcanceLojas}
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              estabelecimentos conectados
            </span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-600 font-medium">
            100% de cobertura no território
          </div>
        </div>

        {/* Alertas Críticos / Urgentes */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Urgência Alta
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-rose-500/10 text-rose-600 flex items-center justify-center">
              <AlertTriangle size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-rose-600 tracking-tight">
              {totalUrgentes}
            </span>
            <span className="text-[11px] font-medium text-rose-500">
              comunicados críticos
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Exibição prioritária com pop-up
          </div>
        </div>

        {/* Taxa de Confirmação */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Taxa de Leitura Push
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <Smartphone size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-blue-600 tracking-tight">
              96.4%
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              leitura em &lt; 15 min
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Canal de alta taxa de conversão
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
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              placeholder="Pesquisar por assunto, mensagem ou loja alvo..."
              className={`w-full pl-9 pr-8 py-2 text-xs rounded-[5px] border outline-none transition-all ${
                tema === 'dark'
                  ? 'bg-slate-800 border-slate-700 text-slate-200 focus:border-[#006C49]'
                  : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-[#006C49] focus:bg-white'
              }`}
            />
            {pesquisa && (
              <button
                onClick={() => setPesquisa('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Filtros rápidos de tipo */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['TODOS', 'URGENTE', 'MANUTENCAO', 'AVISO', 'INFO'].map((tipo) => (
              <button
                key={tipo}
                onClick={() => setFiltroTipo(tipo)}
                className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold transition-all cursor-pointer ${
                  filtroTipo === tipo
                    ? 'bg-[#006C49] text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {tipo === 'TODOS' ? 'Todos' : tipo}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
          <span>
            A exibir <strong className="text-slate-700 dark:text-slate-200">{alertasFiltrados.length}</strong> de {totalAlertas} comunicados registados
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setFiltroEstado(filtroEstado === 'ATIVOS' ? 'TODOS' : 'ATIVOS')}
              className={`hover:underline cursor-pointer ${filtroEstado === 'ATIVOS' ? 'text-[#006C49] font-bold' : ''}`}
            >
              Apenas Ativos ({totalAtivos})
            </button>
          </div>
        </div>
      </div>

      {/* Grid de Cards de Alertas */}
      {alertasFiltrados.length === 0 ? (
        <div
          className={`p-12 text-center rounded-[5px] border ${
            tema === 'dark'
              ? 'bg-slate-900/60 border-slate-800 text-slate-400'
              : 'bg-white border-slate-200/70 text-slate-500 shadow-xs'
          }`}
        >
          <Bell size={32} className="mx-auto text-slate-300 mb-2" />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Nenhum comunicado ativo encontrado.
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Clique em "Transmitir Novo Comunicado" para enviar um aviso à rede.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alertasFiltrados.map((alerta) => {
            const estilo = getEstiloTipo(alerta.tipo);
            const Icone = estilo.icon;

            return (
              <div
                key={alerta.id}
                className={`p-4 rounded-[5px] border flex flex-col justify-between transition-all hover:border-[#006C49]/40 ${
                  tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
                } ${!alerta.ativo ? 'opacity-60 bg-slate-50/50 dark:bg-slate-900/30' : ''}`}
              >
                <div>
                  {/* Topo do Card */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className={`w-7 h-7 rounded-[6px] ${estilo.bgIcone} ${estilo.corIcone} flex items-center justify-center shrink-0`}>
                        <Icone size={15} />
                      </div>
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded-[4px] border uppercase tracking-wider ${estilo.badge}`}>
                        {alerta.tipo}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1 text-[10px] text-slate-400">
                      <Clock size={11} />
                      <span>{new Date(alerta.dataCriacao).toLocaleDateString('pt-PT')}</span>
                    </div>
                  </div>

                  {/* Título & Mensagem */}
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {alerta.titulo}
                  </h4>

                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {alerta.mensagem}
                  </p>

                  {/* Simulação de Push Notification Preview */}
                  <div className="mt-3 p-2.5 rounded-[5px] bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center space-x-1.5 text-[10px] font-semibold text-slate-400">
                      <Smartphone size={11} className="text-[#006C49]" />
                      <span>Ecrã de Notificação Mobile:</span>
                    </div>
                    <p className="text-[10px] text-slate-600 dark:text-slate-300 font-mono mt-1 truncate">
                      🔔 +Kandonga: {alerta.titulo}
                    </p>
                  </div>
                </div>

                {/* Rodapé e Ações */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-1 text-[10px] text-slate-400 truncate max-w-[150px]">
                    <Store size={11} className="shrink-0 text-slate-400" />
                    <span className="truncate">
                      {alerta.loja?.nomeLoja || 'Todas as Lojas (Geral)'}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => dispararTestePush(alerta)}
                      className="text-[10px] text-[#006C49] font-bold hover:underline cursor-pointer"
                      title="Testar disparo de push"
                    >
                      Testar
                    </button>

                    <button
                      onClick={() => onAlternarEstadoAlerta(alerta.id)}
                      className={`px-2 py-0.5 rounded-[4px] text-[10px] font-bold cursor-pointer transition-colors ${
                        alerta.ativo
                          ? 'bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      {alerta.ativo ? 'Ativo' : 'Pausado'}
                    </button>

                    <button
                      onClick={() => onEliminarAlerta(alerta.id)}
                      className="p-1 rounded-[4px] text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      title="Eliminar Alerta"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

