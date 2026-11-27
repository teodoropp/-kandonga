/**
 * Cabeçalho de secção do ecrã inicial.
 *
 * Antes cada secção repetia o mesmo markup (título + "Ver tudo ➔") com estilos
 * ligeiramente diferentes. Agora todos os cabeçalhos ficam iguais.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Cores } from '../constantes/Cores';

interface CabecalhoSeccaoProps {
  titulo: string;
  /** Se definido, mostra o link à direita (ex.: "Ver tudo"). */
  aoVerTudo?: () => void;
  textoLink?: string;
  /** Legenda pequena por baixo do título. */
  legenda?: string;
}

export const CabecalhoSeccao: React.FC<CabecalhoSeccaoProps> = ({
  titulo,
  aoVerTudo,
  textoLink = 'Ver tudo',
  legenda,
}) => (
  <View style={estilos.linha}>
    <View style={estilos.blocoTexto}>
      <Text style={estilos.titulo}>{titulo}</Text>
      {legenda ? <Text style={estilos.legenda}>{legenda}</Text> : null}
    </View>

    {aoVerTudo ? (
      <TouchableOpacity
        onPress={aoVerTudo}
        activeOpacity={0.6}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={estilos.link}>
        <Text style={estilos.textoLink}>{textoLink}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    minHeight: 24,
  },
  blocoTexto: {
    flex: 1,
    marginRight: 12,
  },
  titulo: {
    fontSize: 17,
    fontWeight: '800',
    color: Cores.textoPrincipal,
    letterSpacing: -0.3,
  },
  legenda: {
    fontSize: 12,
    color: Cores.textoMudo,
    marginTop: 2,
  },
  link: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  textoLink: {
    fontSize: 13,
    fontWeight: '700',
    color: Cores.primaria,
  },
});