/**
 * Modal de Envio de Comprovativo de Pagamento (Imagem ou PDF)
 *
 * Implementa todos os campos exigidos na Secção 5.3:
 * - Upload de imagem ou PDF (com validação de formato e tamanho)
 * - Nome do titular da transferência
 * - Método de pagamento
 * - Valor transferido
 * - Data da transferência
 * - Referência da operação bancária (opcional)
 * - Observações opcionais
 */
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  Image,
} from "react-native";
import { Cores } from "../constantes/Cores";
import {
  PedidoPagamentoAtivo,
  TipoMetodoPagamentoSistema,
} from "../tipos/Modelos";
import {
  ComprovativoSelecionado,
  escolherFicheiroComprovativo,
} from "../utilitarios/seletorComprovativo";
import { formatarKwanza } from "../utilitarios/Formatadores";

interface ModalEnviarComprovativoProps {
  visivel: boolean;
  pedido: PedidoPagamentoAtivo | null;
  nomeUtilizadorPadrao?: string;
  aoFechar: () => void;
  aoSubmeter: (dados: {
    pedidoId: string;
    nomeTitularTransferencia: string;
    metodoPagamento: TipoMetodoPagamentoSistema;
    valorTransferido: number;
    dataTransferencia: string;
    referenciaBancaria?: string;
    observacoes?: string;
    ficheiroBase64: string;
    nomeFicheiro: string;
    mimeType: string;
  }) => Promise<void>;
}

const notificar = (titulo: string, mensagem: string) => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
};

export const ModalEnviarComprovativo: React.FC<ModalEnviarComprovativoProps> = ({
  visivel,
  pedido,
  nomeUtilizadorPadrao = "",
  aoFechar,
  aoSubmeter,
}) => {
  const hojeIso = new Date().toISOString().split("T")[0];

  const [nomeTitular, setNomeTitular] = useState(nomeUtilizadorPadrao);
  const [metodoPagamento, setMetodoPagamento] =
    useState<TipoMetodoPagamentoSistema>("MULTICAIXA_EXPRESS");
  const [valorTransferido, setValorTransferido] = useState("4990");
  const [dataTransferencia, setDataTransferencia] = useState(hojeIso);
  const [referenciaBancaria, setReferenciaBancaria] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [ficheiro, setFicheiro] = useState<ComprovativoSelecionado | null>(null);
  const [aEnviar, setAEnviar] = useState(false);

  useEffect(() => {
    if (pedido) {
      setMetodoPagamento(pedido.metodoEscolhido || "MULTICAIXA_EXPRESS");
      setValorTransferido(String(pedido.valorEsperado || 4990));
    }
    if (nomeUtilizadorPadrao && !nomeTitular) {
      setNomeTitular(nomeUtilizadorPadrao);
    }
  }, [pedido, nomeUtilizadorPadrao]);

  if (!pedido) return null;

  const selecionarFicheiro = async () => {
    const sel = await escolherFicheiroComprovativo();
    if (sel) {
      setFicheiro(sel);
    }
  };

  const submeterFormulario = async () => {
    if (!ficheiro) {
      notificar(
        "Comprovativo em falta",
        "Por favor selecione a imagem (JPG/PNG) ou o ficheiro PDF do comprovativo da transferência."
      );
      return;
    }

    if (!nomeTitular.trim() || nomeTitular.trim().length < 3) {
      notificar(
        "Nome do titular obrigatório",
        "Indique o nome completo do titular da conta que realizou a transferência."
      );
      return;
    }

    const valorNum = Number(valorTransferido.replace(/\s+/g, "").replace(",", "."));
    if (isNaN(valorNum) || valorNum < pedido.valorEsperado) {
      notificar(
        "Valor inválido",
        `O valor transferido não pode ser inferior ao valor do plano (${formatarKwanza(pedido.valorEsperado)}).`
      );
      return;
    }

    if (!dataTransferencia.trim()) {
      notificar("Data obrigatória", "Indique a data em que realizou a transferência.");
      return;
    }

    setAEnviar(true);
    try {
      await aoSubmeter({
        pedidoId: pedido.id,
        nomeTitularTransferencia: nomeTitular.trim(),
        metodoPagamento,
        valorTransferido: valorNum,
        dataTransferencia: dataTransferencia.trim(),
        referenciaBancaria: referenciaBancaria.trim() || undefined,
        observacoes: observacoes.trim() || undefined,
        ficheiroBase64: ficheiro.base64DataUrl,
        nomeFicheiro: ficheiro.nomeFicheiro,
        mimeType: ficheiro.mimeType,
      });
      setFicheiro(null);
      setReferenciaBancaria("");
      setObservacoes("");
      aoFechar();
    } catch (erro: any) {
      const msg =
        erro?.response?.data?.error ||
        erro?.message ||
        "Não foi possível enviar o comprovativo. Verifique a sua ligação.";
      notificar("Erro ao Enviar Comprovativo", msg);
    } finally {
      setAEnviar(false);
    }
  };

  const ehImagem = ficheiro?.mimeType.startsWith("image/");
  const tamanhoKb = ficheiro ? Math.max(1, Math.round(ficheiro.tamanhoBytes / 1024)) : 0;

  return (
    <Modal
      visible={visivel}
      animationType="slide"
      transparent
      onRequestClose={aoFechar}
    >
      <View style={estilos.fundoMascara}>
        <View style={estilos.contentorModal}>
          {/* Cabeçalho */}
          <View style={estilos.cabecalho}>
            <View>
              <Text style={estilos.tituloModal}>Enviar Comprovativo</Text>
              <Text style={estilos.subtituloModal}>
                Pedido: {pedido.referencia} • {formatarKwanza(pedido.valorEsperado)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={aoFechar}
              style={estilos.botaoFechar}
              disabled={aEnviar}
            >
              <Text style={estilos.textoFechar}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={estilos.scrollCorpo}
            contentContainerStyle={estilos.scrollConteudo}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. Upload de Imagem ou PDF */}
            <Text style={estilos.rotuloCampo}>
              1. Ficheiro do Comprovativo (Imagem ou PDF) *
            </Text>
            <TouchableOpacity
              style={[
                estilos.caixaUpload,
                ficheiro && estilos.caixaUploadSelecionada,
              ]}
              onPress={selecionarFicheiro}
              activeOpacity={0.8}
            >
              {ficheiro ? (
                <View style={estilos.previewContentor}>
                  {ehImagem ? (
                    <Image
                      source={{ uri: ficheiro.base64DataUrl }}
                      style={estilos.imagemPreview}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={estilos.iconePdfBox}>
                      <Text style={estilos.textoIconePdf}>PDF</Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={estilos.nomeFicheiroTexto} numberOfLines={1}>
                      {ficheiro.nomeFicheiro}
                    </Text>
                    <Text style={estilos.detalheFicheiroTexto}>
                      {ficheiro.mimeType.toUpperCase()} • {tamanhoKb} KB
                    </Text>
                    <Text style={estilos.linkTrocarFicheiro}>
                      Toque para substituir o ficheiro
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={estilos.placeholderUpload}>
                  <Text style={estilos.iconeUpload}>📎</Text>
                  <Text style={estilos.tituloUpload}>
                    Toque para anexar Imagem ou PDF
                  </Text>
                  <Text style={estilos.subtituloUpload}>
                    Formatos aceites: JPG, PNG, WEBP ou PDF (máx. 10 MB)
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* 2. Método de Pagamento Utilizado */}
            <Text style={estilos.rotuloCampo}>2. Método de Pagamento Utilizado *</Text>
            <View style={estilos.linhaMetodos}>
              <TouchableOpacity
                style={[
                  estilos.botaoMetodo,
                  metodoPagamento === "MULTICAIXA_EXPRESS" &&
                    estilos.botaoMetodoAtivo,
                ]}
                onPress={() => setMetodoPagamento("MULTICAIXA_EXPRESS")}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    estilos.textoMetodo,
                    metodoPagamento === "MULTICAIXA_EXPRESS" &&
                      estilos.textoMetodoAtivo,
                  ]}
                >
                  📱 Multicaixa Express
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  estilos.botaoMetodo,
                  metodoPagamento === "TRANSFERENCIA_BANCARIA" &&
                    estilos.botaoMetodoAtivo,
                ]}
                onPress={() => setMetodoPagamento("TRANSFERENCIA_BANCARIA")}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    estilos.textoMetodo,
                    metodoPagamento === "TRANSFERENCIA_BANCARIA" &&
                      estilos.textoMetodoAtivo,
                  ]}
                >
                  🏦 Transferência Bancária
                </Text>
              </TouchableOpacity>
            </View>

            {/* 3. Nome do Titular da Transferência */}
            <View>
              <Text style={estilos.rotuloCampo}>
                3. Nome do Titular da Transferência *
              </Text>
              <TextInput
                style={estilos.input}
                value={nomeTitular}
                onChangeText={setNomeTitular}
                placeholder="Nome completo conforme aparece no banco"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* 4. Valor Transferido e Data da Transferência */}
            <View style={estilos.linhaDoisCampos}>
              <View style={{ flex: 1 }}>
                <Text style={estilos.rotuloCampo}>4. Valor Transferido (Kz) *</Text>
                <TextInput
                  style={estilos.input}
                  value={valorTransferido}
                  onChangeText={setValorTransferido}
                  keyboardType="numeric"
                  placeholder="4990"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={estilos.rotuloCampo}>5. Data da Transferência *</Text>
                <TextInput
                  style={estilos.input}
                  value={dataTransferencia}
                  onChangeText={setDataTransferencia}
                  placeholder="AAAA-MM-DD"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            {/* 6. Referência da Operação Bancária */}
            <View>
              <Text style={estilos.rotuloCampo}>
                6. Nº de Transação / Referência Bancária (Opcional)
              </Text>
              <TextInput
                style={estilos.input}
                value={referenciaBancaria}
                onChangeText={setReferenciaBancaria}
                placeholder="Ex: MCX-9823412 ou Nº do borderô"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* 7. Observações Opcionais */}
            <View>
              <Text style={estilos.rotuloCampo}>7. Observações (Opcional)</Text>
              <TextInput
                style={[estilos.input, estilos.inputMultilinha]}
                value={observacoes}
                onChangeText={setObservacoes}
                multiline
                placeholder="Informações adicionais sobre o pagamento..."
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={estilos.avisoVerificacao}>
              <Text style={estilos.textoAvisoVerificacao}>
                🔒 O seu pagamento passará para o estado{" "}
                <Text style={{ fontWeight: "800" }}>PENDENTE DE VERIFICAÇÃO</Text>.
                A assinatura será ativada automaticamente assim que o administrador
                confirmar a entrada do valor.
              </Text>
            </View>
          </ScrollView>

          {/* Rodapé com Botões */}
          <View style={estilos.rodape}>
            <TouchableOpacity
              style={estilos.botaoCancelar}
              onPress={aoFechar}
              disabled={aEnviar}
            >
              <Text style={estilos.textoBotaoCancelar}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[estilos.botaoSubmeter, aEnviar && { opacity: 0.7 }]}
              onPress={submeterFormulario}
              disabled={aEnviar}
              activeOpacity={0.85}
            >
              {aEnviar ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={estilos.textoBotaoSubmeter}>
                  Submeter Comprovativo ➔
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  fundoMascara: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  contentorModal: {
    width: "100%",
    maxWidth: 460,
    maxHeight: "92%",
    backgroundColor: Cores.branco,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  tituloModal: {
    fontSize: 18,
    fontWeight: "900",
    color: "#1E293B",
  },
  subtituloModal: {
    fontSize: 12,
    fontWeight: "700",
    color: "#006C49",
    marginTop: 2,
  },
  botaoFechar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  textoFechar: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#64748B",
  },
  scrollCorpo: {
    marginVertical: 12,
  },
  scrollConteudo: {
    gap: 12,
    paddingBottom: 10,
  },
  rotuloCampo: {
    fontSize: 12,
    fontWeight: "800",
    color: "#334155",
    marginBottom: 4,
  },
  caixaUpload: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#94A3B8",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 16,
  },
  caixaUploadSelecionada: {
    borderStyle: "solid",
    borderColor: "#006C49",
    backgroundColor: "#F0FDF4",
  },
  placeholderUpload: {
    alignItems: "center",
    gap: 4,
  },
  iconeUpload: {
    fontSize: 28,
  },
  tituloUpload: {
    fontSize: 14,
    fontWeight: "800",
    color: "#006C49",
  },
  subtituloUpload: {
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
  },
  previewContentor: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  imagemPreview: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
  },
  iconePdfBox: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  textoIconePdf: {
    fontSize: 14,
    fontWeight: "900",
    color: "#DC2626",
  },
  nomeFicheiroTexto: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1E293B",
  },
  detalheFicheiroTexto: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  linkTrocarFicheiro: {
    fontSize: 11,
    fontWeight: "700",
    color: "#006C49",
    marginTop: 3,
  },
  linhaMetodos: {
    flexDirection: "row",
    gap: 8,
  },
  botaoMetodo: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
  },
  botaoMetodoAtivo: {
    borderColor: "#006C49",
    backgroundColor: "#E6F4EA",
  },
  textoMetodo: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  textoMetodoAtivo: {
    color: "#006C49",
    fontWeight: "900",
  },
  linhaDoisCampos: {
    flexDirection: "row",
    gap: 10,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    fontSize: 13,
    color: "#1E293B",
  },
  inputMultilinha: {
    height: 70,
    paddingTop: 10,
    textAlignVertical: "top",
  },
  avisoVerificacao: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
  },
  textoAvisoVerificacao: {
    fontSize: 11,
    color: "#92400E",
    lineHeight: 16,
  },
  rodape: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  botaoCancelar: {
    paddingHorizontal: 18,
    height: 46,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
  },
  textoBotaoCancelar: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748B",
  },
  botaoSubmeter: {
    flex: 1,
    height: 46,
    borderRadius: 100,
    backgroundColor: "#006C49",
    justifyContent: "center",
    alignItems: "center",
  },
  textoBotaoSubmeter: {
    fontSize: 14,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});
