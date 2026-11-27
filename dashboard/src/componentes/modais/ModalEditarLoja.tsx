import React from 'react';
import { X } from 'lucide-react';
import { LojaItem } from '../../types';

interface ModalEditarLojaProps {
  loja: LojaItem | null;
  setLoja: (loja: LojaItem | null) => void;
  onSalvar: (e: React.FormEvent) => void;
  tema: 'light' | 'dark';
}

export const ModalEditarLoja: React.FC<ModalEditarLojaProps> = ({ loja, setLoja, onSalvar, tema }) => {
  if (!loja) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={onSalvar}
        className={`max-w-md w-full rounded-[5px] p-5 border shadow-xl space-y-3.5 ${
          tema === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <div className="flex items-center justify-between border-b pb-2.5 dark:border-slate-800">
          <h3 className="text-sm font-semibold">Editar Dados da Loja</h3>
          <button type="button" onClick={() => setLoja(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-2.5 text-xs">
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Nome da Loja</label>
            <input
              type="text"
              required
              value={loja.nomeLoja}
              onChange={(e) => setLoja({ ...loja, nomeLoja: e.target.value })}
              className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] block mb-1">NIF</label>
            <input
              type="text"
              value={loja.nif || ''}
              onChange={(e) => setLoja({ ...loja, nif: e.target.value })}
              className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Endereço</label>
            <input
              type="text"
              required
              value={loja.endereco}
              onChange={(e) => setLoja({ ...loja, endereco: e.target.value })}
              className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Telefone</label>
            <input
              type="text"
              required
              value={loja.telefone}
              onChange={(e) => setLoja({ ...loja, telefone: e.target.value })}
              className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t dark:border-slate-800">
          <button
            type="button"
            onClick={() => setLoja(null)}
            className="px-3 py-1.5 rounded-[6px] text-xs font-medium text-slate-500 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-[6px] bg-[#006C49] text-white text-xs font-medium hover:bg-[#085a3f] cursor-pointer"
          >
            Salvar
          </button>
        </div>
      </form>
    </div>
  );
};

