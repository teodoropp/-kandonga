/**
 * Conteúdo do ecrã de apresentação (carrossel inicial da app).
 *
 * Para trocar as imagens: coloca os teus 4 ficheiros em
 * `mobile/assets/apresentacao/` com os nomes exactos abaixo.
 *
 * Requisitos recomendados:
 *   - Formato JPG ou PNG
 *   - Resolução vertical 1080 x 1620 (2:3) ou 1080 x 1920 (9:16)
 *   - Tamanho < 500 KB cada (para não inchar o APK)
 *
 * ⚠️ Depois de substituir os ficheiros, reinicia o Metro:
 *    npx expo start -c
 */

/** Slides do carrossel de apresentação */
export const SLIDES_APRESENTACAO = [
  {
    id: 'slide-1',
    imagem: require('../../assets/apresentacao/slide-1.jpg'),
    titulo: 'Controle o Stock',
    descricao:
      'Veja tudo o que entra e sai da sua loja, em tempo real, direto do telemóvel.',
  },
  {
    id: 'slide-2',
    imagem: require('../../assets/apresentacao/slide-2.jpg'),
    titulo: 'Vendas em Segundos',
    descricao:
      'Registe uma venda em poucos toques e o stock atualiza-se automaticamente.',
  },
  {
    id: 'slide-3',
    imagem: require('../../assets/apresentacao/slide-3.jpg'),
    titulo: 'Fiados e Relatórios',
    descricao:
      'Controle quem lhe deve, quando vence e quanto lucrou no seu negócio.',
  },
  {
    id: 'slide-4',
    imagem: require('../../assets/apresentacao/slide-4.jpg'),
    titulo: 'Pronto para Começar',
    descricao:
      'Crie a sua conta grátis e transforme o telemóvel na gestão da sua loja.',
  },
] as const;

/** Tempo que cada slide fica visível antes de passar automaticamente (ms) */
export const TEMPO_SLIDE_MS = 4000;