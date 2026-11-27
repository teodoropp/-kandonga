/**
 * Paleta de cores oficial e padronizada da aplicação +Kandonga / Meu Stock
 * Seguindo fielmente o Verde Esmeralda Oficial (#006C49) como cor verde única.
 */

export const Cores = {
  // Cor verde única oficial da marca (+Kandonga)
  primaria: '#006C49',
  primariaClara: '#E6F4EA',
  primariaSubtil: '#F0FDF4',

  // Superfícies e Fundos
  fundoEcra: '#F8F9FA',        // Fundo suave e equilibrado
  branco: '#FFFFFF',           // Fundo dos cartões (sólido e puro)
  preto: '#121212',

  // Texto e Contrastes
  textoPrincipal: '#1C1C1E',
  textoSecundario: '#515F74',
  textoMudo: '#8E9AA8',
  textoClaro: '#FFFFFF',

  // Bordas e Divisórias
  bordaSuave: '#E2E8F0',
  bordaAtiva: '#006C49',

  // Badges e Métodos de Pagamento
  dinheiroVerdeFundo: '#E6F4EA',
  dinheiroVerdeTexto: '#006C49',

  multicaixaRoxoFundo: '#F3E8FF',
  multicaixaRoxoTexto: '#9333EA',

  fiadoVermelhoFundo: '#FEE2E2',
  fiadoVermelhoTexto: '#EF4444',

  transferenciaAzulFundo: '#E0F2FE',
  transferenciaAzulTexto: '#0284C7',

  // Alertas e Destaques
  alertaRosaFundo: '#FFF1F2',
  alertaRosaBorda: '#FFE4E6',
  alertaRosaTexto: '#E11D48',

  lucroPositivoFundo: '#E6F4EA',
  lucroPositivoTexto: '#006C49',
  lucroPositivoBorda: 'rgba(0, 108, 73, 0.2)',
};

/**
 * Raio de borda dos cartões, caixas e campos: 5 px em toda a aplicação.
 *
 * Excepção deliberada: tudo o que é circular por natureza (avatar, sino,
 * botão "+" flutuante, pontos de estado, teclas do PIN) e tudo o que é
 * pílula/badge/cápsula (chips de filtro, indicadores de página, barras de
 * progresso) mantém o raio que tinha — meio do lado ou 100 — para não
 * perderem a forma redonda.
 */
export const RAIO_CARTAO = 5;
