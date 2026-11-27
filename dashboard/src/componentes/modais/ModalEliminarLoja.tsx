import React from 'react';
import { LojaItem } from '../../types';

interface ModalEliminarLojaProps {
  loja: LojaItem | null;
  onClose: () => void;
  onConfirmar: () => void;
  aEliminar?: boolean;
  tema: 'light' | 'dark';
}

export const ModalEliminarLoja: React.FC<ModalEliminarLojaProps> = ({
  loja,
  onClose,
  onConfirmar,
  aEliminar = false,
  tema
}) => {
  if (!loja) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`max-w-md w-full rounded-[5px] p-5 border shadow-xl space-y-3 ${
          tema === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <h3 className="text-sm font-semibold text-rose-600">Eliminar Loja Definitivamente</h3>
        <p className="text-xs text-slate-500">
          Tem a certeza que deseja eliminar a loja <strong className="text-slate-800 dark:text-slate-200">"{loja.nomeLoja}"</strong>?
          Esta ação apagará permanentemente o stock e vendas associadas.
        </p>

        <div className="flex justify-end space-x-2 pt-2">
          <button
            onClick={onClose}
            disabled={aEliminar}
            className="px-3 py-1.5 rounded-[6px] text-xs text-slate-500 font-medium cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            disabled={aEliminar}
            className="px-4 py-1.5 rounded-[6px] text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 cursor-pointer disabled:opacity-60"
          >
            {aEliminar ? "A eliminar..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
};

