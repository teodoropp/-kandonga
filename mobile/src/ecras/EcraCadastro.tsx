/**
 * Ecrã de Cadastro (por etapas)
 *
 *   Etapa 1/3  →  Dados da loja   (nome, proprietário, telefone)
 *   Etapa 2/3  →  Acesso          (email + palavra-passe)
 *   Etapa 3/3  →  PIN de 6 dígitos (+ confirmação)
 *
 * A palavra-passe serve para entrar depois de desinstalar a app.
 * O PIN é o bloqueio normal de cada abertura.
 *
 * @format
 */

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../contexto/ContextoAplicacao";
import { Cores } from "../constantes/Cores";
import { CampoTexto } from "../componentes/CampoTexto";
import { useToque } from "../utilitarios/Animacoes";
import {
  Store,
  User,
  Phone,
  Lock,
  Mail,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
} from "lucide-react-native";

const TOTAL_ETAPAS = 3;

/** Botão de mostrar/ocultar a palavra-passe, com feedback suave ao tocar. */
const BotaoOlho: React.FC<{ visivel: boolean; aoAlternar: () => void }> = ({
  visivel,
  aoAlternar,
}) => {
  const toque = useToque(0.85);

  return (
    <Animated.View
      style={toque.animatedStyle}
      onTouchStart={toque.onPressIn}
      onTouchEnd={toque.onPressOut}>
      <TouchableOpacity
        onPress={aoAlternar}
        activeOpacity={0.7}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
        {visivel ? (
          <EyeOff size={20} color={Cores.textoMudo} />
        ) : (
          <Eye size={20} color={Cores.textoMudo} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export const EcraCadastro: React.FC = () => {
  const { registarNovaLojaAPI, abrirEcraLogin } = useAuth();
  const insets = useSafeAreaInsets();

  const [etapa, setEtapa] = useState(1);

  const [nomeLoja, setNomeLoja] = useState("");
  const [nomeProprietario, setNomeProprietario] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [palavraPasse, setPalavraPasse] = useState("");
  const [pin, setPin] = useState("");
  const [confirmarPin, setConfirmarPin] = useState("");

  const [verPalavraPasse, setVerPalavraPasse] = useState(false);
  const [aCarregar, setACarregar] = useState(false);

  // Feedback suave ao tocar
  const toqueVoltar = useToque(0.92);
  const toqueAvancar = useToque(0.92);

  /** Valida apenas a etapa actual antes de avançar. */
  const validarEtapa = (numero: number): string | null => {
    if (numero === 1) {
      if (!nomeLoja.trim() || !nomeProprietario.trim() || !telefone.trim()) {
        return "Preencha o nome da loja, o seu nome e o telefone.";
      }
    }

    if (numero === 2) {
      const emailLimpo = email.trim().toLowerCase();
      if (!emailLimpo || !emailLimpo.includes("@")) {
        return "Introduza um e-mail válido — é com ele que vai entrar depois.";
      }
      if (palavraPasse.length < 6) {
        return "A palavra-passe deve ter pelo menos 6 caracteres.";
      }
    }

    if (numero === 3) {
      if (pin.length !== 6 || !/^\d+$/.test(pin)) {
        return "O PIN deve ter exactamente 6 dígitos.";
      }
      if (pin !== confirmarPin) {
        return "Os dois PINs não coincidem.";
      }
    }

    return null;
  };

  const avancar = () => {
    const erro = validarEtapa(etapa);
    if (erro) {
      Alert.alert("Falta informação", erro);
      return;
    }
    setEtapa((e) => Math.min(e + 1, TOTAL_ETAPAS));
  };

  const voltar = () => {
    if (etapa === 1) {
      abrirEcraLogin();
      return;
    }
    setEtapa((e) => Math.max(e - 1, 1));
  };

  const submeter = async () => {
    const erro = validarEtapa(3);
    if (erro) {
      Alert.alert("Falta informação", erro);
      return;
    }

    setACarregar(true);
    try {
      const sucesso = await registarNovaLojaAPI({
        nomeLoja: nomeLoja.trim(),
        nomeProprietario: nomeProprietario.trim(),
        telefone: telefone.trim(),
        email: email.trim().toLowerCase(),
        palavraPasse,
        pin,
      });

      if (!sucesso) {
        Alert.alert(
          "Erro",
          "Não foi possível registar a loja. Verifique a sua ligação.",
        );
      }
    } catch (e: any) {
      const mensagem =
        e?.response?.data?.error || e?.message || "Ocorreu um erro no registo.";
      Alert.alert("Erro", mensagem);
    } finally {
      setACarregar(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={estilos.contentor}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={Cores.fundoEcra} />

      {/* Topo: voltar + logo + contador de etapa */}
      <View style={[estilos.topo, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          onPress={voltar}
          activeOpacity={0.7}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={estilos.botaoVoltar}>
          <ArrowLeft size={22} color={Cores.textoPrincipal} />
        </TouchableOpacity>

        <View style={estilos.caixaLogo}>
          <Image
            source={require("../../assets/kandonga_logo.png")}
            style={estilos.imagemLogo}
            resizeMode="cover"
          />
        </View>

        <Text style={estilos.contador}>
          {etapa} <Text style={estilos.contadorFraco}>/ {TOTAL_ETAPAS}</Text>
        </Text>
      </View>

      {/* Barra de progresso */}
      <View style={estilos.progresso}>
        {[1, 2, 3].map((numero) => (
          <View
            key={numero}
            style={[
              estilos.segmento,
              numero <= etapa
                ? estilos.segmentoActivo
                : estilos.segmentoInactivo,
            ]}
          />
        ))}
      </View>

      <ScrollView
        contentContainerStyle={[
          estilos.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled">
        {/* Título da etapa */}
        <View style={estilos.cabecalho}>
          <Text style={estilos.titulo}>{TITULOS[etapa].titulo}</Text>
          <Text style={estilos.subtitulo}>{TITULOS[etapa].subtitulo}</Text>
        </View>

        {/* Etapa 1 — Dados da loja */}
        {etapa === 1 && (
          <View style={estilos.formulario}>
            <CampoTexto
              icone={
                <Store
                  size={20}
                  color={Cores.textoSecundario}
                  style={estilos.icone}
                />
              }
              valor={nomeLoja}
              aoMudar={setNomeLoja}
              placeholder="Nome da Loja"
              retorno="next"
            />

            <CampoTexto
              icone={
                <User
                  size={20}
                  color={Cores.textoSecundario}
                  style={estilos.icone}
                />
              }
              valor={nomeProprietario}
              aoMudar={setNomeProprietario}
              placeholder="Seu Nome (Proprietário)"
              retorno="next"
            />

            <CampoTexto
              icone={
                <Phone
                  size={20}
                  color={Cores.textoSecundario}
                  style={estilos.icone}
                />
              }
              valor={telefone}
              aoMudar={setTelefone}
              placeholder="Número de Telefone"
              tipo="telefone"
              retorno="done"
              aoEnviar={avancar}
            />
          </View>
        )}

        {/* Etapa 2 — Email + palavra-passe */}
        {etapa === 2 && (
          <View style={estilos.formulario}>
            <CampoTexto
              icone={
                <Mail
                  size={20}
                  color={Cores.textoSecundario}
                  style={estilos.icone}
                />
              }
              valor={email}
              aoMudar={setEmail}
              placeholder="Email"
              tipo="email"
              retorno="next"
            />

            <CampoTexto
              icone={
                <Lock
                  size={20}
                  color={Cores.textoSecundario}
                  style={estilos.icone}
                />
              }
              valor={palavraPasse}
              aoMudar={setPalavraPasse}
              placeholder="Palavra-passe (mín. 6)"
              tipo="senha"
              senhaVisivel={verPalavraPasse}
              retorno="done"
              aoEnviar={avancar}
              acessorio={
                <BotaoOlho
                  visivel={verPalavraPasse}
                  aoAlternar={() => setVerPalavraPasse((v) => !v)}
                />
              }
            />

            <View style={estilos.caixaAviso}>
              <Text style={estilos.textoAviso}>
                Este email e a palavra-passe servem para entrar caso desinstale
                a aplicação. Depois usa apenas o PIN.
              </Text>
            </View>
          </View>
        )}

        {/* Etapa 3 — PIN de 6 dígitos */}
        {etapa === 3 && (
          <View style={estilos.formulario}>
            <CampoTexto
              icone={
                <Lock
                  size={20}
                  color={Cores.textoSecundario}
                  style={estilos.icone}
                />
              }
              valor={pin}
              aoMudar={setPin}
              placeholder="Crie um PIN (6 dígitos)"
              tipo="numerico"
              maxLength={6}
              retorno="next"
            />

            {/* Pré-visualização dos 6 dígitos */}
            <View style={estilos.pontosPin}>
              {[0, 1, 2, 3, 4, 5].map((indice) => (
                <View
                  key={indice}
                  style={[
                    estilos.ponto,
                    indice < pin.length
                      ? estilos.pontoPreenchido
                      : estilos.pontoVazio,
                  ]}
                />
              ))}
            </View>

            <CampoTexto
              icone={
                <Lock
                  size={20}
                  color={Cores.textoSecundario}
                  style={estilos.icone}
                />
              }
              valor={confirmarPin}
              aoMudar={setConfirmarPin}
              placeholder="Confirme o PIN"
              tipo="numerico"
              maxLength={6}
              retorno="done"
              aoEnviar={submeter}
            />

            <View style={estilos.caixaAviso}>
              <Text style={estilos.textoAviso}>
                Este PIN é o bloqueio da aplicação. Vai ser pedido sempre que
                sair da app.
              </Text>
            </View>
          </View>
        )}

        {/* Links de navegação (sem caixa nem fundo) */}
        <View style={estilos.linhaLinks}>
          <Animated.View
            style={[estilos.alvoLink, toqueVoltar.animatedStyle]}
            onTouchStart={toqueVoltar.onPressIn}
            onTouchEnd={toqueVoltar.onPressOut}>
            <TouchableOpacity
              style={estilos.linkVoltar}
              onPress={voltar}
              disabled={aCarregar}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              activeOpacity={0.6}>
              <Text style={estilos.textoLinkVoltar}>Voltar</Text>
            </TouchableOpacity>
          </Animated.View>

          {etapa < TOTAL_ETAPAS ? (
            <Animated.View
              style={[estilos.alvoLink, toqueAvancar.animatedStyle]}
              onTouchStart={toqueAvancar.onPressIn}
              onTouchEnd={toqueAvancar.onPressOut}>
              <TouchableOpacity
                style={estilos.linkAvancar}
                onPress={avancar}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                activeOpacity={0.6}>
                <Text style={estilos.textoLinkAvancar}>Seguinte</Text>
              </TouchableOpacity>
            </Animated.View>
          ) : (
            <Animated.View
              style={[
                estilos.alvoLink,
                toqueAvancar.animatedStyle,
                aCarregar && estilos.linkDesativado,
              ]}
              onTouchStart={toqueAvancar.onPressIn}
              onTouchEnd={toqueAvancar.onPressOut}>
              <TouchableOpacity
                style={estilos.linkAvancar}
                onPress={submeter}
                disabled={aCarregar}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                activeOpacity={0.6}>
                {aCarregar ? (
                  <ActivityIndicator size="small" color={Cores.primaria} />
                ) : (
                  <>
                    <Text style={estilos.textoLinkAvancar}>Criar conta</Text>
                    <Check size={16} color={Cores.primaria} />
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>

        {/* Já tem conta */}
        {etapa === 1 && (
          <View style={estilos.linhaLogin}>
            <Text style={estilos.textoSemConta}>Já tem conta?</Text>
            <TouchableOpacity onPress={abrirEcraLogin} activeOpacity={0.7}>
              <Text style={estilos.linkLogin}>Entrar</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const TITULOS: Record<number, { titulo: string; subtitulo: string }> = {
  1: {
    titulo: "Dados da loja",
    subtitulo: "Começamos pelo essencial sobre o seu negócio.",
  },
  2: {
    titulo: "O seu acesso",
    subtitulo: "Só precisa disto uma vez — para entrar caso desinstale a app.",
  },
  3: {
    titulo: "Crie o seu PIN",
    subtitulo: "É o bloqueio que pede sempre que abrir ou sair da aplicação.",
  },
};

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    backgroundColor: Cores.fundoEcra,
  },
  topo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  botaoVoltar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
  },
  caixaLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: Cores.branco,
  },
  imagemLogo: {
    width: "100%",
    height: "100%",
  },
  contador: {
    fontSize: 16,
    fontWeight: "800",
    color: Cores.primaria,
    minWidth: 46,
    textAlign: "right",
  },
  contadorFraco: {
    color: Cores.textoMudo,
    fontWeight: "600",
  },

  progresso: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 24,
    marginTop: 16,
  },
  segmento: {
    flex: 1,
    height: 4,
    borderRadius: 100,
  },
  segmentoActivo: {
    backgroundColor: Cores.primaria,
  },
  segmentoInactivo: {
    backgroundColor: Cores.bordaSuave,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  cabecalho: {
    marginBottom: 26,
  },
  titulo: {
    fontSize: 26,
    fontWeight: "800",
    color: Cores.primaria,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitulo: {
    fontSize: 14,
    color: Cores.textoSecundario,
    lineHeight: 20,
  },

  formulario: {
    width: "100%",
  },
  campo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    borderRadius: 100,
    marginBottom: 12,
    paddingHorizontal: 16,
    height: 54,
  },
  icone: {
    marginRight: 12,
  },

  pontosPin: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginBottom: 16,
  },
  ponto: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
  },
  pontoPreenchido: {
    backgroundColor: Cores.primaria,
    borderColor: Cores.primaria,
  },
  pontoVazio: {
    backgroundColor: Cores.branco,
    borderColor: Cores.bordaSuave,
  },

  caixaAviso: {
    backgroundColor: Cores.primariaSubtil,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Cores.primariaClara,
  },
  textoAviso: {
    fontSize: 13,
    lineHeight: 19,
    color: Cores.primaria,
  },

  // Navegação entre etapas: LINKS, não botões (sem fundo, sem borda, sem caixa)
  linhaLinks: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 30,
  },
  // Wrapper apenas para a animação de escala (não define layout interno)
  alvoLink: {
    paddingVertical: 4,
  },
  linkVoltar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  textoLinkVoltar: {
    fontSize: 15,
    fontWeight: "700",
    color: Cores.textoSecundario,
    textDecorationLine: "underline",
  },
  linkAvancar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  textoLinkAvancar: {
    fontSize: 15,
    fontWeight: "800",
    color: Cores.primaria,
    textDecorationLine: "underline",
  },
  linkDesativado: {
    opacity: 0.5,
  },

  linhaLogin: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
    gap: 6,
  },
  textoSemConta: {
    fontSize: 14,
    color: Cores.textoSecundario,
  },
  linkLogin: {
    fontSize: 14,
    fontWeight: "800",
    color: Cores.primaria,
  },
});
