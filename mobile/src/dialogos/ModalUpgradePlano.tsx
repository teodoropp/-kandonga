/**
 * Modal de Funcionalidade Exclusiva do Plano Profissional
 *
 * Apresentado quando um utilizador no Plano Essencial tenta utilizar
 * uma funcionalidade exclusiva do Plano Profissional.
 */
import React from "react";
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
} from "react-native";
import { Cores } from "../constantes/Cores";
import { CodigoFuncionalidade } from "../tipos/Modelos";
import { DETALHES_FUNCIONALIDADES } from "../constantes/PermissoesPlano";

interface ModalUpgradePlanoProps {
  visivel: boolean;
  funcionalidade: CodigoFuncionalidade | null;
  aoFechar: () => void;
  aoVerPlanos: () => void;
}

export const ModalUpgradePlano: React.FC<ModalUpgradePlanoProps> = ({
  visivel,
  funcionalidade,
  aoFechar,
  aoVerPlanos,
}) => {
  const info = funcionalidade
    ? DETALHES_FUNCIONALIDADES[funcionalidade]
    : {
        titulo: "Recurso do Plano Profissional",
        descricao:
          "Esta funcionalidade pertence ao Plano Profissional (4 990 Kz / mês).",
        exclusivoPro: true,
      };

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      onRequestClose={aoFechar}
    >
      <View style={estilos.fundoMascara}>
        <View style={estilos.cartao}>
          <View style={estilos.pillPro}>
            <Text style={estilos.textoPillPro}>👑 PLANO PROFISSIONAL</Text>
          </View>

          <Text style={estilos.titulo}>{info.titulo}</Text>
          <Text style={estilos.descricao}>{info.descricao}</Text>

          <View style={estilos.caixaVantagens}>
            <Text style={estilos.tituloVantagens}>
              Com o Plano Profissional (4 990 Kz / mês) desbloqueia:
            </Text>
            <Text style={estilos.itemVantagem}>
              ⭐ Multiutilizador com níveis de permissão
            </Text>
            <Text style={estilos.itemVantagem}>
              ⭐ Exportação de faturas e relatórios em Excel e PDF
            </Text>
            <Text style={estilos.itemVantagem}>
              ⭐ Backup automático na nuvem em tempo real
            </Text>
            <Text style={estilos.itemVantagem}>
              ⭐ Alertas automáticos de cobrança de fiados
            </Text>
            <Text style={estilos.itemVantagem}>
              ⭐ Apoio prioritário 24/7 via WhatsApp
            </Text>
          </View>

          <TouchableOpacity
            style={estilos.botaoUpgrade}
            onPress={aoVerPlanos}
            activeOpacity={0.85}
          >
            <Text style={estilos.textoBotaoUpgrade}>
              Consultar Planos e Fazer Upgrade ➔
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={estilos.botaoContinuarGratis}
            onPress={aoFechar}
            activeOpacity={0.7}
          >
            <Text style={estilos.textoContinuarGratis}>
              Continuar no Plano Essencial
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  fundoMascara: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  cartao: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: Cores.branco,
    borderRadius: 22,
    padding: 22,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#006C49",
  },
  pillPro: {
    backgroundColor: "#E6F4EA",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 100,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  textoPillPro: {
    color: "#006C49",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  titulo: {
    fontSize: 19,
    fontWeight: "900",
    color: "#1E293B",
    textAlign: "center",
    marginBottom: 8,
  },
  descricao: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 16,
  },
  caixaVantagens: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
    marginBottom: 18,
  },
  tituloVantagens: {
    fontSize: 12,
    fontWeight: "800",
    color: "#006C49",
    marginBottom: 4,
  },
  itemVantagem: {
    fontSize: 12,
    color: "#334155",
    fontWeight: "600",
  },
  botaoUpgrade: {
    width: "100%",
    height: 48,
    borderRadius: 100,
    backgroundColor: "#006C49",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  textoBotaoUpgrade: {
    color: Cores.branco,
    fontSize: 14,
    fontWeight: "900",
  },
  botaoContinuarGratis: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  textoContinuarGratis: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "700",
  },
});
