/**
 * Mosaico de acções rápidas do ecrã inicial.
 * Design alinhado com o protótipo inicial (curvas arredondadas 18px e cores sólidas).
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Cores } from '../constantes/Cores';
import { IconeApp } from './IconeApp';
import { useToque } from '../utilitarios/Animacoes';

export interface AccaoRapidaDef {
  id: string;
  rotulo: string;
  descricao?: string;
  icone: any;
  variante?: 'principal' | 'secundario';
  cor: string;
  corFundoIcone?: string;
}

interface AcaoRapidaProps {
  accao: AccaoRapidaDef;
  aoTocar: () => void;
}

const AcaoRapida: React.FC<AcaoRapidaProps> = ({ accao, aoTocar }) => {
  const toque = useToque(0.94);

  return (
    <Animated.View style={[estilos.mosaico, toque.animatedStyle]}>
      <TouchableOpacity
        style={[
          estilos.cartao,
          { backgroundColor: accao.cor },
        ]}
        onPress={aoTocar}
        activeOpacity={0.85}>
        <View style={estilos.caixaIcone}>
          <IconeApp
            nome={accao.icone}
            tamanho={24}
            cor="#FFFFFF"
          />
        </View>

        <Text style={estilos.rotulo} numberOfLines={2}>
          {accao.rotulo}
        </Text>

        {!!accao.descricao && (
          <Text style={estilos.descricao} numberOfLines={1}>
            {accao.descricao}
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

interface AcoesRapidasProps {
  accoes: AccaoRapidaDef[];
  aoTocar: (id: string) => void;
}

export const AcoesRapidas: React.FC<AcoesRapidasProps> = ({ accoes, aoTocar }) => (
  <View style={estilos.grelha}>
    {accoes.map((accao) => (
      <AcaoRapida key={accao.id} accao={accao} aoTocar={() => aoTocar(accao.id)} />
    ))}
  </View>
);

const estilos = StyleSheet.create({
  grelha: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  mosaico: {
    flex: 1,
    aspectRatio: 0.95,
  },
  cartao: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  caixaIcone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotulo: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    color: '#FFFFFF',
    lineHeight: 17,
  },
  descricao: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.75)',
  },
});

export default AcoesRapidas;