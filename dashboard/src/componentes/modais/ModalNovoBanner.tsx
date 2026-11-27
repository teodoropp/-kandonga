import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  Image as ImageIcon,
  CheckCircle2,
  Trash2,
  Link2,
  RefreshCw
} from 'lucide-react';

interface ModalNovoBannerProps {
  isOpen: boolean;
  onClose: () => void;
  form: {
    titulo: string;
    subtitulo: string;
    textoBotao: string;
    etiquetaBadge: string;
    imagemUrl: string;
    linkDestino: string;
    tempoExibicaoSegundos: number;
  };
  setForm: (form: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  tema: 'light' | 'dark';
}

export const ModalNovoBanner: React.FC<ModalNovoBannerProps> = ({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
  tema,
}) => {
  const [arrastando, setArrastando] = useState(false);
  const [modoUrl, setModoUrl] = useState(false);
  const [detalhesArquivo, setDetalhesArquivo] = useState<{
    nome: string;
    tamanho: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const processarArquivo = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione um ficheiro de imagem válido (PNG, JPG, WEBP, GIF).');
      return;
    }

    const tamanhoFormatado =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${(file.size / 1024).toFixed(0)} KB`;

    setDetalhesArquivo({
      nome: file.name,
      tamanho: tamanhoFormatado,
    });

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setForm({
          ...form,
          imagemUrl: event.target.result as string,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processarArquivo(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setArrastando(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setArrastando(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setArrastando(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processarArquivo(file);
    }
  };

  const removerImagem = () => {
    setForm({ ...form, imagemUrl: '' });
    setDetalhesArquivo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <form
        onSubmit={onSubmit}
        className={`w-full max-w-3xl rounded-[12px] p-5 border shadow-2xl relative my-auto max-h-[92vh] flex flex-col justify-between ${
          tema === 'dark'
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {/* Cabeçalho Compacto */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-[7px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
              <ImageIcon size={16} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Novo Anúncio no Carrossel Móvel
              </h3>
              <p className="text-[10px] text-slate-400">
                Configure a imagem e as informações que serão exibidas na aplicação móvel
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-[5px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        {/* Corpo com Grid de 2 Colunas: Esquerda Imagem / Direita Textos */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-3.5 overflow-y-auto max-h-[68vh] text-xs">
          {/* Coluna Esquerda (5 colunas): Upload de Imagem e Pré-visualização */}
          <div className="md:col-span-5 space-y-2 flex flex-col justify-start">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                Imagem do Banner
              </label>
              <button
                type="button"
                onClick={() => setModoUrl(!modoUrl)}
                className="text-[10px] text-[#006C49] font-medium hover:underline cursor-pointer flex items-center space-x-1"
              >
                <Link2 size={10} />
                <span>{modoUrl ? 'Do dispositivo' : 'Usar Link'}</span>
              </button>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
              className="hidden"
            />

            {modoUrl ? (
              <div className="space-y-1.5">
                <input
                  type="url"
                  placeholder="https://exemplo.com/banner.jpg"
                  value={form.imagemUrl}
                  onChange={(e) => setForm({ ...form, imagemUrl: e.target.value })}
                  className={`w-full p-2 text-xs rounded-[7px] border outline-none font-mono ${
                    tema === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
                {form.imagemUrl && (
                  <div className="relative rounded-[5px] overflow-hidden aspect-[16/9] border border-slate-200 dark:border-slate-700">
                    <img src={form.imagemUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            ) : !form.imagemUrl ? (
              /* Dropzone Compacta e Bonita */
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-4 border-2 border-dashed rounded-[5px] flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[160px] ${
                  arrastando
                    ? 'border-[#006C49] bg-[#006C49]/10'
                    : tema === 'dark'
                    ? 'border-slate-700 hover:border-[#006C49] bg-slate-800/40'
                    : 'border-slate-300 hover:border-[#006C49] bg-slate-50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-[#006C49]/10 text-[#006C49] flex items-center justify-center mb-2">
                  <UploadCloud size={20} />
                </div>
                <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  Carregar do Dispositivo
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Arraste ou clique para selecionar
                </p>
                <span className="mt-2 text-[9px] text-slate-400 font-medium px-2 py-0.5 rounded bg-slate-200/60 dark:bg-slate-700">
                  PNG, JPG, WEBP (16:9)
                </span>
              </div>
            ) : (
              /* Preview 16:9 Compacto e Atraente */
              <div className="space-y-1.5">
                <div className="relative rounded-[5px] overflow-hidden aspect-[16/9] border border-slate-200 dark:border-slate-700 shadow-sm group">
                  <img
                    src={form.imagemUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2.5 flex flex-col justify-end">
                    {form.etiquetaBadge && (
                      <span className="px-1.5 py-0.2 rounded text-[8px] bg-[#006C49] text-white font-bold uppercase w-fit mb-0.5">
                        {form.etiquetaBadge}
                      </span>
                    )}
                    <p className="font-bold text-xs text-white leading-tight truncate">
                      {form.titulo || 'Título do Anúncio'}
                    </p>
                    <p className="text-[9px] text-slate-300 truncate">
                      {form.subtitulo || 'Subtítulo do anúncio'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removerImagem}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 hover:bg-rose-600 text-white cursor-pointer"
                    title="Remover Imagem"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px] px-0.5">
                  <span className="text-slate-400 truncate max-w-[140px]">
                    {detalhesArquivo?.nome || 'Imagem pronta'}
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[#006C49] font-semibold hover:underline cursor-pointer flex items-center space-x-1"
                  >
                    <RefreshCw size={10} />
                    <span>Trocar Imagem</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Coluna Direita (7 colunas): Campos de Informação do Banner */}
          <div className="md:col-span-7 space-y-2.5">
            <div>
              <label className="text-slate-600 dark:text-slate-300 text-[10px] font-semibold block mb-0.5">
                Título Principal
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Super Promoção de Bebidas"
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                className={`w-full p-2 text-xs rounded-[7px] border outline-none font-medium ${
                  tema === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#006C49] focus:bg-white'
                }`}
              />
            </div>

            <div>
              <label className="text-slate-600 dark:text-slate-300 text-[10px] font-semibold block mb-0.5">
                Subtítulo / Descrição
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Descontos especiais em caixas e latas"
                value={form.subtitulo}
                onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
                className={`w-full p-2 text-xs rounded-[7px] border outline-none font-medium ${
                  tema === 'dark'
                    ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#006C49] focus:bg-white'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-slate-600 dark:text-slate-300 text-[10px] font-semibold block mb-0.5">
                  Etiqueta Badge
                </label>
                <input
                  type="text"
                  placeholder="Ex: DESTAQUE"
                  value={form.etiquetaBadge}
                  onChange={(e) => setForm({ ...form, etiquetaBadge: e.target.value })}
                  className={`w-full p-2 text-xs rounded-[7px] border outline-none font-medium ${
                    tema === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]'
                      : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#006C49] focus:bg-white'
                  }`}
                />
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-300 text-[10px] font-semibold block mb-0.5">
                  Texto do Botão
                </label>
                <input
                  type="text"
                  placeholder="Ex: Ver Ofertas"
                  value={form.textoBotao}
                  onChange={(e) => setForm({ ...form, textoBotao: e.target.value })}
                  className={`w-full p-2 text-xs rounded-[7px] border outline-none font-medium ${
                    tema === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]'
                      : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#006C49] focus:bg-white'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-slate-600 dark:text-slate-300 text-[10px] font-semibold block mb-0.5">
                  Tempo no App
                </label>
                <select
                  value={form.tempoExibicaoSegundos}
                  onChange={(e) =>
                    setForm({ ...form, tempoExibicaoSegundos: Number(e.target.value) })
                  }
                  className={`w-full p-2 text-xs rounded-[7px] border outline-none cursor-pointer ${
                    tema === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value={3}>3 Segundos</option>
                  <option value={5}>5 Segundos (Recomendado)</option>
                  <option value={7}>7 Segundos</option>
                  <option value={10}>10 Segundos</option>
                </select>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-300 text-[10px] font-semibold block mb-0.5">
                  Link de Destino
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={form.linkDestino}
                  onChange={(e) => setForm({ ...form, linkDestino: e.target.value })}
                  className={`w-full p-2 text-xs rounded-[7px] border outline-none font-mono ${
                    tema === 'dark'
                      ? 'bg-slate-800 border-slate-700 text-slate-100 focus:border-[#006C49]'
                      : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-[#006C49] focus:bg-white'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé com Botões em Linha */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
          <span className="text-[10px] text-slate-400">
            A imagem será comprimida e sincronizada na app móvel
          </span>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-[7px] text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!form.imagemUrl}
              className="px-4 py-1.5 rounded-[7px] bg-[#006C49] hover:bg-[#005238] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              Publicar no App
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

