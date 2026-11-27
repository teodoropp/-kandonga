import React from 'react';
import { StyleSheet, View, Text, ViewStyle } from 'react-native';
import { Cores } from '../constantes/Cores';
import { IconeApp, NomeIcone } from './IconeApp';

interface CartaoMetricaProps {
  legenda: string;
  valorFormatado: string;
  icone: NomeIcone | string;
  corIcone: string;
  /**
   * Ajuste opcional de layout.
   * O cartão não impõe a própria largura: quem o usa decide. No ecrã de
   * Vendas ele vive num carrossel horizontal (largura fixa + `snap`),
   * por isso a largura vem sempre no `style`.
   */
  style?: ViewStyle;
}

export const CartaoMetrica: React.FC<CartaoMetricaProps> = ({
  legenda,
  valorFormatado,
  icone,
  corIcone,
  style,
}) => {
  return (
    <View style={[estilos.contentor, style]}>
      {/* Linha superior: legenda + ícone */}
      <View style={estilos.linhaSuperior}>
        <Text style={estilos.legenda} numberOfLines={1}>
          {legenda}
        </Text>
        <View
          style={[
            estilos.contentorIcone,
            {
              backgroundColor: `${corIcone}20`,
              borderColor: `${corIcone}45`,
            },
          ]}>
          {['grafico', 'moeda', 'carteira', 'documento', 'sacola', 'carrinho'].includes(
            icone as string
          ) ? (
            <IconeApp nome={icone as NomeIcone} tamanho={16} cor={corIcone} />
          ) : (
            <Text style={{ fontSize: 16 }}>{icone}</Text>
          )}
        </View>
      </View>

      {/* Valor em destaque */}
      <Text style={estilos.valor} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {valorFormatado}
      </Text>
    </View>
  );
};

const estilos = StyleSheet.create({
  contentor: {
    backgroundColor: Cores.branco,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 12,
    paddingHorizontal: 14,
    minHeight: 82,
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  linhaSuperior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  legenda: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    flexShrink: 1,
  },
  contentorIcone: {
    width: 28,
    height: 28,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  valor: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.4,
    marginTop: 4,
  },
});