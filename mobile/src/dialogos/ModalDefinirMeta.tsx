/** @format */

import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import { useDados, useUI } from "../contexto/ContextoAplicacao";
import { useIdioma } from "../contexto/ContextoIdioma";
import { IconeApp } from "../componentes/IconeApp";

const mostrarAlerta = (titulo: string, mensagem: string) => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
};

export const ModalDefinirMeta: React.FC = () => {
  const { metaDiaria, definirMetaDiaria } = useDados();
  const { modalDefinirMetaAberto, fecharModalDefinirMeta } = useUI();
  const { t } = useIdioma();

  const [valorTexto, setValorTexto] = useState("");

  useEffect(() => {
    if (modalDefinirMetaAberto) {
      setValorTexto(metaDiaria > 0 ? String(metaDiaria) : "");
    }
  }, [modalDefinirMetaAberto, metaDiaria]);

  const guardar = async () => {
    const limpo = valorTexto.replace(/[^0-9.,]/g, "").replace(",", ".");
    const num = parseFloat(limpo);
    if (isNaN(num) || num <= 0) {
      mostrarAlerta(
        "Valor inválido",
        "Introduza um valor numérico válido maior que zero para a sua meta diária.",
      );
      return;
    }

    await definirMetaDiaria(num);
    fecharModalDefinirMeta();
  };

  return (
    <Modal
      visible={modalDefinirMetaAberto}
      transparent
      animationType="fade"
      onRequestClose={fecharModalDefinirMeta}>
      <View style={estilos.fundo}>
        <View style={estilos.cartao}>
          <View style={estilos.cabecalho}>
            <View style={estilos.circuloIcone}>
              <IconeApp nome="alvo" tamanho={22} cor="#006C49" />
            </View>
            <Text style={estilos.titulo}>{t("def.metaVendas")}</Text>
          </View>

          <Text style={estilos.descricao}>
            Defina o valor diário pretendido (em Kz). O painel de Resultados de
            Hoje mudará automaticamente de cor (vermelho, amarelo e verde)
            conforme o seu progresso.
          </Text>

          <Text style={estilos.rotulo}>Meta Diária (Kz)</Text>
          <TextInput
            style={estilos.input}
            keyboardType="numeric"
            value={valorTexto}
            onChangeText={setValorTexto}
            placeholder="Ex: 50000"
            placeholderTextColor="#94A3B8"
            autoFocus
            onSubmitEditing={guardar}
          />

          <View style={estilos.linhaBotoes}>
            <TouchableOpacity
              style={estilos.botaoCancelar}
              onPress={fecharModalDefinirMeta}
              activeOpacity={0.75}>
              <Text style={estilos.textoCancelar}>{t("perfil.cancelar")}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botaoGuardar}
              onPress={guardar}
              activeOpacity={0.85}>
              <Text style={estilos.textoGuardar}>Guardar Meta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  cartao: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  circuloIcone: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#E6F4EA",
    justifyContent: "center",
    alignItems: "center",
  },
  titulo: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1E293B",
  },
  descricao: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 19,
    marginBottom: 16,
  },
  rotulo: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    fontWeight: "700",
    color: "#1E293B",
    backgroundColor: "#F8FAFC",
    marginBottom: 20,
  },
  linhaBotoes: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  botaoCancelar: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 100,
    backgroundColor: "#F1F5F9",
  },
  textoCancelar: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
  },
  botaoGuardar: {
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 100,
    backgroundColor: "#006C49",
  },
  textoGuardar: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
  },
});
