/**
 * Ecrã de Abertura (Splash)
 *
 * Primeira coisa que aparece quando a app arranca: fundo branco com a logo da
 * +Kandonga e o nome por baixo. Passa automaticamente para o ecrã de
 * apresentação (primeira vez) ou para o Login/PIN.
 */

import React, { useEffect, useRef } from 'react';
import { View, Image, Animated, Easing, StyleSheet, StatusBar } from 'react-native';
import { useAuth } from '../contexto/ContextoAplicacao';
import { Cores } from '../constantes/Cores';

const DURACAO_SPLASH_MS = 2200;

export const EcraAbertura: React.FC = () => {
  const { avancarAposAbertura } = useAuth();

  const opacidade = useRef(new Animated.Value(0)).current;
  const escala = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    // Entrada suave da logo
    Animated.parallel([
      Animated.timing(opacidade, {
        toValue: 1,
        duration: 550,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(escala, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
    ]).start();

    // Avança sozinho para o próximo ecrã
    const temporizador = setTimeout(() => {
      avancarAposAbertura();
    }, DURACAO_SPLASH_MS);

    return () => clearTimeout(temporizador);
  }, [avancarAposAbertura, opacidade, escala]);

  return (
    <View style={estilos.ecra}>
      <StatusBar barStyle="light-content" backgroundColor={Cores.primaria} />

      <Animated.View style={[estilos.conteudo, { opacity: opacidade }]}>
        <Animated.View style={{ transform: [{ scale: escala }] }}>
          <Image
            source={require('../../assets/kandonga_logo.png')}
            style={estilos.imagemLogo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.Text style={estilos.nomeApp}>+Kandonga</Animated.Text>
      </Animated.View>
    </View>
  );
};

const estilos = StyleSheet.create({
  ecra: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: Cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conteudo: {
    alignItems: 'center',
  },
  imagemLogo: {
    width: 116,
    height: 116,
  },
  nomeApp: {
    marginTop: 18,
    fontSize: 26,
    fontWeight: '900',
    color: Cores.branco,
    letterSpacing: -0.4,
  },
});