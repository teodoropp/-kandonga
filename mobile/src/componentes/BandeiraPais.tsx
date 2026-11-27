import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Path, Circle, Polygon, G, ClipPath, Defs } from 'react-native-svg';

export type CodigoPais = 'AO' | 'FR' | 'GB';

interface BandeiraPaisProps {
  codigo: CodigoPais;
  largura?: number;
  altura?: number;
}

/**
 * Bandeira vetorial (SVG) dos países suportados.
 * Substitui emojis Unicode que em vários dispositivos Android/Windows
 * aparecem apenas como letras ("AO", "FR", "GB").
 */
export const BandeiraPais: React.FC<BandeiraPaisProps> = ({
  codigo,
  largura = 28,
  altura = 20,
}) => {
  return (
    <View style={[estilos.moldura, { width: largura, height: altura }]}>
      {codigo === 'AO' && (
        <Svg width={largura} height={altura} viewBox="0 0 28 20">
          {/* Metade superior vermelha */}
          <Rect x="0" y="0" width="28" height="10" fill="#CC092F" />
          {/* Metade inferior preta */}
          <Rect x="0" y="10" width="28" height="10" fill="#000000" />
          {/* Emblema dourado: roda dentada + catana + estrela */}
          <G fill="#FFCB05" stroke="#FFCB05">
            {/* Arco da roda dentada */}
            <Path
              d="M 14 5.2 A 4.8 4.8 0 1 1 11.2 14.1"
              fill="none"
              strokeWidth="1.35"
              strokeDasharray="1.5 0.9"
            />
            {/* Catana estilizada */}
            <Path
              d="M 9.6 13.8 L 16.8 8.2 L 17.6 9.1 L 10.6 14.5 Z"
              strokeWidth="0.2"
            />
            {/* Estrela central */}
            <Polygon
              points="14,7.6 14.4,8.8 15.7,8.8 14.65,9.55 15.05,10.75 14,10 12.95,10.75 13.35,9.55 12.3,8.8 13.6,8.8"
              strokeWidth="0.1"
            />
          </G>
        </Svg>
      )}

      {codigo === 'FR' && (
        <Svg width={largura} height={altura} viewBox="0 0 28 20">
          <Rect x="0" y="0" width="9.34" height="20" fill="#002654" />
          <Rect x="9.33" y="0" width="9.34" height="20" fill="#FFFFFF" />
          <Rect x="18.66" y="0" width="9.34" height="20" fill="#CE1126" />
        </Svg>
      )}

      {codigo === 'GB' && (
        <Svg width={largura} height={altura} viewBox="0 0 28 20">
          <Defs>
            <ClipPath id="clipGB">
              <Rect x="0" y="0" width="28" height="20" />
            </ClipPath>
          </Defs>
          <G clipPath="url(#clipGB)">
            {/* Fundo azul */}
            <Rect x="0" y="0" width="28" height="20" fill="#012169" />
            {/* Diagonais brancas */}
            <Path d="M 0 0 L 28 20 M 28 0 L 0 20" stroke="#FFFFFF" strokeWidth="4" />
            {/* Diagonais vermelhas */}
            <Path d="M 0 0 L 28 20 M 28 0 L 0 20" stroke="#C8102E" strokeWidth="1.6" />
            {/* Cruz branca */}
            <Path d="M 14 0 V 20 M 0 10 H 28" stroke="#FFFFFF" strokeWidth="5.4" />
            {/* Cruz vermelha */}
            <Path d="M 14 0 V 20 M 0 10 H 28" stroke="#C8102E" strokeWidth="3.2" />
          </G>
        </Svg>
      )}
    </View>
  );
};

const estilos = StyleSheet.create({
  moldura: {
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 0.75,
    borderColor: 'rgba(15, 23, 42, 0.14)',
    backgroundColor: '#F1F5F9',
  },
});

export default BandeiraPais;
