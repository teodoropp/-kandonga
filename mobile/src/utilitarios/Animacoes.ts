/**
 * Animações partilhadas da aplicação +Kandonga
 *
 * Todas as animações correm no thread nativo (useNativeDriver) e mexem apenas
 * em `opacity` e `transform`, que é o que garante 60 fps sem bloquear o JS.
 */

import { useCallback, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { Cores } from '../constantes/Cores';

/** Durações padrão (ms). */
export const DURACAO = {
  instantaneo: 120,
  rapida: 180,
  normal: 260,
  lenta: 400,
};

/** Curvas de aceleração prontas a usar. */
export const Curvas = {
  /** Entada suave — o mais usado. */
  entrada: Easing.out(Easing.cubic),
  /** Saída (acelera). */
  saida: Easing.in(Easing.cubic),
  /** Padrão Material. */
  material: Easing.bezier(0.4, 0, 0.2, 1),
  /** Um pequeno "pop" — bom para ícones. */
  pop: Easing.out(Easing.back(1.6)),
};

/** Distância (px) do slide lateral usado na troca de abas. */
export const DISTANCIA_SLIDE = 18;

/**
 * Animação de entrada de um ecrã: fade + slide lateral.
 *
 * @param opacidade  Animated.Value da opacidade
 * @param traducao   Animated.Value do translateX
 * @param direcao    1 = entra pela direita, -1 = entra pela esquerda
 */
export const animarEntradaEcran = (
  opacidade: Animated.Value,
  traducao: Animated.Value,
  direcao: 1 | -1 = 1
) => {
  opacidade.setValue(0);
  traducao.setValue(DISTANCIA_SLIDE * direcao);

  Animated.parallel([
    Animated.timing(opacidade, {
      toValue: 1,
      duration: DURACAO.normal,
      easing: Curvas.entrada,
      useNativeDriver: true,
    }),
    Animated.timing(traducao, {
      toValue: 0,
      duration: DURACAO.normal,
      easing: Curvas.entrada,
      useNativeDriver: true,
    }),
  ]).start();
};

/** Fade + escala de entrada (modais, cartões, dialogos). */
export const animarEntradaEscala = (
  opacidade: Animated.Value,
  escala: Animated.Value,
  escalaDe = 0.94
) => {
  opacidade.setValue(0);
  escala.setValue(escalaDe);

  Animated.parallel([
    Animated.timing(opacidade, {
      toValue: 1,
      duration: DURACAO.rapida,
      easing: Curvas.material,
      useNativeDriver: true,
    }),
    Animated.spring(escala, {
      toValue: 1,
      friction: 8,
      tension: 80,
      useNativeDriver: true,
    }),
  ]).start();
};

/**
 * Animação de um campo de texto quando recebe/perde o foco.
 *
 * Faz duas coisas ao mesmo tempo, de forma suave:
 *   1. a borda passa de cinza para o verde da marca
 *   2. a caixa "afunda" ligeiramente (0.98) e volta ao tamanho normal
 *
 * Nota: a cor da borda é uma propriedade de cor, por isso esta animação
 * corre no thread de JS (`useNativeDriver: false`). É imperceptível numa
 * transição de 180ms numa caixa pequena.
 */
export const useCampoAnimado = () => {
  const [emFoco, setEmFoco] = useState(false);
  const progresso = useRef(new Animated.Value(0)).current;

  const animar = useCallback(
    (para: number) => {
      Animated.timing(progresso, {
        toValue: para,
        duration: DURACAO.rapida,
        easing: Curvas.material,
        useNativeDriver: false,
      }).start();
    },
    [progresso]
  );

  const aoFocar = useCallback(() => {
    setEmFoco(true);
    animar(1);
  }, [animar]);

  const aoPerderFoco = useCallback(() => {
    setEmFoco(false);
    animar(0);
  }, [animar]);

  const animatedStyle = {
    borderColor: progresso.interpolate({
      inputRange: [0, 1],
      outputRange: [Cores.bordaSuave, Cores.primaria],
    }),
    borderWidth: progresso.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 1.8],
    }),
    transform: [
      {
        scale: progresso.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0.98],
        }),
      },
    ],
  };

  return { emFoco, animatedStyle, onFocus: aoFocar, onBlur: aoPerderFoco };
};

/**
 * Hook de feedback de toque.
 * Devolve os estilos a aplicar e os handlers de `onPressIn` / `onPressOut`.
 * Dá um "afundar" subtil a qualquer botão — é o que dá sensação de resposta.
 */
export const useToque = (escalaMinima = 0.95) => {
  const escala = useRef(new Animated.Value(1)).current;

  const aoTocar = useCallback(() => {
    Animated.timing(escala, {
      toValue: escalaMinima,
      duration: DURACAO.instantaneo,
      easing: Curvas.material,
      useNativeDriver: true,
    }).start();
  }, [escala, escalaMinima]);

  const aoSoltar = useCallback(() => {
    Animated.spring(escala, {
      toValue: 1,
      friction: 5,
      tension: 120,
      useNativeDriver: true,
    }).start();
  }, [escala]);

  return {
    animatedStyle: { transform: [{ scale: escala }] },
    onPressIn: aoTocar,
    onPressOut: aoSoltar,
  };
};

/**
 * Hook para listas: anima a entrada dos itens com atraso progressivo.
 * Dá a sensação de "os itens aparecem em cascata".
 *
 * @param quantidade número de itens a animar
 * @param passo      atraso entre itens (ms)
 */
export const useAnimacaoItens = (quantidade: number, passo = 40) => {
  const progresso = useRef(new Animated.Value(0)).current;

  Animated.timing(progresso, {
    toValue: quantidade,
    duration: quantidade * passo,
    easing: Curvas.entrada,
    useNativeDriver: true,
  }).start();

  return useCallback(
    (indice: number) => ({
      opacity: progresso.interpolate({
        inputRange: [indice, indice + 1],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
      transform: [
        {
          translateY: progresso.interpolate({
            inputRange: [indice, indice + 1],
            outputRange: [14, 0],
            extrapolate: 'clamp',
          }),
        },
      ],
    }),
    [progresso]
  );
};