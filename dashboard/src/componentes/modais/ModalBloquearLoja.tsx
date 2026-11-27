import React from 'react';
import { LojaItem } from '../../types';

interface ModalBloquearLojaProps {
  loja: LojaItem | null;
  onClose: () => void;
  onConfirmar: () => void;
  motivoBloqueio: string;
  setMotivoBloqueio: (motivo: string) => void;
  tema: 'light' | 'dark';
}

export const ModalBloquearLoja: React.FC<ModalBloquearLojaProps> = ({
  loja,
  onClose,
  onConfirmar,
  motivoBloqueio,
  setMotivoBloqueio,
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
        <h3 className="text-sm font-semibold">
          {loja.estado === 'ATIVA' ? 'Bloquear Acesso da Loja' : 'Desbloquear Loja'}
        </h3>
        <p className="text-xs text-slate-500">
          {loja.estado === 'ATIVA'
            ? `A loja "${loja.nomeLoja}" será suspensa e os utilizadores não poderão faturar até nova instrução.`
            : `A loja "${loja.nomeLoja}" será reativada.`}
        </p>

        <textarea
          rows={2}
          placeholder="Justificativa administrativa..."
          value={motivoBloqueio}
          onChange={(e) => setMotivoBloqueio(e.target.value)}
          className="w-full p-2 rounded-[6px] border text-xs outline-none dark:bg-slate-800 dark:border-slate-700"
        />

        <div className="flex justify-end space-x-2 pt-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-[6px] text-xs text-slate-500 font-medium cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            className={`px-4 py-1.5 rounded-[6px] text-xs font-medium text-white cursor-pointer ${
              loja.estado === 'ATIVA' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-[#006C49] hover:bg-[#085a3f]'
            }`}
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
};

