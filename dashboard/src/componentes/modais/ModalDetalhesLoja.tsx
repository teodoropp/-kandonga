import React from 'react';
import { X } from 'lucide-react';
import { LojaItem } from '../../types';

interface ModalDetalhesLojaProps {
  loja: LojaItem | null;
  onClose: () => void;
  tema: 'light' | 'dark';
}

export const ModalDetalhesLoja: React.FC<ModalDetalhesLojaProps> = ({ loja, onClose, tema }) => {
  if (!loja) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`max-w-xl w-full rounded-[5px] p-5 border shadow-xl space-y-4 ${
          tema === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
          <h3 className="text-sm font-semibold">{loja.nomeLoja}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-slate-800/50">
            <span className="text-slate-400 text-[10px] block">NIF</span>
            <span className="font-mono font-medium">{loja.nif || 'Não informado'}</span>
          </div>
          <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-slate-800/50">
            <span className="text-slate-400 text-[10px] block">Plano</span>
            <span className="font-medium">{loja.plano}</span>
          </div>
          <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-slate-800/50">
            <span className="text-slate-400 text-[10px] block">Endereço</span>
            <span className="font-medium">{loja.endereco}</span>
          </div>
          <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-slate-800/50">
            <span className="text-slate-400 text-[10px] block">Contacto</span>
            <span className="font-medium">{loja.telefone}</span>
          </div>
        </div>

        <div className="p-3 rounded-[5px] border border-emerald-500/20 bg-emerald-500/5 text-xs">
          <p className="font-semibold text-emerald-700 dark:text-emerald-400 text-[11px] mb-1">Proprietário da Loja</p>
          <p className="font-medium">
            {loja.proprietario.nome} ({loja.proprietario.email})
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-[6px] bg-slate-100 dark:bg-slate-800 text-xs font-medium cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

