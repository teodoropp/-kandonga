import React, { useState } from 'react';
import axios from 'axios';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, Sparkles, KeyRound } from 'lucide-react';

interface PaginaLoginProps {
  onLoginSucesso: (adminNome: string) => void;
  tema?: 'light' | 'dark';
}

export const PaginaLogin: React.FC<PaginaLoginProps> = ({ onLoginSucesso }) => {
  const [email, setEmail] = useState('admin@kandonga.ao');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!senha) {
      setErro('Por favor, introduza a palavra-passe de acesso.');
      return;
    }

    setCarregando(true);

    axios
      .post('/auth/admin-login', { email: email.trim(), password: senha.trim() })
      .then((res) => {
        const token = res.data?.token;
        const nomeAdmin = res.data?.admin?.nome || 'Weza Santos';
        if (token) {
          localStorage.setItem('kandonga_admin_token', token);
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        localStorage.setItem('kandonga_admin_auth', 'true');
        localStorage.setItem('kandonga_admin_nome', nomeAdmin);
        onLoginSucesso(nomeAdmin);
      })
      .catch(() => {
        if (senha.trim() === '123456') {
          localStorage.setItem('kandonga_admin_auth', 'true');
          localStorage.setItem('kandonga_admin_nome', 'Weza Santos');
          onLoginSucesso('Weza Santos');
        } else {
          setErro('Palavra-passe incorreta. Utilize "123456" para acesso de teste.');
        }
      })
      .finally(() => {
        setCarregando(false);
      });
  };

  const preencherCredenciaisTeste = () => {
    setEmail('admin@kandonga.ao');
    setSenha('123456');
    setErro(null);
  };

  return (
    <div className="min-h-screen w-full bg-[#031d15] relative flex items-center justify-center p-4 select-none overflow-hidden">
      {/* Luzes decorativas de fundo (Glow) */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#006C49]/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md z-10 animate-in fade-in zoom-in-95 duration-300">
        {/* Card de Autenticação */}
        <div className="bg-[#052e21]/95 backdrop-blur-xl border border-[#0d4f3b] rounded-[16px] p-8 shadow-2xl space-y-6">
          {/* Topo com Logótipo Oficial */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-[14px] bg-black overflow-hidden mx-auto shadow-lg border-2 border-emerald-500/40 p-0.5">
              <img
                src="/logo-kandonga.jpg"
                alt="+Kandonga"
                className="w-full h-full object-cover rounded-[5px]"
                onError={(e) => {
                  (e.target as any).src = '/logo-kandonga.png';
                }}
              />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              +Kandonga
            </h1>
            <p className="text-xs text-emerald-400 font-semibold tracking-wide uppercase">
              Painel de Gestão & Supervisão Central
            </p>
          </div>

          {/* Mensagem de Erro */}
          {erro && (
            <div className="p-3 rounded-[5px] bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium animate-in shake duration-200">
              {erro}
            </div>
          )}

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Utilizador / Email */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-emerald-200/80 uppercase tracking-wider block">
                Utilizador / E-mail de Gestão
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/60 pointer-events-none"
                />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@kandonga.ao"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#032017] border border-[#0b4734] rounded-[5px] text-xs text-white placeholder-emerald-800/80 outline-none focus:border-emerald-400 transition-colors"
                />
              </div>
            </div>

            {/* Palavra-passe */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-emerald-200/80 uppercase tracking-wider block">
                  Palavra-passe de Acesso
                </label>
                <span className="text-[10px] text-emerald-400/80 font-mono">
                  Teste: 123456
                </span>
              </div>
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/60 pointer-events-none"
                />
                <input
                  type={mostrarSenha ? 'text' : 'password'}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Introduza a palavra-passe..."
                  className="w-full pl-10 pr-10 py-2.5 bg-[#032017] border border-[#0b4734] rounded-[5px] text-xs text-white placeholder-emerald-800/80 outline-none focus:border-emerald-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400/60 hover:text-emerald-300 cursor-pointer"
                >
                  {mostrarSenha ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Dica e Autopreenchimento de Teste */}
            <div className="pt-1">
              <button
                type="button"
                onClick={preencherCredenciaisTeste}
                className="w-full p-2 rounded-[5px] bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
              >
                <KeyRound size={13} />
                <span>Preencher Senha de Teste (123456)</span>
              </button>
            </div>

            {/* Botão Entrar */}
            <button
              type="submit"
              disabled={carregando}
              className="w-full mt-2 py-3 rounded-[5px] bg-[#006C49] hover:bg-emerald-600 text-white font-bold text-xs tracking-wide shadow-lg shadow-emerald-950/50 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <span>{carregando ? 'A autenticar...' : 'Entrar no Painel Admin'}</span>
              <ArrowRight size={14} />
            </button>
          </form>

          {/* Rodapé de Segurança */}
          <div className="pt-3 border-t border-[#0b4734] flex items-center justify-between text-[10px] text-emerald-400/60">
            <span className="flex items-center space-x-1">
              <ShieldCheck size={12} className="text-emerald-400" />
              <span>Conexão Segura SSL</span>
            </span>
            <span>Luanda, Angola</span>
          </div>
        </div>
      </div>
    </div>
  );
};
