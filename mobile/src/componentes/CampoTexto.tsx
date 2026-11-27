/**
 * Campo de texto animado (Login e Cadastro).
 *
 * Ao receber foco, a caixa:
 *   1. muda a borda de cinza para o verde da marca
 *   2. "afunda" ligeiramente (0.98)
 *
 * Ao perder o foco, volta suavemente ao estado normal.
 *
 * O componente tem de ser separado para poder usar o hook `useCampoAnimado`
 * — hooks não podem ser chamados dentro de um `.map()`.
 */

import React from 'react';
import { View, TextInput, StyleSheet, Animated } from 'react-native';
import { Cores } from '../constantes/Cores';
import { useCampoAnimado } from '../utilitarios/Animacoes';
import { SEM_CONTORNO_FOCO } from '../utilitarios/Estilos';

export type TipoCampo =
  | 'texto'
  | 'email'
  | 'telefone'
  | 'numerico'
  | 'senha';

interface CampoTextoProps {
  /** Ícone à esquerda (um componente de `lucide-react-native`). */
  icone?: React.ReactNode;
  valor: string;
  aoMudar: (texto: string) => void;
  placeholder?: string;
  tipo?: TipoCampo;
  maxLength?: number;
  /** Elemento opcional à direita (ex.: botão de mostrar/ocultar senha). */
  acessorio?: React.ReactNode;
  /**
   * Quando o campo é do tipo 'senha', define se a senha está visível.
   * Sem isto, o botão de "ver senha" só mudava o ícone e o texto continuava oculto.
   */
  senhaVisivel?: boolean;
  /** Executado ao carregar em "Enviar" no teclado. */
  aoEnviar?: () => void;
  /** Tipo da linha de retorno do teclado. */
  retorno?: 'next' | 'done' | 'go' | 'search';
  multilinha?: boolean;
}

export const CampoTexto: React.FC<CampoTextoProps> = ({
  icone,
  valor,
  aoMudar,
  placeholder,
  tipo = 'texto',
  maxLength,
  acessorio,
  senhaVisivel = false,
  aoEnviar,
  retorno,
  multilinha = false,
}) => {
  const { animatedStyle, onFocus, onBlur, emFoco } = useCampoAnimado();

  return (
    <Animated.View style={[estilos.caixa, animatedStyle]}>
      {icone}

      <TextInput
        style={estilos.input}
        placeholder={placeholder}
        placeholderTextColor={Cores.textoMudo}
        value={valor}
        onChangeText={aoMudar}
        onFocus={onFocus}
        onBlur={onBlur}
        maxLength={maxLength}
        multiline={multilinha}
        secureTextEntry={tipo === 'senha' && !senhaVisivel}
        keyboardType={
          tipo === 'email'
            ? 'email-address'
            : tipo === 'telefone'
            ? 'phone-pad'
            : tipo === 'numerico'
            ? 'number-pad'
            : 'default'
        }
        autoCapitalize={tipo === 'email' || tipo === 'senha' ? 'none' : 'sentences'}
        autoCorrect={tipo === 'email' ? false : undefined}
        returnKeyType={retorno}
        onSubmitEditing={aoEnviar}
        underlineColorAndroid="transparent"
      />

      {acessorio}
    </Animated.View>
  );
};

const estilos = StyleSheet.create({
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    borderRadius: 100,
    marginBottom: 12,
    paddingHorizontal: 16,
    height: 54,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: Cores.textoPrincipal,
    ...SEM_CONTORNO_FOCO,
  },
});