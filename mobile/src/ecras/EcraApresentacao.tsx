/**
 * Ecrã de Apresentação (Onboarding)
 *
 * Cada imagem cobre o ecrã inteiro. O título e a descrição ficam sobre a imagem,
 * e o botão "Seguinte" fica no canto inferior direito (pequeno, como pedido).
 * Só aparece na primeira vez que a app é aberta.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  Animated,
  Easing,
  Platform,
  StatusBar,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexto/ContextoAplicacao';
import { useIdioma } from '../contexto/ContextoIdioma';
import { Cores } from '../constantes/Cores';
import { SLIDES_APRESENTACAO, TEMPO_SLIDE_MS } from '../constantes/SlidesApresentacao';

/**
 * Tipo de letra dos textos sobrepostos à imagem.
 * "Segoe UI" existe apenas no Windows/web — no Android e iOS o sistema
 * usa a sua fonte nativa, por isso o fallback é explícito.
 */
const FONTE_TEXTO = Platform.select({
  web: '"Segoe UI", "Segoe UI Regular", system-ui, sans-serif',
  ios: 'System',
  default: 'sans-serif',
});

/**
 * FONDO ESCURO ATÉ AO TEXTO (opcional).
 *
 * O texto branco perde-se em imagens claras. A sombra já ajuda, mas se
 * quiseres garantia total, muda isto para `true` — aparece uma faixa
 * escura subtil APENAS por trás do texto (não escurece a imagem toda).
 */
const USAR_VEIO_ESCURO_NO_TEXTO = false;

const VeioEscuro: React.FC = () => (
  <>
    <View style={estilos.veioLeve} pointerEvents="none" />
    <View style={estilos.veioForte} pointerEvents="none" />
  </>
);

export const EcraApresentacao: React.FC = () => {
  const { concluirApresentacao } = useAuth();
  const { t } = useIdioma();
  const insets = useSafeAreaInsets();
  const { width: larguraJanela } = useWindowDimensions();
  const larguraSlide = Math.min(larguraJanela, 460);

  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const temporizadorRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fade dos textos a cada slide
  const animacaoTexto = useRef(new Animated.Value(1)).current;

  const pararRotacao = useCallback(() => {
    if (temporizadorRef.current) {
      clearTimeout(temporizadorRef.current);
      temporizadorRef.current = null;
    }
  }, []);

  const mudarParaSlide = useCallback((indice: number) => {
    const total = SLIDES_APRESENTACAO.length;
    const seguro = ((indice % total) + total) % total;

    setIndiceAtivo(seguro);

    if (scrollRef.current) {
      scrollRef.current.scrollTo({ x: seguro * larguraSlide, animated: true });
    }
  }, [larguraSlide]);

  // Reinicia o fade dos textos sempre que o slide muda
  useEffect(() => {
    animacaoTexto.setValue(0);
    Animated.timing(animacaoTexto, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [indiceAtivo, animacaoTexto]);

  // Rotação automática
  useEffect(() => {
    pararRotacao();
    temporizadorRef.current = setTimeout(() => {
      mudarParaSlide(indiceAtivo + 1);
    }, TEMPO_SLIDE_MS);

    return pararRotacao;
  }, [indiceAtivo, pararRotacao, mudarParaSlide]);

  const aoMudarScroll = (evento: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (larguraSlide <= 0) return;
    const indice = Math.round(evento.nativeEvent.contentOffset.x / larguraSlide);
    if (indice !== indiceAtivo && indice >= 0 && indice < SLIDES_APRESENTACAO.length) {
      setIndiceAtivo(indice);
    }
  };

  const aoPressionarSeguinte = () => {
    const proximo = indiceAtivo + 1;

    if (proximo < SLIDES_APRESENTACAO.length) {
      pararRotacao();
      mudarParaSlide(proximo);
    } else {
      pararRotacao();
      concluirApresentacao();
    }
  };

  const aoTocar = () => {
    // Reinicia o tempo de rotação automática quando o utilizador larga o dedo
    pararRotacao();
    temporizadorRef.current = setTimeout(() => {
      mudarParaSlide(indiceAtivo + 1);
    }, TEMPO_SLIDE_MS);
  };

  const slide = SLIDES_APRESENTACAO[indiceAtivo];
  const ehUltimoSlide = indiceAtivo === SLIDES_APRESENTACAO.length - 1;

  return (
    <View style={estilos.ecra}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Carrossel — cada imagem ocupa o ecrã inteiro */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={aoMudarScroll}
        scrollEventThrottle={16}
        onTouchStart={pararRotacao}
        onTouchEnd={aoTocar}
        style={StyleSheet.absoluteFill}>
        {SLIDES_APRESENTACAO.map((item) => (
          <View key={item.id} style={{ width: larguraSlide, height: '100%' }}>
            <Image
              source={item.imagem}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
            {USAR_VEIO_ESCURO_NO_TEXTO && <VeioEscuro />}
          </View>
        ))}
      </ScrollView>

      {/* Topo: marca */}
      <View style={[estilos.topo, { paddingTop: insets.top + 18 }]} pointerEvents="none">
        <Image
          source={require('../../assets/kandonga_logo.png')}
          style={estilos.logoTopo}
          resizeMode="contain"
        />
        <Text style={estilos.nomeApp}>+Kandonga</Text>
      </View>

      {/* Textos sobre a imagem */}
      <Animated.View
        style={[
          estilos.blocoTextos,
          {
            paddingBottom: insets.bottom + 132,
            opacity: animacaoTexto,
            transform: [
              {
                translateY: animacaoTexto.interpolate({
                  inputRange: [0, 1],
                  outputRange: [18, 0],
                }),
              },
            ],
          },
        ]}>
        <Text style={estilos.tituloSlide}>{slide.titulo}</Text>
        <Text style={estilos.descricaoSlide}>{slide.descricao}</Text>
      </Animated.View>

      {/* Rodapé: indicadores à esquerda, botão compacto à direita */}
      <View style={[estilos.rodape, { paddingBottom: insets.bottom + 22 }]}>
        {/* Indicadores */}
        <View style={estilos.indicadores}>
          {SLIDES_APRESENTACAO.map((item, indice) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              onPress={() => {
                pararRotacao();
                mudarParaSlide(indice);
              }}
              style={[
                estilos.barraIndicador,
                indice === indiceAtivo
                  ? estilos.indicadorAtivo
                  : estilos.indicadorInativo,
              ]}
            />
          ))}
        </View>

        {/* Botão (canto inferior direito) */}
        <View style={estilos.linhaBotao}>
          {!ehUltimoSlide ? (
            <TouchableOpacity
              onPress={() => {
                pararRotacao();
                concluirApresentacao();
              }}
              activeOpacity={0.7}
              style={estilos.saltar}>
              <Text style={estilos.textoSaltar}>{t('apresentacao.saltar')}</Text>
            </TouchableOpacity>
          ) : (
            <View />
          )}

          <TouchableOpacity
            style={estilos.botaoSeguinte}
            onPress={aoPressionarSeguinte}
            activeOpacity={0.85}>
            <Text style={estilos.textoBotao}>
              {ehUltimoSlide ? t('apresentacao.comecar') : t('apresentacao.seguinte')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const estilos = StyleSheet.create({
  ecra: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: Cores.preto,
  },

  // Veio escuro opcional (ver USAR_VEIO_ESCURO_NO_TEXTO)
  veioLeve: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '48%',
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  veioForte: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '28%',
    backgroundColor: 'rgba(0,0,0,0.30)',
  },

  topo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  logoTopo: {
    width: 46,
    height: 46,
    marginBottom: 6,
  },
  nomeApp: {
    fontSize: 15,
    fontWeight: '800',
    color: Cores.branco,
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },

  blocoTextos: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
  },
  tituloSlide: {
    fontFamily: FONTE_TEXTO,
    fontSize: 27,
    fontWeight: 'normal',
    color: Cores.branco,
    letterSpacing: -0.2,
    // Sombra preta forte: garante leitura do branco sobre qualquer imagem
    textShadowColor: 'rgba(0,0,0,0.95)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  descricaoSlide: {
    fontFamily: FONTE_TEXTO,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: 'normal',
    color: 'rgba(255,255,255,0.97)',
    marginTop: 12,
    textShadowColor: 'rgba(0,0,0,0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 9,
  },

  rodape: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
  },
  indicadores: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 16,
  },
  barraIndicador: {
    height: 4,
    borderRadius: 100,
  },
  indicadorAtivo: {
    width: 24,
    backgroundColor: Cores.branco,
  },
  indicadorInativo: {
    width: 7,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },

  linhaBotao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  botaoSeguinte: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 100,
    backgroundColor: Cores.primaria,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  textoBotao: {
    color: Cores.branco,
    fontSize: 15,
    fontWeight: '800',
  },
  saltar: {
    paddingVertical: 12,
    paddingRight: 8,
  },
  textoSaltar: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
  },
});