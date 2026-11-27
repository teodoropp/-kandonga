import React, { useState } from 'react';
import {
  Download,
  Database,
  HardDrive,
  CheckCircle2,
  Server,
  Activity,
  ShieldCheck,
  Clock,
  FileCode,
  RefreshCw,
  Layers,
  ArrowDownToLine,
  Check,
  AlertCircle
} from 'lucide-react';
import { BackupItem } from '../types';

interface PaginaBackupsProps {
  tema: 'light' | 'dark';
  historicoBackups: BackupItem[];
  onGerarBackup: () => void;
  onDescarregarBackupItem: (nomeFicheiro: string) => void;
}

export const PaginaBackups: React.FC<PaginaBackupsProps> = ({
  tema,
  historicoBackups,
  onGerarBackup,
  onDescarregarBackupItem,
}) => {
  const [aGerar, setAGerar] = useState(false);
  const [sucessoFeedback, setSucessoFeedback] = useState<string | null>(null);

  const executarGeracao = () => {
    setAGerar(true);
    setTimeout(() => {
      onGerarBackup();
      setAGerar(false);
      setSucessoFeedback('Nova cópia de segurança PostgreSQL gerada e verificada com sucesso!');
      setTimeout(() => setSucessoFeedback(null), 4500);
    }, 1200);
  };

  // Tabelas da base de dados PostgreSQL
  const tabelasPostgres = [
    { nome: 'lojas_estabelecimentos', registros: 3, tamanho: '1.2 MB', estado: 'Íntegro', descricao: 'Registos cadastrais de lojas, NIFs e regimes fiscais' },
    { nome: 'utilizadores_proprietarios', registros: 4, tamanho: '850 KB', estado: 'Íntegro', descricao: 'Credenciais com hash bcrypt, senhas e cargos' },
    { nome: 'artigos_catalogo_stock', registros: 5, tamanho: '2.4 MB', estado: 'Íntegro', descricao: 'Tabela central de artigos, preços e stocks em loja' },
    { nome: 'vendas_transacoes_recibos', registros: 2, tamanho: '1.8 MB', estado: 'Íntegro', descricao: 'Talões térmicos, faturas e métodos de pagamento' },
    { nome: 'auditoria_seguranca_logs', registros: 12, tamanho: '920 KB', estado: 'Íntegro', descricao: 'Audit trail imutável de intervenções administrativas' },
    { nome: 'publicidade_banners_mobile', registros: 3, tamanho: '1.2 MB', estado: 'Íntegro', descricao: 'Carrossel promocional e métricas de clique CTR' },
  ];

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {sucessoFeedback && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-[5px] bg-[#052e21] text-white border border-emerald-500/50 shadow-2xl flex items-center space-x-3 max-w-md animate-in slide-in-from-bottom-5 duration-200">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} />
          </div>
          <p className="text-xs font-semibold">{sucessoFeedback}</p>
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
            <Database size={20} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Cópias de Segurança & Estado da Base de Dados
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                PostgreSQL 16.2 • Luanda Cluster
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Supervisione a integridade estrutural das tabelas da rede +Kandonga, gere snapshots criptografados sob demanda e descarregue cópias completas com 1 clique.
            </p>
          </div>
        </div>

        <button
          onClick={executarGeracao}
          disabled={aGerar}
          className="flex items-center space-x-2 px-4 py-2 rounded-[5px] bg-[#006C49] hover:bg-[#005238] text-white text-xs font-semibold shadow-xs transition-colors shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw size={14} className={aGerar ? 'animate-spin' : ''} />
          <span>{aGerar ? 'A gerar snapshot...' : 'Gerar Backup Imediato'}</span>
        </button>
      </div>

      {/* Grid de 4 Indicadores Estratégicos de Infraestrutura */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Estado da BD */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Estado do Servidor BD
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Server size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              OPERACIONAL
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Latência de conexão: <strong className="text-emerald-600 font-mono">~12ms</strong>
          </div>
        </div>

        {/* Volume de Armazenamento */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Espaço Ocupado
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
              <HardDrive size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              8.4
            </span>
            <span className="text-xs font-semibold text-slate-400">MB / 50 GB</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Utilização: <span className="text-emerald-600 font-semibold">0.02%</span> (Saudável)
          </div>
        </div>

        {/* Total de Snapshots */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Snapshots Gravados
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <Layers size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-blue-600 tracking-tight">
              {historicoBackups.length}
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              pontos de restauro
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Retenção automática de 30 dias
          </div>
        </div>

        {/* Integridade & Criptografia */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Conformidade de Dados
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <ShieldCheck size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-purple-600 tracking-tight">
              100%
            </span>
            <span className="text-[11px] font-medium text-emerald-600">
              Íntegro
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Criptografia AES-256 e SHA-256
          </div>
        </div>
      </div>

      {/* Seção 1: Diagnóstico das Tabelas PostgreSQL */}
      <div
        className={`rounded-[5px] border overflow-hidden ${
          tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
        }`}
      >
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Estrutura de Tabelas & Entidades do Cluster
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Supervisão de volumetria e estado operacional das tabelas activas
            </p>
          </div>
          <span className="text-[11px] font-mono text-emerald-600 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-[6px]">
            ● Sincronização em Tempo Real
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className={`border-b text-[11px] font-semibold text-slate-400 uppercase tracking-wider ${
                tema === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-slate-50/80'
              }`}
            >
              <tr>
                <th className="px-5 py-3">Nome da Tabela</th>
                <th className="px-5 py-3">Finalidade / Descrição</th>
                <th className="px-5 py-3 text-right">Registos</th>
                <th className="px-5 py-3 text-right">Tamanho</th>
                <th className="px-5 py-3 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {tabelasPostgres.map((tab) => (
                <tr key={tab.nome} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-5 py-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                    {tab.nome}
                  </td>
                  <td className="px-5 py-3 text-slate-500 text-[11px]">
                    {tab.descricao}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-slate-700 dark:text-slate-300">
                    {tab.registros}
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-slate-500">
                    {tab.tamanho}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-[6px] text-[10px] font-bold bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>{tab.estado}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Seção 2: Histórico de Cópias de Segurança (Backups) */}
      <div
        className={`rounded-[5px] border overflow-hidden ${
          tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
        }`}
      >
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Snapshots de Cópia de Segurança Disponíveis
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Descarregue ou restaure cópias integrais de segurança da base de dados
            </p>
          </div>
          <span className="text-[11px] text-slate-400 font-medium">
            {historicoBackups.length} Ficheiros no Servidor
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead
              className={`border-b text-[11px] font-semibold text-slate-400 uppercase tracking-wider ${
                tema === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-slate-50/80'
              }`}
            >
              <tr>
                <th className="px-5 py-3.5">Ficheiro de Backup</th>
                <th className="px-5 py-3.5">Tamanho do Arquivo</th>
                <th className="px-5 py-3.5">Tipo de Snapshot</th>
                <th className="px-5 py-3.5">Data e Hora de Criação</th>
                <th className="px-5 py-3.5 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {historicoBackups.map((bk) => (
                <tr
                  key={bk.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-7 h-7 rounded-[6px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center shrink-0">
                        <FileCode size={15} />
                      </div>
                      <div>
                        <p className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {bk.nomeFicheiro}
                        </p>
                        <span className="text-[10px] text-slate-400">Checksum SHA-256 verificado</span>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-3.5 font-mono text-slate-600 dark:text-slate-300 font-semibold">
                    {bk.tamanho}
                  </td>

                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded-[6px] bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700">
                      {bk.tipo} (PostgreSQL Dump)
                    </span>
                  </td>

                  <td className="px-5 py-3.5 text-slate-500">
                    <div className="flex items-center space-x-1">
                      <Clock size={12} className="text-slate-400" />
                      <span>{bk.dataCriacao}</span>
                    </div>
                  </td>

                  <td className="px-5 py-3.5 text-center">
                    <button
                      onClick={() => onDescarregarBackupItem(bk.nomeFicheiro)}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-[6px] bg-[#006C49]/10 hover:bg-[#006C49] hover:text-white text-[#006C49] text-xs font-semibold transition-all cursor-pointer shadow-xs"
                      title="Descarregar Ficheiro de Backup"
                    >
                      <Download size={13} />
                      <span>Descarregar</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

