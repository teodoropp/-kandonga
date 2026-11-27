import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ActivityIndicator,
  Vibration,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexto/ContextoAplicacao';
import { IconeApp } from '../componentes/IconeApp';

/** Bloqueio temporário após várias tentativas falhadas. */
const MAX_TENTATIVAS = 5;
const BLOQUEIO_SEGUNDOS = 45;

/** Contagem decrescente do bloqueio temporário. */
const useEffectBloqueio = (segundos: number, definir: (n: number) => void) => {
  useEffect(() => {
    if (segundos <= 0) return;
    const temporizador = setTimeout(() => definir(segundos - 1), 1000);
    return () => clearTimeout(temporizador);
  }, [segundos, definir]);
};

export const EcraBloqueioPin: React.FC = () => {
  const { desbloquearApp, terminarSessao } = useAuth();

  const [pinInput, setPinInput] = useState<string>('');
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const [tentativas, setTentativas] = useState<number>(0);
  const [segundosBloqueio, setSegundosBloqueio] = useState<number>(0);
  const [aValidar, setAValidar] = useState<boolean>(false);

  /** Bloqueio progressivo: após N erros, espera antes de deixar tentar de novo. */
  useEffectBloqueio(segundosBloqueio, setSegundosBloqueio);

  const aoClicarNumero = (digito: string) => {
    // Ignora o toque se: já estamos a validar, há bloqueio temporário,
    // ou os 6 dígitos já estão preenchidos.
    if (aValidar || segundosBloqueio > 0 || pinInput.length >= 6) {
      return;
    }

    const novoPin = pinInput + digito;
    setPinInput(novoPin);
    setMensagemErro(null);

    if (novoPin.length === 6) {
      validarPin(novoPin);
    }
  };

  const validarPin = async (novoPin: string) => {
    setAValidar(true);
    const sucesso = await desbloquearApp(novoPin);
    setAValidar(false);

    if (!sucesso) {
      if (Platform.OS !== 'web') {
        Vibration.vibrate(100);
      }

      const novasTentativas = tentativas + 1;
      setTentativas(novasTentativas);

      if (novasTentativas >= MAX_TENTATIVAS) {
        setTentativas(0);
        setSegundosBloqueio(BLOQUEIO_SEGUNDOS);
        setMensagemErro(
          `Demasiadas tentativas. Tente novamente dentro de ${BLOQUEIO_SEGUNDOS} segundos.`
        );
      } else {
        setMensagemErro('PIN incorreto! Tente novamente.');
      }

      setPinInput('');
    }
  };

  const aoApagar = () => {
    if (aValidar) return;
    if (pinInput.length > 0) {
      setPinInput(prev => prev.slice(0, -1));
      setMensagemErro(null);
    }
  };

  const aoLimpar = () => {
    if (aValidar) return;
    setPinInput('');
    setMensagemErro(null);
  };

  const botoesLinhas = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
  ];

  return (
    <SafeAreaView style={estilos.ecraTotal}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

      <View style={estilos.contentorPrincipal}>
        {/* Topo / Marca da Aplicação */}
        <View style={estilos.seccaoMarca}>
          <View style={estilos.caixaLogo}>
            <Image
              source={require('../../assets/kandonga_logo.png')}
              style={estilos.imagemLogo}
              resizeMode="cover"
            />
          </View>

          <Text style={estilos.tituloApp}>+Kandonga</Text>
          <Text style={estilos.subtituloApp}>
            Introduza o PIN de 6 dígitos para desbloquear
          </Text>
        </View>

        {/* Indicadores do PIN (6 Círculos) & Feedback */}
        <View style={estilos.seccaoIndicadores}>
          <View style={estilos.linhaPontos}>
            {[0, 1, 2, 3, 4, 5].map((indice) => {
              const preenchido = indice < pinInput.length;
              return (
                <View
                  key={indice}
                  style={[
                    estilos.pontoPin,
                    preenchido ? estilos.pontoPreenchido : estilos.pontoVazio,
                  ]}
                />
              );
            })}
          </View>

          {/* Mensagem de Erro, estado de validação ou espaçador */}
          <View style={estilos.contentorMensagem}>
            {aValidar ? (
              <View style={estilos.linhaAValidar}>
                <ActivityIndicator size="small" color="#006C49" />
                <Text style={estilos.textoAValidar}>A verificar…</Text>
              </View>
            ) : mensagemErro ? (
              <Text style={estilos.textoErro}>{mensagemErro}</Text>
            ) : (
              <View style={{ height: 18 }} />
            )}
          </View>
        </View>

        {/* Teclado Numérico Circular 3x4 (Estilo HarmonyOS / iOS) */}
        <View style={estilos.seccaoTeclado}>
          {botoesLinhas.map((linha, indexLinha) => (
            <View key={indexLinha} style={estilos.linhaTeclas}>
              {linha.map((num) => (
                <TouchableOpacity
                  key={num}
                  style={estilos.teclaNumero}
                  onPress={() => aoClicarNumero(num)}
                  activeOpacity={0.65}
                >
                  <Text style={estilos.textoTeclaNumero}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}

          {/* Quarta linha: C (Limpar), 0, Backspace (Apagar) */}
          <View style={estilos.linhaTeclas}>
            <TouchableOpacity
              style={estilos.teclaAcao}
              onPress={aoLimpar}
              activeOpacity={0.65}
            >
              <Text style={estilos.textoTeclaAcao}>C</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.teclaNumero}
              onPress={() => aoClicarNumero('0')}
              activeOpacity={0.65}
            >
              <Text style={estilos.textoTeclaNumero}>0</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.teclaAcao}
              onPress={aoApagar}
              activeOpacity={0.65}
            >
              <IconeApp nome="seta-esquerda" tamanho={24} cor="#64748B" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Saída: esquecer o PIN volta ao ecrã de Login */}
        <View style={estilos.seccaoDica}>
          <TouchableOpacity
            onPress={terminarSessao}
            disabled={aValidar}
            activeOpacity={0.7}
            style={estilos.botaoEsqueciPin}>
            <Text style={estilos.textoEsqueciPin}>Entrar com email e palavra-passe</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const estilos = StyleSheet.create({
  ecraTotal: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  contentorPrincipal: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  seccaoMarca: {
    alignItems: 'center',
    marginTop: 8,
  },
  // Logótipo sem caixa nem fundo branco: a imagem assenta direto no ecrã
  caixaLogo: {
    width: 96,
    height: 96,
    marginBottom: 12,
  },
  imagemLogo: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  tituloApp: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtituloApp: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  seccaoIndicadores: {
    alignItems: 'center',
    marginVertical: 4,
  },
  linhaPontos: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  pontoPin: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
  },
  pontoPreenchido: {
    backgroundColor: '#006C49',
    borderColor: '#006C49',
  },
  pontoVazio: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(100, 116, 139, 0.3)',
  },
  contentorMensagem: {
    marginTop: 12,
    alignItems: 'center',
    minHeight: 20,
  },
  textoErro: {
    fontSize: 13,
    fontWeight: '700',
    color: '#991B1B',
    textAlign: 'center',
  },
  seccaoTeclado: {
    alignItems: 'center',
    gap: 12,
  },
  linhaTeclas: {
    flexDirection: 'row',
    gap: 24,
  },
  teclaNumero: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoTeclaNumero: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E293B',
  },
  teclaAcao: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoTeclaAcao: {
    fontSize: 20,
    fontWeight: '700',
    color: '#64748B',
  },
  linhaAValidar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  textoAValidar: {
    fontSize: 13,
    fontWeight: '600',
    color: '#006C49',
  },
  seccaoDica: {
    alignItems: 'center',
    marginBottom: 6,
  },
  botaoEsqueciPin: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  textoEsqueciPin: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    textDecorationLine: 'underline',
  },
});
