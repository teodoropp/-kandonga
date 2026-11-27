import React, { useState } from 'react';
import {
  Sliders,
  Save,
  CheckCircle2,
  Smartphone,
  ShieldCheck,
  Phone,
  Mail,
  AlertTriangle,
  Globe,
  Clock,
  Lock,
  Building2,
  Server
} from 'lucide-react';
import { DefinicoesSistema } from '../types';

interface PaginaDefinicoesProps {
  tema: 'light' | 'dark';
  definicoes: DefinicoesSistema;
  onSalvarDefinicoes: (novasDefinicoes: DefinicoesSistema) => void;
}

export const PaginaDefinicoes: React.FC<PaginaDefinicoesProps> = ({
  tema,
  definicoes: definicoesIniciais,
  onSalvarDefinicoes,
}) => {
  const [form, setForm] = useState<DefinicoesSistema>(definicoesIniciais);
  const [abaAtiva, setAbaAtiva] = useState<'geral' | 'canais' | 'manutencao' | 'seguranca'>('geral');
  const [sucessoSalvar, setSucessoSalvar] = useState<string | null>(null);

  const salvar = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSalvarDefinicoes(form);
    setSucessoSalvar('Definições globais guardadas e aplicadas à plataforma com sucesso!');
    setTimeout(() => setSucessoSalvar(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {sucessoSalvar && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-[5px] bg-[#052e21] text-white border border-emerald-500/50 shadow-2xl flex items-center space-x-3 max-w-md animate-in slide-in-from-bottom-5 duration-200">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} />
          </div>
          <p className="text-xs font-semibold">{sucessoSalvar}</p>
        </div>
      )}

      {/* Top Banner Informativo com Botão Salvar */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === 'dark'
            ? 'bg-emerald-950/30 border-emerald-900/60'
            : 'bg-[#E8F5EE] border-[#C6E4D4]'
        }`}
      >
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Sliders size={20} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Definições Globais, Parâmetros & Manutenção
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                Configuração Central
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Gerencie a versão mínima obrigatória da app móvel na Google Play Store, contactos oficiais de atendimento e ative o modo de manutenção quando necessário.
            </p>
          </div>
        </div>

        <button
          onClick={() => salvar()}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-[5px] bg-[#006C49] hover:bg-[#005238] text-white text-xs font-bold shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <Save size={14} />
          <span>Guardar Alterações</span>
        </button>
      </div>

      {/* Separador por Abas com Linha Sublinhada */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center space-x-8 text-xs overflow-x-auto">
        <button
          onClick={() => setAbaAtiva('geral')}
          className={`pb-3 font-semibold flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
            abaAtiva === 'geral'
              ? '-mb-px border-b-2 border-[#006C49] text-[#006C49]'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Globe size={14} />
          <span>Geral & Parâmetros da App</span>
        </button>

        <button
          onClick={() => setAbaAtiva('canais')}
          className={`pb-3 font-semibold flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
            abaAtiva === 'canais'
              ? '-mb-px border-b-2 border-[#006C49] text-[#006C49]'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Phone size={14} />
          <span>Canais Oficiais & Contactos</span>
        </button>

        <button
          onClick={() => setAbaAtiva('manutencao')}
          className={`pb-3 font-semibold flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
            abaAtiva === 'manutencao'
              ? '-mb-px border-b-2 border-[#006C49] text-[#006C49]'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Server size={14} />
          <span>Modo de Manutenção & Servidores</span>
          {form.modoManutencao && (
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setAbaAtiva('seguranca')}
          className={`pb-3 font-semibold flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
            abaAtiva === 'seguranca'
              ? '-mb-px border-b-2 border-[#006C49] text-[#006C49]'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Lock size={14} />
          <span>Segurança & Sessões</span>
        </button>
      </div>

      {/* Conteúdo da Aba 1: Geral & Parâmetros da App */}
      {abaAtiva === 'geral' && (
        <div
          className={`p-6 rounded-[5px] border space-y-5 max-w-3xl ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Identidade e Versão do Aplicativo Móvel
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Defina os parâmetros técnicos que controlam a exigência de atualização nos telemóveis Android
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
            <div>
              <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                Nome Comercial da Plataforma
              </label>
              <input
                type="text"
                value={form.nomePlataforma}
                onChange={(e) => setForm({ ...form, nomePlataforma: e.target.value })}
                className={`w-full p-2.5 rounded-[5px] border outline-none font-semibold ${
                  tema === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#006C49] focus:bg-white'
                }`}
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Exibido nos cabeçalhos e recibos térmicos</span>
            </div>

            <div>
              <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                Versão Mínima Obrigatória (Google Play Store)
              </label>
              <input
                type="text"
                value={form.versaoMinimaApp}
                onChange={(e) => setForm({ ...form, versaoMinimaApp: e.target.value })}
                className={`w-full p-2.5 rounded-[5px] border outline-none font-mono font-bold ${
                  tema === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-emerald-400 focus:border-[#006C49]'
                    : 'bg-slate-50 border-slate-200 text-emerald-700 focus:border-[#006C49] focus:bg-white'
                }`}
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Dispositivos com versão inferior serão solicitados a atualizar
              </span>
            </div>

            <div>
              <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                Identificador de Pacote Android (Package Name)
              </label>
              <input
                type="text"
                readOnly
                value="com.example.meustockkandonga"
                className="w-full p-2.5 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-500 font-mono"
              />
            </div>

            <div>
              <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                Fuso Horário Oficial do Sistema
              </label>
              <input
                type="text"
                readOnly
                value="África / Luanda (WAT UTC+1)"
                className="w-full p-2.5 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-500 font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo da Aba 2: Canais Oficiais & Contactos */}
      {abaAtiva === 'canais' && (
        <div
          className={`p-6 rounded-[5px] border space-y-5 max-w-3xl ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Canais Oficiais de Suporte aos Comerciantes
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Contactos que aparecem nos botões de ajuda da aplicação móvel instalada pelos lojistas
            </p>
          </div>

          <div className="space-y-4 text-xs pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  Telemóvel / WhatsApp Oficial de Apoio
                </label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={form.contactoWhatsApp}
                    onChange={(e) => setForm({ ...form, contactoWhatsApp: e.target.value })}
                    className={`w-full pl-9 pr-3 py-2.5 rounded-[5px] border outline-none font-semibold ${
                      tema === 'dark'
                        ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]'
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#006C49] focus:bg-white'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                  Correio Eletrónico (E-mail de Suporte)
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={form.emailSuporte}
                    onChange={(e) => setForm({ ...form, emailSuporte: e.target.value })}
                    className={`w-full pl-9 pr-3 py-2.5 rounded-[5px] border outline-none font-semibold ${
                      tema === 'dark'
                        ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]'
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#006C49] focus:bg-white'
                    }`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                Endereço da Sede Operacional em Angola
              </label>
              <input
                type="text"
                readOnly
                value="Talatona Park, Rua das Palmeiras, Edifício Kandonga, Luanda, Angola"
                className="w-full p-2.5 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300"
              />
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo da Aba 3: Modo de Manutenção & Servidores */}
      {abaAtiva === 'manutencao' && (
        <div
          className={`p-6 rounded-[5px] border space-y-5 max-w-3xl ${
            form.modoManutencao
              ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/20'
              : tema === 'dark'
              ? 'bg-slate-900/60 border-slate-800'
              : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Controlo de Contingência & Manutenção do Sistema
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Ative este modo exclusivamente durante intervenções na base de dados ou lançamento de novas versões
            </p>
          </div>

          <div className="p-4 rounded-[5px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    form.modoManutencao ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'
                  }`}
                />
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {form.modoManutencao ? 'Modo de Manutenção ATIVO' : 'Plataforma em Operação Normal'}
                </h4>
              </div>
              <p className="text-[11px] text-slate-500 max-w-xl">
                {form.modoManutencao
                  ? 'Atenção: A aplicação móvel exibirá uma tela de manutenção e suspenderá temporariamente a criação de novas vendas e sincronização de stock.'
                  : 'Todas as lojas e caixas operam normalmente com sincronização imediata com o servidor em Luanda.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setForm({ ...form, modoManutencao: !form.modoManutencao })}
              className={`relative inline-flex h-6 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                form.modoManutencao ? 'bg-rose-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  form.modoManutencao ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Conteúdo da Aba 4: Segurança & Sessões */}
      {abaAtiva === 'seguranca' && (
        <div
          className={`p-6 rounded-[5px] border space-y-5 max-w-3xl ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Políticas de Autenticação e Segurança Administrativa
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Parâmetros de encerramento de sessão inativa e proteção contra acessos não autorizados
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
            <div>
              <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                Tempo Limite de Sessão Inativa
              </label>
              <input
                type="text"
                readOnly
                value="60 minutos (Encerramento Automático)"
                className="w-full p-2.5 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="text-slate-600 dark:text-slate-300 font-semibold block mb-1">
                Algoritmo de Hashing de Senhas
              </label>
              <input
                type="text"
                readOnly
                value="bcrypt (Fator de Custo: 12)"
                className="w-full p-2.5 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-mono"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
