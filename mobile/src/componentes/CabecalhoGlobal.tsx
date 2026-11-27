/** @format */

import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  Platform,
  Modal,
} from "react-native";
import { User, Camera } from "lucide-react-native";
import { useDados, useUI, useAuth } from "../contexto/ContextoAplicacao";
import { useIdioma } from "../contexto/ContextoIdioma";
import { obterSaudacaoContextual } from "../utilitarios/Formatadores";
import { escolherFotoPerfil } from "../utilitarios/seletorFoto";
import { IconeApp } from "./IconeApp";

export const CabecalhoGlobal: React.FC = () => {
  const { modoOnline, alternarModoConexao, listaProdutos, listaFiados } = useDados();
  const { abrirModalDefinicoes, abrirModalNotificacoes } = useUI();
  const { nomeUtilizador, fotoPerfil, definirFotoPerfil } = useAuth();
  const { t } = useIdioma();

  const [sugestaoFotoVisivel, setSugestaoFotoVisivel] = useState(false);

  const saudacaoTexto = obterSaudacaoContextual();
  const saudacaoTraduzida =
    saudacaoTexto === "Bom dia"
      ? t("cabecalho.bomDia")
      : saudacaoTexto === "Boa tarde"
        ? t("cabecalho.boaTarde")
        : t("cabecalho.boaNoite");

  const produtosCriticos = (listaProdutos || []).filter(
    (p) => p.quantidadeStock <= p.limiteMinimoStock,
  );
  const hojeStr = new Date().toISOString().split("T")[0];
  const fiadosVencidos = (listaFiados || []).filter(
    (f) => !f.estaLiquidado && f.dataVencimento < hojeStr,
  );
  const contagemAlertas = produtosCriticos.length + fiadosVencidos.length;

  const aoTocarAvatar = () => {
    // Se o cliente ainda não definiu foto, sugere carregar uma foto
    if (!fotoPerfil) {
      setSugestaoFotoVisivel(true);
      return;
    }
    abrirModalDefinicoes();
  };

  const aoCarregarFoto = async () => {
    const uri = await escolherFotoPerfil();
    if (uri) {
      await definirFotoPerfil(uri);
      setSugestaoFotoVisivel(false);
    }
  };

  return (
    <View style={estilos.contentorCabecalho}>
      {/* Linha Superior: Marca e Saudação (esquerda) + Notificação e Avatar (direita) */}
      <View style={estilos.linhaSuperior}>
        <View style={estilos.blocoTitulo}>
          <Text style={estilos.tituloApp}>+Kandonga</Text>
          <Text style={estilos.subtituloSaudacao}>
            {`${t("cabecalho.ola")}, ${nomeUtilizador || "Weza"}! ${saudacaoTraduzida}`}
          </Text>
        </View>

        <View style={estilos.acoesDireita}>
          {/* Notificações com badge discreto */}
          <TouchableOpacity
            style={estilos.botaoNotificacao}
            onPress={abrirModalNotificacoes}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <IconeApp nome="sino-cheio" tamanho={22} cor="#842225" />
            {contagemAlertas > 0 && <View style={estilos.pontoNotificacao} />}
          </TouchableOpacity>

          {/* Perfil: Mostra apenas a foto definida pelo cliente (sem foto padrão) */}
          <TouchableOpacity
            style={[
              estilos.avatarBotao,
              !fotoPerfil && estilos.avatarBotaoSemFoto,
            ]}
            onPress={aoTocarAvatar}
            activeOpacity={0.85}
            accessibilityLabel={
              fotoPerfil ? "Perfil e definições" : "Carregar foto de perfil"
            }>
            {fotoPerfil ? (
              <Image
                source={{ uri: fotoPerfil }}
                style={estilos.avatarImagem}
              />
            ) : (
              <View style={estilos.avatarPlaceholder}>
                <User size={20} color="#64748B" />
                <View style={estilos.badgeCamera}>
                  <Camera size={9} color="#FFFFFF" />
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Pílula de Estado da Conexão: Modo Offline / Online */}
      <TouchableOpacity
        style={[
          estilos.pilulaStatus,
          modoOnline ? estilos.pilulaOnline : estilos.pilulaOffline,
        ]}
        onPress={alternarModoConexao}
        activeOpacity={0.8}>
        <View
          style={[
            estilos.pontoStatus,
            modoOnline ? estilos.pontoStatusOnline : estilos.pontoStatusOffline,
          ]}
        />
        <Text
          style={[
            estilos.textoPilulaStatus,
            modoOnline ? estilos.textoStatusOnline : estilos.textoStatusOffline,
          ]}>
          {modoOnline ? t("cabecalho.online") : t("cabecalho.offline")}
        </Text>
      </TouchableOpacity>

      {/* Modal de Sugestão para Carregar Foto quando o cliente ainda não tem foto */}
      <Modal
        visible={sugestaoFotoVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setSugestaoFotoVisivel(false)}>
        <View style={estilos.fundoModalFoto}>
          <View style={estilos.cartaoModalFoto}>
            <View style={estilos.circuloCameraGrande}>
              <Camera size={28} color="#006C49" />
            </View>
            <Text style={estilos.tituloModalFoto}>
              {t("perfil.semFotoTitulo")}
            </Text>
            <Text style={estilos.mensagemModalFoto}>
              {t("perfil.semFotoMensagem")}
            </Text>

            <TouchableOpacity
              style={estilos.botaoCarregarFoto}
              onPress={aoCarregarFoto}
              activeOpacity={0.85}>
              <Camera size={18} color="#FFFFFF" />
              <Text style={estilos.textoBotaoCarregarFoto}>
                {t("perfil.carregarFoto")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botaoIrDefinicoes}
              onPress={() => {
                setSugestaoFotoVisivel(false);
                abrirModalDefinicoes();
              }}
              activeOpacity={0.75}>
              <Text style={estilos.textoBotaoIrDefinicoes}>
                {t("perfil.abrirDefinicoes")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setSugestaoFotoVisivel(false)}
              activeOpacity={0.7}
              style={{ marginTop: 6, padding: 6 }}>
              <Text style={estilos.textoCancelarModalFoto}>
                {t("perfil.cancelar")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const estilos = StyleSheet.create({
  contentorCabecalho: {
    width: "100%",
    backgroundColor: "transparent",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 12 : 16,
    paddingBottom: 10,
    gap: 12,
  },

  linhaSuperior: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  blocoTitulo: {
    flex: 1,
  },
  tituloApp: {
    fontSize: 24,
    fontWeight: "900",
    color: "#1E293B",
    letterSpacing: -0.6,
  },
  subtituloSaudacao: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748B",
    marginTop: 2,
  },

  acoesDireita: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  botaoNotificacao: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  pontoNotificacao: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#DC2626",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },

  avatarBotao: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: "visible",
    borderWidth: 1.5,
    borderColor: "rgba(0, 108, 73, 0.25)",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
  },
  avatarBotaoSemFoto: {
    borderStyle: "dashed",
    borderColor: "#94A3B8",
  },
  avatarImagem: {
    width: "100%",
    height: "100%",
    borderRadius: 21,
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  badgeCamera: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: "#006C49",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },

  pilulaStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 100,
    borderWidth: 1,
    gap: 8,
  },
  pilulaOffline: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  pilulaOnline: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
  },
  pontoStatus: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  pontoStatusOffline: {
    backgroundColor: "#DC2626",
  },
  pontoStatusOnline: {
    backgroundColor: "#059669",
  },
  textoPilulaStatus: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  textoStatusOffline: {
    color: "#991B1B",
  },
  textoStatusOnline: {
    color: "#065F46",
  },

  // Modal de sugestão de foto
  fundoModalFoto: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  cartaoModalFoto: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  circuloCameraGrande: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#E6F4EA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  tituloModalFoto: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1E293B",
    textAlign: "center",
    marginBottom: 8,
  },
  mensagemModalFoto: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 20,
  },
  botaoCarregarFoto: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#006C49",
    paddingVertical: 13,
    borderRadius: 100,
    marginBottom: 10,
  },
  textoBotaoCarregarFoto: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  botaoIrDefinicoes: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    paddingVertical: 12,
    borderRadius: 100,
  },
  textoBotaoIrDefinicoes: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
  },
  textoCancelarModalFoto: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
});

export default CabecalhoGlobal;
