/**
 * Ecrã de Login (Email + Palavra-passe)
 *
 * Aparece sempre que o utilizador entra na app sem sessão activa
 * (ex.: primeira instalação, ou depois de desinstalar e reinstalar).
 *
 * O login só é feito UMA vez. A partir daí a app pede apenas o PIN de 6 dígitos.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Image,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexto/ContextoAplicacao';
import { useIdioma } from '../contexto/ContextoIdioma';
import { Cores } from '../constantes/Cores';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react-native';
import { CampoTexto } from '../componentes/CampoTexto';
import { useToque } from '../utilitarios/Animacoes';

const mostrarAlerta = (titulo: string, mensagem: string) => {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
};

export const EcraLogin: React.FC = () => {
  const { iniciarSessao, abrirEcraCadastro, abrirApresentacao } = useAuth();
  const { t } = useIdioma();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [palavraPasse, setPalavraPasse] = useState('');
  const [verPalavraPasse, setVerPalavraPasse] = useState(false);
  const [aCarregar, setACarregar] = useState(false);

  const botao = useToque(0.97);

  const submeterLogin = async () => {
    const emailLimpo = email.trim().toLowerCase();

    if (!emailLimpo || !emailLimpo.includes('@')) {
      mostrarAlerta('Erro', 'Introduza um e-mail válido.');
      return;
    }

    if (!palavraPasse) {
      mostrarAlerta('Erro', 'Introduza a sua palavra-passe.');
      return;
    }

    setACarregar(true);
    try {
      const sucesso = await iniciarSessao(emailLimpo, palavraPasse);

      if (!sucesso) {
        mostrarAlerta('Erro', 'Não foi possível entrar. Verifique a sua ligação.');
      }
      // Se tiver sucesso, o Contexto trata de avançar para o ecrã do PIN.
    } catch (e: any) {
      const mensagem =
        e?.response?.data?.error ||
        e?.message ||
        'Ocorreu um erro ao iniciar sessão. Tente novamente.';
      mostrarAlerta('Erro de Login', mensagem);
    } finally {
      setACarregar(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={estilos.contentor}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={Cores.fundoEcra} />

      <ScrollView
        contentContainerStyle={[
          estilos.scrollContent,
          { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled">
        {/* Marca */}
        <View style={estilos.cabecalho}>
          <Image
            source={require('../../assets/kandonga_logo.png')}
            style={estilos.imagemLogo}
            resizeMode="contain"
          />
          <Text style={estilos.titulo}>{t('login.titulo')}</Text>
          <Text style={estilos.subtitulo}>{t('login.subtitulo')}</Text>
        </View>

        {/* Formulário */}
        <View style={estilos.formulario}>
          <CampoTexto
            icone={<Mail size={20} color={Cores.textoSecundario} style={estilos.icone} />}
            valor={email}
            aoMudar={setEmail}
            placeholder={t('login.email')}
            tipo="email"
            retorno="next"
          />

          <CampoTexto
            icone={<Lock size={20} color={Cores.textoSecundario} style={estilos.icone} />}
            valor={palavraPasse}
            aoMudar={setPalavraPasse}
            placeholder={t('login.palavraPasse')}
            tipo="senha"
            senhaVisivel={verPalavraPasse}
            retorno="go"
            aoEnviar={submeterLogin}
            acessorio={
              <TouchableOpacity
                onPress={() => setVerPalavraPasse(v => !v)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                {verPalavraPasse ? (
                  <EyeOff size={20} color={Cores.textoMudo} />
                ) : (
                  <Eye size={20} color={Cores.textoMudo} />
                )}
              </TouchableOpacity>
            }
          />

          <TouchableOpacity
            onPress={() =>
              mostrarAlerta(
                'Recuperação de Acesso',
                'Para redefinir a sua palavra-passe ou PIN, contacte o suporte Weza Labs via WhatsApp (+244 946 951 866) ou WezaLabs@gmail.com.'
              )
            }
            activeOpacity={0.7}
            style={{ alignSelf: 'flex-end', marginBottom: 14, marginTop: -2 }}>
            <Text style={estilos.linkEsqueci}>{t('login.esqueciSenha')}</Text>
          </TouchableOpacity>

          <Animated.View
            style={[estilos.linhaBotao, botao.animatedStyle]}
            onTouchStart={botao.onPressIn}
            onTouchEnd={botao.onPressOut}>
            <TouchableOpacity
              style={[estilos.botaoEntrar, aCarregar && estilos.botaoDesativado]}
              onPress={submeterLogin}
              disabled={aCarregar}
              activeOpacity={0.9}>
              {aCarregar ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <LogIn size={20} color="#fff" style={estilos.iconeBotao} />
                  <Text style={estilos.textoBotao}>{t('login.entrar')}</Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Ir para o registo */}
          <View style={estilos.linhaRegisto}>
            <Text style={estilos.textoSemConta}>{t('login.semConta')}</Text>
            <TouchableOpacity onPress={abrirEcraCadastro} activeOpacity={0.7}>
              <Text style={estilos.linkRegisto}>{t('login.registarLoja')}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={abrirApresentacao}
            activeOpacity={0.7}
            style={{ marginTop: 14, alignSelf: 'center' }}>
            <Text style={estilos.linkApresentacao}>{t('login.reverApresentacao')}</Text>
          </TouchableOpacity>

          <Text style={estilos.nota}>
            {t('login.notaPin')}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: Cores.fundoEcra,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  cabecalho: {
    marginBottom: 36,
    alignItems: 'center',
  },
  imagemLogo: {
    width: 88,
    height: 88,
    marginBottom: 20,
  },
  titulo: {
    fontSize: 26,
    fontWeight: '800',
    color: Cores.primaria,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitulo: {
    fontSize: 15,
    color: Cores.textoSecundario,
    textAlign: 'center',
  },
  formulario: {
    width: '100%',
  },
  icone: {
    marginRight: 12,
  },
  linhaBotao: {
    borderRadius: 100,
  },
  botaoEntrar: {
    backgroundColor: Cores.primaria,
    borderRadius: 100,
    height: 56,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  botaoDesativado: {
    opacity: 0.7,
  },
  iconeBotao: {
    marginRight: 10,
  },
  textoBotao: {
    color: Cores.branco,
    fontSize: 17,
    fontWeight: '800',
  },
  linhaRegisto: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 26,
    gap: 6,
  },
  textoSemConta: {
    fontSize: 14,
    color: Cores.textoSecundario,
  },
  linkRegisto: {
    fontSize: 14,
    fontWeight: '800',
    color: Cores.primaria,
  },
  linkEsqueci: {
    fontSize: 13,
    fontWeight: '600',
    color: Cores.primaria,
  },
  linkApresentacao: {
    fontSize: 13,
    fontWeight: '600',
    color: Cores.textoSecundario,
    textDecorationLine: 'underline',
  },
  nota: {
    marginTop: 22,
    fontSize: 12,
    color: Cores.textoMudo,
    textAlign: 'center',
  },
});