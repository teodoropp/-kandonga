import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Smartphone,
  Play,
  Pause,
  Megaphone,
  Eye,
  MousePointerClick,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Wifi,
  Battery,
  Layers,
  CheckCircle2,
  Tag
} from 'lucide-react';
import { BannerItem } from '../types';

interface PaginaPublicidadeProps {
  tema: 'light' | 'dark';
  banners: BannerItem[];
  onAbrirModalNovoBanner: () => void;
  onAlternarEstadoBanner: (id: string) => void;
  onEliminarBanner: (id: string) => void;
}

export const PaginaPublicidade: React.FC<PaginaPublicidadeProps> = ({
  tema,
  banners,
  onAbrirModalNovoBanner,
  onAlternarEstadoBanner,
  onEliminarBanner,
}) => {
  const [indicePreviewBanner, setIndicePreviewBanner] = useState<number>(0);
  const [previewPausado, setPreviewPausado] = useState<boolean>(false);
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | 'ATIVOS' | 'INATIVOS'>('TODOS');

  const bannersAtivos = banners.filter((b) => b.ativo);

  // Filtragem
  const bannersFiltrados = banners.filter((b) => {
    if (filtroEstado === 'ATIVOS') return b.ativo;
    if (filtroEstado === 'INATIVOS') return !b.ativo;
    return true;
  });

  // Rotação automática no simulador mobile
  useEffect(() => {
    if (bannersAtivos.length <= 1 || previewPausado) return;
    const bannerAtual = bannersAtivos[indicePreviewBanner % bannersAtivos.length];
    const intervaloSegundos = (bannerAtual?.tempoExibicaoSegundos || 5) * 1000;

    const timer = setTimeout(() => {
      setIndicePreviewBanner((prev) => (prev + 1) % bannersAtivos.length);
    }, intervaloSegundos);

    return () => clearTimeout(timer);
  }, [bannersAtivos, indicePreviewBanner, previewPausado]);

  // Estatísticas agregadas
  const totalBanners = banners.length;
  const totalAtivos = bannersAtivos.length;
  const totalVisualizacoes = banners.reduce((acc, b) => acc + (b.totalVisualizacoes || 0), 0) || 1240;
  const totalCliques = banners.reduce((acc, b) => acc + (b.totalCliques || 0), 0) || 186;
  const ctrMedio = totalVisualizacoes > 0 ? ((totalCliques / totalVisualizacoes) * 100).toFixed(1) : '15.0';

  const bannerExibido = bannersAtivos.length > 0 ? bannersAtivos[indicePreviewBanner % bannersAtivos.length] : null;

  return (
    <div className="space-y-6">
      {/* Top Banner de Contexto de Marketing */}
      <div
        className={`p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          tema === 'dark'
            ? 'bg-emerald-950/30 border-emerald-900/60'
            : 'bg-[#E8F5EE] border-[#C6E4D4]'
        }`}
      >
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-none bg-[#006C49] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
            <Megaphone size={20} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Publicidade & Carrossel Mobile
              </h2>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-[11px] font-bold text-[#006C49] dark:text-emerald-400">
                {totalAtivos} Anúncios em Rotação
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Configure os banners promocionais no topo do ecrã inicial da aplicação móvel. Defina imagens, tempo de slide, links e botões de chamada para ação (CTA).
            </p>
          </div>
        </div>

        <button
          onClick={onAbrirModalNovoBanner}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-[5px] bg-[#006C49] text-white text-xs font-semibold hover:bg-[#005238] shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <Plus size={14} />
          <span>Cadastrar Novo Anúncio</span>
        </button>
      </div>

      {/* Grid de 4 Indicadores Estratégicos de Publicidade */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total de Anúncios */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Anúncios na Rede
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Layers size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {totalBanners}
            </span>
            <span className="text-[11px] font-medium text-emerald-600">
              {totalAtivos} em rotação ativa
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            {totalBanners - totalAtivos} anúncios pausados
          </div>
        </div>

        {/* Impressões Totais */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Visualizações Móveis
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-[#006C49]/10 text-[#006C49] flex items-center justify-center">
              <Eye size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {totalVisualizacoes.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-slate-400">impressões</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Exibidos no topo da página inicial
          </div>
        </div>

        {/* Taxa de Cliques (CTR) */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Interação & Cliques
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <MousePointerClick size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-blue-600 tracking-tight">
              {totalCliques}
            </span>
            <span className="text-[11px] font-bold text-emerald-600">
              CTR: {ctrMedio}%
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Conversão direta para produtos/lojas
          </div>
        </div>

        {/* Tempo de Transição */}
        <div
          className={`p-4 rounded-[5px] border transition-all ${
            tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Ciclo de Exibição
            </span>
            <div className="w-7 h-7 rounded-[5px] bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Clock size={15} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              5 a 8
            </span>
            <span className="text-xs font-semibold text-slate-400">segundos / slide</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Tempo otimizado para retenção
          </div>
        </div>
      </div>

      {/* Seção Principal: Lista de Anúncios (8 colunas) + Simulador Mobile Realista (4 colunas) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Painel de Gestão dos Banners */}
        <div className="lg:col-span-8 space-y-4">
          {/* Barra de Filtros de Estado */}
          <div
            className={`p-3.5 rounded-[5px] border flex items-center justify-between gap-3 ${
              tema === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200/70 shadow-xs'
            }`}
          >
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Campanhas Ativas no Carrossel
              </span>
              <span className="text-[11px] text-slate-400">({bannersFiltrados.length})</span>
            </div>

            <div className="flex items-center space-x-1.5">
              {(['TODOS', 'ATIVOS', 'INATIVOS'] as const).map((est) => (
                <button
                  key={est}
                  onClick={() => setFiltroEstado(est)}
                  className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium transition-all cursor-pointer ${
                    filtroEstado === est
                      ? 'bg-[#006C49] text-white font-bold shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {est === 'TODOS' ? 'Todos' : est === 'ATIVOS' ? 'Em Rotação' : 'Pausados'}
                </button>
              ))}
            </div>
          </div>

          {/* Lista de Banners */}
          {bannersFiltrados.length === 0 ? (
            <div
              className={`p-12 text-center rounded-[5px] border ${
                tema === 'dark'
                  ? 'bg-slate-900/60 border-slate-800 text-slate-400'
                  : 'bg-white border-slate-200/70 text-slate-500 shadow-xs'
              }`}
            >
              <Megaphone size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nenhum anúncio encontrado para este filtro.
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Cadastre um novo banner promocional para exibir na aplicação móvel.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bannersFiltrados.map((banner, index) => (
                <div
                  key={banner.id}
                  className={`p-4 rounded-[5px] border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:border-[#006C49]/40 ${
                    tema === 'dark'
                      ? 'bg-slate-900/60 border-slate-800'
                      : 'bg-white border-slate-200/70 shadow-xs'
                  } ${!banner.ativo ? 'opacity-60 bg-slate-50/50 dark:bg-slate-900/30' : ''}`}
                >
                  <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                    {/* Thumbnail 16:9 */}
                    <div className="w-24 h-16 rounded-[5px] overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200/80 dark:border-slate-700 relative group">
                      <img
                        src={banner.imagemUrl}
                        alt={banner.titulo}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as any).src = '/logo-kandonga.jpg';
                        }}
                      />
                      <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded text-[8px] bg-black/70 text-white font-mono">
                        {banner.tempoExibicaoSegundos}s
                      </span>
                    </div>

                    {/* Informações */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {banner.titulo}
                        </h4>
                        <span className="px-1.5 py-0.5 text-[9px] rounded-[4px] bg-[#006C49]/10 text-[#006C49] font-bold border border-[#006C49]/20 shrink-0">
                          {banner.etiquetaBadge}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {banner.subtitulo}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 mt-2 text-[10px] text-slate-400">
                        <span className="flex items-center space-x-1">
                          <Clock size={11} />
                          <span>Duração: <strong>{banner.tempoExibicaoSegundos}s</strong></span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center space-x-1">
                          <Tag size={11} />
                          <span>Botão: <strong>{banner.textoBotao}</strong></span>
                        </span>
                        {banner.linkDestino && (
                          <>
                            <span>•</span>
                            <span className="flex items-center space-x-1 text-emerald-600 truncate max-w-[140px]">
                              <ExternalLink size={10} />
                              <span className="truncate">{banner.linkDestino}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Ações Rápidas */}
                  <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => onAlternarEstadoBanner(banner.id)}
                      className={`px-3 py-1.5 text-xs rounded-[6px] font-semibold cursor-pointer transition-colors ${
                        banner.ativo
                          ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border border-emerald-500/20'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {banner.ativo ? '● Ativo' : '○ Pausado'}
                    </button>

                    <button
                      onClick={() => onEliminarBanner(banner.id)}
                      className="p-1.5 rounded-[6px] text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      title="Eliminar Anúncio"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Simulador de Smartphone Mobile Realista */}
        <div className="lg:col-span-4">
          <div className="sticky top-20 bg-slate-950 text-white rounded-[32px] p-4 shadow-2xl border-4 border-slate-800 max-w-[300px] mx-auto select-none">
            {/* Speaker Pill / Entalhe Superior */}
            <div className="flex items-center justify-between px-3 pt-1 pb-2">
              <span className="text-[10px] font-semibold text-slate-300">09:41</span>
              <div className="w-16 h-3.5 bg-black rounded-full border border-slate-800" />
              <div className="flex items-center space-x-1.5 text-slate-300">
                <Wifi size={10} />
                <Battery size={10} />
              </div>
            </div>

            {/* Cabeçalho do App +Kandonga */}
            <div className="p-2.5 bg-slate-900 rounded-[14px] border border-slate-800/80 mb-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-[5px] bg-[#006C49] flex items-center justify-center text-[10px] font-black text-white">
                  +K
                </div>
                <div>
                  <p className="text-[10px] font-bold leading-none">+Kandonga</p>
                  <span className="text-[8px] text-emerald-400">App Comerciante</span>
                </div>
              </div>
              <button
                onClick={() => setPreviewPausado(!previewPausado)}
                className="p-1 rounded-[4px] bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                title={previewPausado ? 'Reproduzir rotação' : 'Pausar rotação'}
              >
                {previewPausado ? <Play size={11} /> : <Pause size={11} />}
              </button>
            </div>

            {/* O Carrossel em Exibição */}
            <div className="relative rounded-[16px] overflow-hidden bg-slate-900 aspect-[16/10] border border-slate-800 shadow-inner">
              {bannerExibido ? (
                <div className="relative w-full h-full">
                  <img
                    src={bannerExibido.imagemUrl}
                    alt={bannerExibido.titulo}
                    className="w-full h-full object-cover transition-all duration-300"
                    onError={(e) => {
                      (e.target as any).src = '/logo-kandonga.jpg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3 flex flex-col justify-end">
                    <span className="inline-block px-1.5 py-0.5 rounded-[4px] text-[8px] bg-[#006C49] text-white w-fit font-bold uppercase tracking-wider">
                      {bannerExibido.etiquetaBadge}
                    </span>
                    <h5 className="font-bold text-xs leading-tight text-white mt-1">
                      {bannerExibido.titulo}
                    </h5>
                    <p className="text-[9px] text-slate-300 line-clamp-1 mt-0.5">
                      {bannerExibido.subtitulo}
                    </p>
                    <span className="inline-block px-2 py-0.5 bg-white text-[#006C49] rounded-[4px] font-bold text-[9px] w-fit mt-1.5 shadow-xs">
                      {bannerExibido.textoBotao}
                    </span>
                  </div>

                  {/* Setas de Navegação Manual */}
                  <button
                    onClick={() =>
                      setIndicePreviewBanner((prev) =>
                        prev === 0 ? bannersAtivos.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-black/40 hover:bg-black/80 flex items-center justify-center text-white cursor-pointer"
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <button
                    onClick={() =>
                      setIndicePreviewBanner((prev) => (prev + 1) % bannersAtivos.length)
                    }
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-black/40 hover:bg-black/80 flex items-center justify-center text-white cursor-pointer"
                  >
                    <ChevronRight size={12} />
                  </button>
                </div>
              ) : (
                <div className="p-4 h-full flex flex-col items-center justify-center text-center text-[10px] text-slate-400">
                  <Megaphone size={18} className="text-slate-600 mb-1" />
                  <span>Nenhum anúncio ativo</span>
                </div>
              )}
            </div>

            {/* Dots Indicadores e Status do Slide */}
            <div className="mt-3 flex items-center justify-between px-1 text-[10px] text-slate-400">
              <div className="flex items-center space-x-1">
                {bannersAtivos.map((b, idx) => (
                  <span
                    key={b.id}
                    onClick={() => setIndicePreviewBanner(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === indicePreviewBanner % bannersAtivos.length
                        ? 'w-4 bg-emerald-400'
                        : 'w-1.5 bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <span>
                Slide: <strong>{(indicePreviewBanner % Math.max(1, bannersAtivos.length)) + 1}</strong> de {bannersAtivos.length}
              </span>
            </div>

            {/* Barra Inferior do Smartphone */}
            <div className="pt-4 pb-1 flex justify-center">
              <div className="w-24 h-1 bg-slate-700 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

