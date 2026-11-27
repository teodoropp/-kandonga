import React from 'react';
import Svg, { Path, Rect, Circle, Line } from 'react-native-svg';

export type NomeIcone =
  | 'inicio'
  | 'inicio-ativo'
  | 'vendas'
  | 'vendas-ativo'
  | 'produtos'
  | 'produtos-ativo'
  | 'relatorios'
  | 'relatorios-ativo'
  | 'carrinho'
  | 'adicionar-produto'
  | 'adicionar-fiado'
  | 'sacola'
  | 'contactless'
  | 'pessoas'
  | 'sino'
  | 'sino-cheio'
  | 'mais'
  | 'seta-direita'
  | 'seta-longa-direita'
  | 'partilhar'
  | 'grafico'
  | 'moeda'
  | 'carteira'
  | 'documento'
  | 'lupa'
  | 'menos'
  | 'check'
  | 'seta-esquerda'
  | 'editar'
  | 'codigo-barras'
  | 'lixo'
  | 'caixa'
  | 'camiao'
  | 'tendencia-cima'
  | 'tendencia-baixo'
  | 'seta-baixo'
  | 'seta-cima'
  | 'mensagem'
  | 'bluetooth'
  | 'camadas'
  | 'categoria'
  | 'cadeado'
  | 'loja'
  | 'alvo'
  | 'lua'
  | 'engrenagem'
  | 'banco'
  | 'auscultadores'
  | 'sair'
  | 'escudo'
  | 'recarregar'
  | 'relogio'
  | 'calendario'
  | 'alerta'
  | 'info'
  | 'whatsapp'
  | 'telefone'
  | 'email'
  | 'estrela'
  | 'pin'
  | 'fechar';

interface IconeAppProps {
  nome: NomeIcone;
  tamanho?: number;
  cor?: string;
}

/**
 * Ícone SVG da aplicação.
 *
 * Memoizado: como só depende de `nome` / `tamanho` / `cor`, o React passa a
 * reaproveitar o SVG já desenhado em vez de o recalcular em cada render do
 * ecrã. Num ecrã com 30+ ícones isto corta trabalho no thread de JS.
 */
export const IconeApp: React.FC<IconeAppProps> = React.memo(
  ({ nome, tamanho = 22, cor = '#64748B' }) => {
  switch (nome) {
    case 'inicio':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H4.5A1.5 1.5 0 0 1 3 20v-9.5z"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'inicio-ativo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill={cor}>
          <Path
            d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H4.5A1.5 1.5 0 0 1 3 20v-9.5z"
          />
        </Svg>
      );

    case 'vendas':
    case 'vendas-ativo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 3h2l2.5 12h11.5l2-9H6"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="9" cy="19.5" r="1.5" fill={cor} />
          <Circle cx="17" cy="19.5" r="1.5" fill={cor} />
        </Svg>
      );

    case 'produtos':
    case 'produtos-ativo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3"
            y="4"
            width="18"
            height="16"
            rx="2"
            stroke={cor}
            strokeWidth="2"
          />
          <Line x1="3" y1="9" x2="21" y2="9" stroke={cor} strokeWidth="1.8" />
          <Line x1="10" y1="13" x2="14" y2="13" stroke={cor} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'relatorios':
    case 'relatorios-ativo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Rect x="4" y="11" width="3.5" height="9" rx="1" fill={cor} />
          <Rect x="10.25" y="4" width="3.5" height="16" rx="1" fill={cor} />
          <Rect x="16.5" y="14" width="3.5" height="6" rx="1" fill={cor} />
        </Svg>
      );

    case 'carrinho':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M2 3h3l2.8 12.5h11.4l2.4-9.5H6.2"
            stroke={cor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="9.5" cy="20" r="1.8" fill={cor} />
          <Circle cx="17.5" cy="20" r="1.8" fill={cor} />
        </Svg>
      );

    case 'adicionar-produto':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            stroke={cor}
            strokeWidth="2.2"
          />
          <Line x1="12" y1="8" x2="12" y2="16" stroke={cor} strokeWidth="2.4" strokeLinecap="round" />
          <Line x1="8" y1="12" x2="16" y2="12" stroke={cor} strokeWidth="2.4" strokeLinecap="round" />
        </Svg>
      );

    case 'adicionar-fiado':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="10" cy="8" r="4" stroke={cor} strokeWidth="2" />
          <Path
            d="M3 20c0-3.5 3.5-5.5 7-5.5s7 2 7 5.5"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <Line x1="19" y1="8" x2="19" y2="14" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Line x1="16" y1="11" x2="22" y2="11" stroke={cor} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'sacola':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6 7h12l1.5 13H4.5L6 7z"
            stroke={cor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <Path
            d="M9 10V6a3 3 0 0 1 6 0v4"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'contactless':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Rect x="2" y="5" width="20" height="14" rx="3" stroke={cor} strokeWidth="2" />
          <Line x1="2" y1="10" x2="22" y2="10" stroke={cor} strokeWidth="1.8" />
          <Circle cx="6.5" cy="15" r="1.5" fill={cor} />
          <Path
            d="M14 13.5a2 2 0 0 1 0 3M16.5 12a4 4 0 0 1 0 6"
            stroke={cor}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'pessoas':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="9" cy="8" r="3.5" stroke={cor} strokeWidth="2" />
          <Path
            d="M3 19c0-3 3-4.5 6-4.5s6 1.5 6 4.5"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <Path
            d="M16 5.5a3 3 0 0 1 0 5M18 19c0-2.5-2-3.8-4-4.2"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'sino':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9z"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M13.73 21a2 2 0 0 1-3.46 0"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'sino-cheio':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9z"
            fill={cor}
          />
          <Path
            d="M13.73 21a2 2 0 0 1-3.46 0"
            stroke={cor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'mais':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Line x1="12" y1="5" x2="12" y2="19" stroke={cor} strokeWidth="2.5" strokeLinecap="round" />
          <Line x1="5" y1="12" x2="19" y2="12" stroke={cor} strokeWidth="2.5" strokeLinecap="round" />
        </Svg>
      );

    case 'seta-direita':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 6l6 6-6 6"
            stroke={cor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'seta-longa-direita':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Line x1="4" y1="12" x2="20" y2="12" stroke={cor} strokeWidth="2.2" strokeLinecap="round" />
          <Path d="M14 6l6 6-6 6" stroke={cor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'partilhar':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="18" cy="5" r="3" stroke={cor} strokeWidth="2" />
          <Circle cx="6" cy="12" r="3" stroke={cor} strokeWidth="2" />
          <Circle cx="18" cy="19" r="3" stroke={cor} strokeWidth="2" />
          <Line x1="8.59" y1="13.51" x2="15.42" y2="17.49" stroke={cor} strokeWidth="2" />
          <Line x1="15.41" y1="6.51" x2="8.59" y2="10.49" stroke={cor} strokeWidth="2" />
        </Svg>
      );

    case 'grafico':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M23 6l-9.5 9.5-5-5L1 18"
            stroke={cor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M17 6h6v6"
            stroke={cor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'moeda':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" stroke={cor} strokeWidth="2" />
          <Path
            d="M12 7v10M14.5 9.5a2 2 0 0 0-2.5-1.5H10a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H9.5A2 2 0 0 1 7 14.5"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'carteira':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"
            stroke={cor}
            strokeWidth="2"
          />
          <Path d="M16 3H4a2 2 0 0 0-2 2v2h18V5a2 2 0 0 0-2-2z" stroke={cor} strokeWidth="1.8" />
          <Circle cx="16" cy="14" r="1.5" fill={cor} />
        </Svg>
      );

    case 'documento':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"
            stroke={cor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <Path d="M14 2v6h6" stroke={cor} strokeWidth="2" />
          <Line x1="16" y1="13" x2="8" y2="13" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Line x1="16" y1="17" x2="8" y2="17" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Line x1="10" y1="9" x2="8" y2="9" stroke={cor} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'lupa':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="11" cy="11" r="7" stroke={cor} strokeWidth="2" />
          <Line x1="16.5" y1="16.5" x2="21" y2="21" stroke={cor} strokeWidth="2.2" strokeLinecap="round" />
        </Svg>
      );

    case 'menos':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Line x1="5" y1="12" x2="19" y2="12" stroke={cor} strokeWidth="2.5" strokeLinecap="round" />
        </Svg>
      );

    case 'check':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M20 6L9 17l-5-5" stroke={cor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'seta-esquerda':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Line x1="19" y1="12" x2="5" y2="12" stroke={cor} strokeWidth="2.2" strokeLinecap="round" />
          <Path d="M11 6l-6 6 6 6" stroke={cor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'editar':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'codigo-barras':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Line x1="3" y1="5" x2="3" y2="19" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Line x1="6" y1="5" x2="6" y2="19" stroke={cor} strokeWidth="1.5" strokeLinecap="round" />
          <Line x1="10" y1="5" x2="10" y2="19" stroke={cor} strokeWidth="3" strokeLinecap="round" />
          <Line x1="14" y1="5" x2="14" y2="19" stroke={cor} strokeWidth="1.5" strokeLinecap="round" />
          <Line x1="18" y1="5" x2="18" y2="19" stroke={cor} strokeWidth="2.5" strokeLinecap="round" />
          <Line x1="21" y1="5" x2="21" y2="19" stroke={cor} strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    case 'lixo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Line x1="10" y1="11" x2="10" y2="17" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Line x1="14" y1="11" x2="14" y2="17" stroke={cor} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'caixa':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'camiao':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Rect x="1" y="3" width="15" height="13" rx="2" stroke={cor} strokeWidth="2" />
          <Path d="M16 8h4l3 4v4h-7V8z" stroke={cor} strokeWidth="2" strokeLinejoin="round" />
          <Circle cx="5.5" cy="18.5" r="2.5" stroke={cor} strokeWidth="2" />
          <Circle cx="18.5" cy="18.5" r="2.5" stroke={cor} strokeWidth="2" />
        </Svg>
      );

    case 'tendencia-cima':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M23 6l-9.5 9.5-5-5L1 18"
            stroke={cor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M17 6h6v6"
            stroke={cor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'tendencia-baixo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M23 18l-9.5-9.5-5 5L1 6"
            stroke={cor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M17 18h6v-6"
            stroke={cor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'seta-baixo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6 9l6 6 6-6"
            stroke={cor}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'seta-cima':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M18 15l-6-6-6 6"
            stroke={cor}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'mensagem':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
            stroke={cor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'bluetooth':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6.5 6.5l11 11L12 23V1l5.5 5.5-11 11"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'camadas':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'categoria':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Rect x="3" y="3" width="7" height="7" rx="2" stroke={cor} strokeWidth="2" />
          <Rect x="14" y="3" width="7" height="7" rx="2" stroke={cor} strokeWidth="2" />
          <Rect x="14" y="14" width="7" height="7" rx="2" stroke={cor} strokeWidth="2" />
          <Rect x="3" y="14" width="7" height="7" rx="2" stroke={cor} strokeWidth="2" />
        </Svg>
      );

    case 'cadeado':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Rect x="4" y="11" width="16" height="11" rx="3" stroke={cor} strokeWidth="2" />
          <Path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="12" cy="16.5" r="1.5" fill={cor} />
        </Svg>
      );

    case 'loja':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M3 9l1-6h16l1 6" stroke={cor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" stroke={cor} strokeWidth="2" />
          <Path d="M4 14v7h16v-7" stroke={cor} strokeWidth="2" strokeLinejoin="round" />
          <Path d="M9 21v-4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4" stroke={cor} strokeWidth="2" />
        </Svg>
      );

    case 'alvo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" stroke={cor} strokeWidth="2" />
          <Circle cx="12" cy="12" r="5" stroke={cor} strokeWidth="2" />
          <Circle cx="12" cy="12" r="1.5" fill={cor} />
        </Svg>
      );

    case 'lua':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'engrenagem':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="3" stroke={cor} strokeWidth="2" />
          <Path
            d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
            stroke={cor}
            strokeWidth="1.8"
          />
        </Svg>
      );

    case 'banco':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M3 21h18M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M12 3l9 7H3l9-7z" stroke={cor} strokeWidth="2" strokeLinejoin="round" />
        </Svg>
      );

    case 'auscultadores':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5a10 10 0 0 1 20 0v5a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" stroke={cor} strokeWidth="2" />
        </Svg>
      );

    case 'sair':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke={cor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M16 17l5-5-5-5" stroke={cor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Line x1="21" y1="12" x2="9" y2="12" stroke={cor} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'escudo':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={cor} strokeWidth="2" strokeLinejoin="round" />
        </Svg>
      );

    case 'recarregar':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M23 4v6h-6" stroke={cor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M1 20v-6h6" stroke={cor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" stroke={cor} strokeWidth="2" />
        </Svg>
      );

    case 'relogio':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" stroke={cor} strokeWidth="2" />
          <Path d="M12 7v5l3 3" stroke={cor} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'calendario':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Rect x="3" y="4" width="18" height="18" rx="2" stroke={cor} strokeWidth="2" />
          <Line x1="16" y1="2" x2="16" y2="6" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Line x1="8" y1="2" x2="8" y2="6" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Line x1="3" y1="10" x2="21" y2="10" stroke={cor} strokeWidth="2" />
        </Svg>
      );

    case 'alerta':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke={cor} strokeWidth="2" strokeLinejoin="round" />
          <Line x1="12" y1="9" x2="12" y2="13" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="12" cy="17" r="1" fill={cor} />
        </Svg>
      );

    case 'info':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" stroke={cor} strokeWidth="2" />
          <Line x1="12" y1="16" x2="12" y2="12" stroke={cor} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="12" cy="8" r="1" fill={cor} />
        </Svg>
      );

    case 'whatsapp':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
            stroke={cor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'telefone':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
            stroke={cor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'email':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke={cor} strokeWidth="2" strokeLinejoin="round" />
          <Path d="M22 6l-10 7L2 6" stroke={cor} strokeWidth="2" strokeLinejoin="round" />
        </Svg>
      );

    case 'estrela':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            stroke={cor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'pin':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
            stroke={cor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="12" cy="10" r="3" stroke={cor} strokeWidth="2" />
        </Svg>
      );

    case 'fechar':
      return (
        <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
          <Line x1="6" y1="6" x2="18" y2="18" stroke={cor} strokeWidth="2.5" strokeLinecap="round" />
          <Line x1="6" y1="18" x2="18" y2="6" stroke={cor} strokeWidth="2.5" strokeLinecap="round" />
        </Svg>
      );

    default:
      return null;
  }
  },
  // As props são primitivas, por isso a comparação por referência é suficiente
  (anterior, seguinte) =>
    anterior.nome === seguinte.nome &&
    anterior.tamanho === seguinte.tamanho &&
    anterior.cor === seguinte.cor
);

IconeApp.displayName = 'IconeApp';
