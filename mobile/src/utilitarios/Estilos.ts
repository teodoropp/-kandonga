import { Platform, TextStyle } from 'react-native';

/**
 * Estilo para os campos de texto dos ecrãs de Login, Cadastro e Relatórios.
 *
 * No browser, o React Native Web desenha o contorno de foco nativo do browser
 * à volta do input. Em apps mobile esse contorno não existe — por isso, no
 * web, é removido para o comportamento ficar igual em todas as plataformas.
 */
export const SEM_CONTORNO_FOCO = Platform.select({
  web: { outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle,
  default: {},
});

/**
 * Estilo para contentores de campo (a "caixa" à volta do input).
 * Sem alteração de cor ou largura ao focar — o utilizador pediu
 * explicitamente que a borda não mude.
 */
export const CAIXA_CAMPO = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#E2E8F0',
  borderRadius: 100,
  marginBottom: 12,
  paddingHorizontal: 16,
  height: 54,
};