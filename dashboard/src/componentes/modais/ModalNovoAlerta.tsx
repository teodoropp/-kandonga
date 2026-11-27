import React from 'react';
import { X } from 'lucide-react';
import { LojaItem } from '../../types';

interface ModalNovoAlertaProps {
  isOpen: boolean;
  onClose: () => void;
  form: {
    titulo: string;
    mensagem: string;
    tipo: 'INFO' | 'AVISO' | 'URGENTE' | 'MANUTENCAO';
    lojaId: string;
  };
  setForm: (form: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  lojas: LojaItem[];
  tema: 'light' | 'dark';
}

export const ModalNovoAlerta: React.FC<ModalNovoAlertaProps> = ({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
  lojas,
  tema
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className={`max-w-md w-full rounded-[5px] p-5 border shadow-xl space-y-4 ${
          tema === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
          <h3 className="text-sm font-semibold">Emitir Comunicado Global / Alerta</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Título do Comunicado</label>
            <input
              type="text"
              required
              placeholder="Ex: Atualização do Sistema agendada"
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Tipo de Notificação</label>
            <select
              value={form.tipo}
              onChange={(e) => setForm({ ...form, tipo: e.target.value as any })}
              className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
            >
              <option value="INFO">Informativo (Azul)</option>
              <option value="AVISO">Aviso Importante (Amarelo)</option>
              <option value="URGENTE">Urgente (Vermelho)</option>
              <option value="MANUTENCAO">Manutenção Programada (Laranja)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Destinatário</label>
            <select
              value={form.lojaId}
              onChange={(e) => setForm({ ...form, lojaId: e.target.value })}
              className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
            >
              <option value="">Todas as Lojas (Rede Global)</option>
              {lojas.map((l) => (
                <option key={l.id} value={l.id}>
                  Loja: {l.nomeLoja}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Mensagem do Comunicado</label>
            <textarea
              rows={3}
              required
              placeholder="Digite o conteúdo que aparecerá na barra de notificações do telemóvel dos lojistas..."
              value={form.mensagem}
              onChange={(e) => setForm({ ...form, mensagem: e.target.value })}
              className="w-full p-2 rounded-[6px] border outline-none dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-[6px] text-xs font-medium text-slate-500 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-[6px] bg-[#006C49] text-white text-xs font-medium hover:bg-[#085a3f] cursor-pointer"
          >
            Transmitir Comunicado
          </button>
        </div>
      </form>
    </div>
  );
};

