import React from 'react';
import { X, Copy, Check } from 'lucide-react';
import { UtilizadorItem } from '../../types';

interface ModalResetSenhaProps {
  utilizador: UtilizadorItem | null;
  onClose: () => void;
  novaSenhaManual: string;
  setNovaSenhaManual: (senha: string) => void;
  onConfirmarReset: (manual: boolean) => void;
  senhaGeradaResultado: { nome: string; email: string; senhaTemporaria: string } | null;
  setSenhaGeradaResultado: (res: any) => void;
  senhaCopiada: boolean;
  onCopiarSenha: (senha: string) => void;
  tema: 'light' | 'dark';
}

export const ModalResetSenha: React.FC<ModalResetSenhaProps> = ({
  utilizador,
  onClose,
  novaSenhaManual,
  setNovaSenhaManual,
  onConfirmarReset,
  senhaGeradaResultado,
  setSenhaGeradaResultado,
  senhaCopiada,
  onCopiarSenha,
  tema
}) => {
  if (!utilizador && !senhaGeradaResultado) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`max-w-md w-full rounded-[5px] p-5 border shadow-xl space-y-4 ${
          tema === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
          <h3 className="text-sm font-semibold">Redefinição de Credenciais / PIN</h3>
          <button
            onClick={() => {
              onClose();
              setSenhaGeradaResultado(null);
            }}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {senhaGeradaResultado ? (
          <div className="space-y-3">
            <div className="p-4 rounded-[5px] bg-emerald-500/10 border border-emerald-500/20 text-xs">
              <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                Nova Senha Temporária Atribuída!
              </p>
              <p className="text-slate-600 dark:text-slate-300 mb-2">
                Utilizador: <strong>{senhaGeradaResultado.nome}</strong> ({senhaGeradaResultado.email})
              </p>
              <div className="flex items-center justify-between p-2 rounded-[6px] bg-white dark:bg-slate-800 border font-mono text-sm font-bold text-slate-800 dark:text-slate-100">
                <span>{senhaGeradaResultado.senhaTemporaria}</span>
                <button
                  onClick={() => onCopiarSenha(senhaGeradaResultado.senhaTemporaria)}
                  className="text-slate-500 hover:text-emerald-600 p-1 cursor-pointer"
                  title="Copiar"
                >
                  {senhaCopiada ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => {
                  onClose();
                  setSenhaGeradaResultado(null);
                }}
                className="px-4 py-1.5 rounded-[6px] bg-[#006C49] text-white text-xs font-medium cursor-pointer"
              >
                Concluir
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            <p className="text-slate-500">
              Escolha como deseja repor a senha de{' '}
              <strong className="text-slate-800 dark:text-slate-200">{utilizador?.nome}</strong>:
            </p>

            <div className="space-y-3">
              <button
                onClick={() => onConfirmarReset(false)}
                className="w-full py-2.5 px-3 rounded-[5px] border border-dashed border-[#006C49] hover:bg-[#006C49]/5 text-[#006C49] font-medium text-xs text-center transition-colors cursor-pointer"
              >
                Gerar Senha Segura Automática (Recomendado)
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                <span className="flex-shrink mx-2 text-slate-400 text-[10px] uppercase">ou digite uma nova</span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
              </div>

              <div>
                <label className="text-slate-500 text-[11px] block mb-1">Nova Senha Manual</label>
                <input
                  type="text"
                  placeholder="Ex: Kandonga@2026"
                  value={novaSenhaManual}
                  onChange={(e) => setNovaSenhaManual(e.target.value)}
                  className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
                />
              </div>

              <button
                disabled={!novaSenhaManual}
                onClick={() => onConfirmarReset(true)}
                className="w-full py-2 px-3 rounded-[6px] bg-[#006C49] disabled:opacity-50 text-white font-medium text-xs cursor-pointer"
              >
                Definir Esta Senha
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

