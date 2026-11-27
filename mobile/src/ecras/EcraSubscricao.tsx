/**
 * Ecrã de Planos, Assinaturas e Pagamentos (+Kandonga)
 *
 * - Consulta planos, preços e métodos de pagamento diretamente da base de dados
 * - Mostra o plano atual, estado da assinatura, data de início, expiração e próxima renovação
 * - Gera pedido de upgrade/renovação com referência única (KDG-...)
 * - Permite escolher entre Multicaixa Express e Transferência Bancária e copiar os dados
 * - Abre o formulário de envio/reenvio de comprovativo (imagem ou PDF)
 * - Mostra motivo de rejeição quando aplicável
 * - Exibe histórico de pagamentos e histórico de alterações de planos
 * - Permite solicitar cancelamento ou renovação
 */
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { Cores } from "../constantes/Cores";
import { useDados, useUI, useAuth } from "../contexto/ContextoAplicacao";
import { AssinaturaMobileService } from "../services/assinatura.mobile.service";
import {
  MetodoPagamentoSistema,
  TipoMetodoPagamentoSistema,
} from "../tipos/Modelos";
import { ModalEnviarComprovativo } from "../dialogos/ModalEnviarComprovativo";
import { formatarKwanza } from "../utilitarios/Formatadores";

const mostrarMensagem = (titulo: string, mensagem: string) => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
};

const copiarTexto = async (rotulo: string, valor: string) => {
  try {
    if (
      Platform.OS === "web" &&
      typeof navigator !== "undefined" &&
      navigator.clipboard
    ) {
      await navigator.clipboard.writeText(valor);
      mostrarMensagem("Copiado", `${rotulo} copiado: ${valor}`);
      return;
    }
  } catch {}
  mostrarMensagem(rotulo, `${valor}\n\n(Copie este valor para a sua transferência)`);
};

function formatarDataPt(iso: string | null | undefined): string {
  if (!iso) return "Permanente / Sempre";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export const EcraSubscricao: React.FC = () => {
  const { mudarAba } = useUI();
  const { nomeUtilizador } = useAuth();
  const {
    resumoAssinatura,
    atualizarEstadoAssinatura,
  } = useDados();

  const [aProcessar, setAProcessar] = useState(false);
  const [metodoSelecionado, setMetodoSelecionado] =
    useState<TipoMetodoPagamentoSistema>("MULTICAIXA_EXPRESS");
  const [modalComprovativoAberto, setModalComprovativoAberto] = useState(false);
  const [abaHistorico, setAbaHistorico] = useState<"PAGAMENTOS" | "ALTERACOES">(
    "PAGAMENTOS"
  );
  const [campoCopiado, setCampoCopiado] = useState<string | null>(null);

  // Atualiza automaticamente ao entrar no ecrã e a cada 12 segundos enquanto o utilizador estiver neste ecrã
  useEffect(() => {
    atualizarEstadoAssinatura();
    const timer = setInterval(() => {
      atualizarEstadoAssinatura();
    }, 12000);
    return () => clearInterval(timer);
  }, [atualizarEstadoAssinatura]);

  useEffect(() => {
    if (resumoAssinatura?.pedidoAtivo?.metodoEscolhido) {
      setMetodoSelecionado(resumoAssinatura.pedidoAtivo.metodoEscolhido);
    }
  }, [resumoAssinatura?.pedidoAtivo?.metodoEscolhido]);

  const planoAtual = resumoAssinatura.planoAtual;
  const assinatura = resumoAssinatura.assinatura;
  const pedidoAtivo = resumoAssinatura.pedidoAtivo;
  const planos = resumoAssinatura.planosDisponiveis;
  const metodosPagamento = resumoAssinatura.metodosPagamento;

  const ehProfissionalAtivo =
    planoAtual.codigo === "PROFISSIONAL" && assinatura.estado === "ATIVA";

  const metodoConfigAtual: MetodoPagamentoSistema | undefined =
    metodosPagamento.find((m) => m.tipo === metodoSelecionado) ||
    metodosPagamento[0];

  const handleCopiar = (chave: string, rotulo: string, valor: string) => {
    copiarTexto(rotulo, valor);
    setCampoCopiado(chave);
    setTimeout(() => setCampoCopiado(null), 2500);
  };

  /** 5.2. Inicia solicitação de assinatura ou renovação */
  const iniciarSolicitacaoPlano = async (
    codigoPlano: string,
    tipoPedido: "UPGRADE" | "RENOVACAO"
  ) => {
    setAProcessar(true);
    try {
      const res = await AssinaturaMobileService.solicitarAssinatura({
        codigoPlano,
        metodoEscolhido: metodoSelecionado,
        tipoPedido,
      });
      await atualizarEstadoAssinatura();
      mostrarMensagem(
        "Solicitação Criada",
        `Referência do Pedido: ${res.pedido.referencia}\nValor a pagar: ${formatarKwanza(
          res.pedido.valorEsperado
        )}\n\nEscolha o método abaixo (Multicaixa Express ou Transferência Bancária), efetue a transferência e envie o comprovativo.`
      );
    } catch (erro: any) {
      const msg =
        erro?.response?.data?.error ||
        erro?.message ||
        "Não foi possível iniciar o pedido de assinatura. Verifique a ligação à internet.";
      mostrarMensagem("Atenção", msg);
    } finally {
      setAProcessar(false);
    }
  };

  const escolherMetodo = async (novoMetodo: TipoMetodoPagamentoSistema) => {
    setMetodoSelecionado(novoMetodo);
    if (
      pedidoAtivo &&
      (pedidoAtivo.estado === "AGUARDANDO_COMPROVATIVO" ||
        pedidoAtivo.estado === "REJEITADO")
    ) {
      try {
        await AssinaturaMobileService.alterarMetodoPedido(
          pedidoAtivo.id,
          novoMetodo
        );
        await atualizarEstadoAssinatura();
      } catch {}
    }
  };

  const handleSubmeterComprovativo = async (dados: {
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
  }) => {
    const res = await AssinaturaMobileService.enviarComprovativo(
      dados.pedidoId,
      dados
    );
    await atualizarEstadoAssinatura();
    mostrarMensagem("Comprovativo Submetido", res.message);
  };

  const handleCancelarAssinatura = () => {
    const executarCancelamento = async () => {
      setAProcessar(true);
      try {
        const res = await AssinaturaMobileService.solicitarCancelamento(
          "Solicitado pelo utilizador na aplicação mobile"
        );
        await atualizarEstadoAssinatura();
        mostrarMensagem("Assinatura", res.message);
      } catch (erro: any) {
        mostrarMensagem(
          "Erro",
          erro?.response?.data?.error || "Não foi possível processar o cancelamento."
        );
      } finally {
        setAProcessar(false);
      }
    };

    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (
        window.confirm(
          "Tem a certeza que deseja cancelar a solicitação/assinatura atual? Continuará com acesso gratuito ao Plano Essencial."
        )
      ) {
        executarCancelamento();
      }
      return;
    }

    Alert.alert(
      "Cancelar Assinatura",
      "Tem a certeza que deseja cancelar? Os seus dados serão mantidos e a sua conta continuará no Plano Essencial gratuito.",
      [
        { text: "Voltar", style: "cancel" },
        {
          text: "Confirmar Cancelamento",
          style: "destructive",
          onPress: executarCancelamento,
        },
      ]
    );
  };

  const obterCoresEstadoAssinatura = (estado: string) => {
    switch (estado) {
      case "ATIVA":
        return { bg: "#DCFCE7", text: "#166534", label: "Ativa" };
      case "PENDENTE":
        return { bg: "#FEF3C7", text: "#92400E", label: "Pendente" };
      case "EXPIRADA":
        return { bg: "#FEE2E2", text: "#991B1B", label: "Expirada" };
      case "SUSPENSA":
        return { bg: "#FCE7F3", text: "#9D174D", label: "Suspensa" };
      case "CANCELADA":
        return { bg: "#F1F5F9", text: "#475569", label: "Cancelada" };
      default:
        return { bg: "#F1F5F9", text: "#475569", label: estado };
    }
  };

  const obterCoresEstadoPagamento = (estado: string) => {
    switch (estado) {
      case "APROVADO":
        return { bg: "#DCFCE7", text: "#166534", label: "Aprovado" };
      case "PENDENTE_VERIFICACAO":
        return {
          bg: "#FEF3C7",
          text: "#92400E",
          label: "Pendente de Verificação",
        };
      case "REJEITADO":
        return { bg: "#FEE2E2", text: "#991B1B", label: "Rejeitado" };
      case "AGUARDANDO_COMPROVATIVO":
        return {
          bg: "#E0F2FE",
          text: "#075985",
          label: "Aguardando Comprovativo",
        };
      default:
        return { bg: "#F1F5F9", text: "#475569", label: "Cancelado" };
    }
  };

  const badgeAssinatura = obterCoresEstadoAssinatura(assinatura.estado);

  return (
    <View style={estilos.contentor}>
      {/* Barra de Topo */}
      <View style={estilos.barraTopo}>
        <TouchableOpacity
          style={estilos.botaoVoltar}
          onPress={() => mudarAba("INICIO")}
          activeOpacity={0.7}
        >
          <Text style={estilos.iconeVoltar}>←</Text>
        </TouchableOpacity>
        <Text style={estilos.tituloTopo}>Planos & Assinaturas</Text>
        <TouchableOpacity
          style={estilos.botaoVoltar}
          onPress={() => atualizarEstadoAssinatura()}
          activeOpacity={0.7}
        >
          <Text style={{ fontSize: 15 }}>↻</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={estilos.scrollArea}
        contentContainerStyle={estilos.scrollConteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. CARTÃO DE RESUMO DA ASSINATURA ATUAL DO UTILIZADOR */}
        <View style={estilos.cartaoEstadoAtual}>
          <View style={estilos.linhaTopoEstado}>
            <View style={{ flex: 1 }}>
              <Text style={estilos.rotuloPequeno}>PLANO ATUAL DA SUA LOJA</Text>
              <Text style={estilos.nomePlanoAtual}>{planoAtual.nome}</Text>
            </View>
            <View
              style={[
                estilos.badgeEstadoPill,
                { backgroundColor: badgeAssinatura.bg },
              ]}
            >
              <Text
                style={[
                  estilos.textoBadgeEstadoPill,
                  { color: badgeAssinatura.text },
                ]}
              >
                {badgeAssinatura.label}
              </Text>
            </View>
          </View>

          <View style={estilos.gradeDatasAssinatura}>
            <View style={estilos.colunaData}>
              <Text style={estilos.rotuloData}>Data de Início</Text>
              <Text style={estilos.valorData}>
                {assinatura.dataInicio
                  ? formatarDataPt(assinatura.dataInicio)
                  : "Ativo desde o registo"}
              </Text>
            </View>
            <View style={estilos.colunaData}>
              <Text style={estilos.rotuloData}>Data de Expiração</Text>
              <Text style={estilos.valorData}>
                {ehProfissionalAtivo
                  ? formatarDataPt(assinatura.dataExpiracao)
                  : "Sempre / Sem expiração"}
              </Text>
            </View>
            <View style={estilos.colunaData}>
              <Text style={estilos.rotuloData}>Próxima Renovação</Text>
              <Text style={estilos.valorData}>
                {ehProfissionalAtivo
                  ? formatarDataPt(assinatura.proximaRenovacao)
                  : "—"}
              </Text>
            </View>
          </View>

          {/* Alerta de vencimento próximo (7, 3, 0 dias) */}
          {assinatura.alertaVencimento && (
            <View style={estilos.caixaAlertaVencimento}>
              <Text style={estilos.textoAlertaVencimento}>
                ⏰ {assinatura.alertaVencimento}
              </Text>
              <TouchableOpacity
                style={estilos.botaoRenovarRapido}
                onPress={() =>
                  iniciarSolicitacaoPlano("PROFISSIONAL", "RENOVACAO")
                }
                disabled={aProcessar}
              >
                <Text style={estilos.textoBotaoRenovarRapido}>
                  Iniciar Renovação (+30 dias)
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Aviso se a assinatura expirou ou foi suspensa */}
          {assinatura.estado === "EXPIRADA" && (
            <View style={estilos.caixaAlertaExpirada}>
              <Text style={estilos.tituloAlertaExpirada}>
                A sua assinatura do Plano Profissional expirou
              </Text>
              <Text style={estilos.textoAlertaExpirada}>
                Os seus dados estão seguros e continua a poder utilizar todas as
                funcionalidades gratuitas do Plano Essencial. Renove abaixo para
                reativar as funcionalidades profissionais.
              </Text>
              <TouchableOpacity
                style={estilos.botaoRenovarRapido}
                onPress={() =>
                  iniciarSolicitacaoPlano("PROFISSIONAL", "RENOVACAO")
                }
                disabled={aProcessar}
              >
                <Text style={estilos.textoBotaoRenovarRapido}>
                  Renovar Plano Profissional ➔
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {assinatura.estado === "SUSPENSA" && (
            <View style={estilos.caixaAlertaExpirada}>
              <Text style={estilos.tituloAlertaExpirada}>
                Assinatura Suspensa pela Administração
              </Text>
              <Text style={estilos.textoAlertaExpirada}>
                Motivo: {assinatura.motivoSuspensao || "Verificação administrativa."}
              </Text>
            </View>
          )}
        </View>

        {/* 2. PAINEL DE PAGAMENTO ATIVO / ENVIO DE COMPROVATIVO / VERIFICAÇÃO */}
        {pedidoAtivo && (
          <View style={estilos.cartaoPedidoPagamento}>
            <View style={estilos.topoPedido}>
              <View>
                <Text style={estilos.rotuloReferencia}>
                  PEDIDO DE {pedidoAtivo.tipoPedido} — REFERÊNCIA ÚNICA
                </Text>
                <View style={estilos.linhaReferenciaCodigo}>
                  <Text style={estilos.codigoReferenciaTexto}>
                    {pedidoAtivo.referencia}
                  </Text>
                  <TouchableOpacity
                    style={estilos.botaoCopiarMini}
                    onPress={() =>
                      handleCopiar(
                        "ref",
                        "Referência do Pedido",
                        pedidoAtivo.referencia
                      )
                    }
                  >
                    <Text style={estilos.textoBotaoCopiarMini}>
                      {campoCopiado === "ref" ? "✓ Copiado" : "Copiar"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View
                style={[
                  estilos.badgeEstadoPill,
                  {
                    backgroundColor: obterCoresEstadoPagamento(
                      pedidoAtivo.estado
                    ).bg,
                  },
                ]}
              >
                <Text
                  style={[
                    estilos.textoBadgeEstadoPill,
                    {
                      color: obterCoresEstadoPagamento(pedidoAtivo.estado).text,
                    },
                  ]}
                >
                  {obterCoresEstadoPagamento(pedidoAtivo.estado).label}
                </Text>
              </View>
            </View>

            {/* Motivo da Rejeição se o pagamento foi rejeitado pelo Admin */}
            {pedidoAtivo.estado === "REJEITADO" && (
              <View style={estilos.caixaRejeicao}>
                <Text style={estilos.tituloRejeicao}>
                  ⚠️ Pagamento Rejeitado pela Administração
                </Text>
                <Text style={estilos.motivoRejeicaoTexto}>
                  Motivo: "{pedidoAtivo.motivoRejeicao || "Comprovativo ilegível ou valor não confirmado."}"
                </Text>
                <Text style={estilos.instrucaoRejeicaoTexto}>
                  Verifique os dados abaixo e envie um novo comprovativo válido
                  para este pedido.
                </Text>
              </View>
            )}

            {/* Estado: PENDENTE DE VERIFICAÇÃO */}
            {pedidoAtivo.estado === "PENDENTE_VERIFICACAO" ? (
              <View style={estilos.caixaPendenteVerificacao}>
                <Text style={estilos.tituloPendenteVerificacao}>
                  ⏳ Comprovativo Recebido — Em Verificação Administrativa
                </Text>
                <Text style={estilos.textoPendenteVerificacao}>
                  O seu comprovativo foi submetido com sucesso. A nossa equipa
                  está a confirmar a entrada do valor de{" "}
                  <Text style={{ fontWeight: "900" }}>
                    {formatarKwanza(pedidoAtivo.valorEsperado)}
                  </Text>
                  . Assim que for aprovado, o Plano Profissional será ativado
                  automaticamente na sua aplicação sem precisar de sair da conta.
                </Text>
                {pedidoAtivo.ultimoComprovativo && (
                  <View style={estilos.resumoComprovativoEnviado}>
                    <Text style={estilos.textoResumoComp}>
                      • Titular:{" "}
                      {pedidoAtivo.ultimoComprovativo.nomeTitularTransferencia}
                    </Text>
                    <Text style={estilos.textoResumoComp}>
                      • Valor declarado:{" "}
                      {formatarKwanza(
                        pedidoAtivo.ultimoComprovativo.valorTransferido
                      )}
                    </Text>
                    <Text style={estilos.textoResumoComp}>
                      • Ficheiro:{" "}
                      {pedidoAtivo.ultimoComprovativo.nomeFicheiroOriginal}
                    </Text>
                  </View>
                )}
              </View>
            ) : (
              /* Estado: AGUARDANDO_COMPROVATIVO ou REJEITADO -> Mostra dados de pagamento e botão de envio */
              <View style={{ gap: 12 }}>
                <View style={estilos.caixaValorPagar}>
                  <Text style={estilos.rotuloValorPagar}>Valor a transferir:</Text>
                  <Text style={estilos.numeroValorPagar}>
                    {formatarKwanza(pedidoAtivo.valorEsperado)}
                  </Text>
                </View>

                <Text style={estilos.rotuloEscolhaMetodo}>
                  Escolha o método para realizar a transferência:
                </Text>

                <View style={estilos.linhaSeletorMetodos}>
                  {metodosPagamento.map((m) => {
                    const ativo = metodoSelecionado === m.tipo;
                    return (
                      <TouchableOpacity
                        key={m.tipo}
                        style={[
                          estilos.abaMetodoPagamento,
                          ativo && estilos.abaMetodoPagamentoAtiva,
                        ]}
                        onPress={() => escolherMetodo(m.tipo)}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            estilos.textoAbaMetodo,
                            ativo && estilos.textoAbaMetodoAtivo,
                          ]}
                        >
                          {m.tipo === "MULTICAIXA_EXPRESS"
                            ? "📱 Multicaixa Express"
                            : "🏦 Transferência Bancária"}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Dados do Método Selecionado */}
                {metodoConfigAtual && (
                  <View style={estilos.caixaDadosBancarios}>
                    <Text style={estilos.tituloDadosBancarios}>
                      Dados Oficiais para{" "}
                      {metodoConfigAtual.nomeExibicao}
                    </Text>

                    {metodoConfigAtual.tipo === "MULTICAIXA_EXPRESS" ? (
                      <>
                        <View style={estilos.linhaDadoCopiar}>
                          <View style={{ flex: 1 }}>
                            <Text style={estilos.rotuloDado}>
                              Número Multicaixa Express
                            </Text>
                            <Text style={estilos.valorDadoDestaque}>
                              {metodoConfigAtual.telefoneExpress ||
                                "+244 946 951 866"}
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={estilos.botaoCopiarDado}
                            onPress={() =>
                              handleCopiar(
                                "tel",
                                "Número Multicaixa Express",
                                metodoConfigAtual.telefoneExpress ||
                                  "+244 946 951 866"
                              )
                            }
                          >
                            <Text style={estilos.textoBotaoCopiarDado}>
                              {campoCopiado === "tel"
                                ? "✓ Copiado"
                                : "Copiar Nº"}
                            </Text>
                          </TouchableOpacity>
                        </View>

                        <View style={estilos.linhaDadoSimples}>
                          <Text style={estilos.rotuloDado}>Titular:</Text>
                          <Text style={estilos.valorDadoTexto}>
                            {metodoConfigAtual.nomeTitular}
                          </Text>
                        </View>

                        {metodoConfigAtual.nomeBanco && (
                          <View style={estilos.linhaDadoSimples}>
                            <Text style={estilos.rotuloDado}>Rede / Banco:</Text>
                            <Text style={estilos.valorDadoTexto}>
                              {metodoConfigAtual.nomeBanco}
                            </Text>
                          </View>
                        )}
                      </>
                    ) : (
                      <>
                        <View style={estilos.linhaDadoSimples}>
                          <Text style={estilos.rotuloDado}>Banco:</Text>
                          <Text style={estilos.valorDadoTexto}>
                            {metodoConfigAtual.nomeBanco || "BAI"}
                          </Text>
                        </View>

                        <View style={estilos.linhaDadoSimples}>
                          <Text style={estilos.rotuloDado}>Titular:</Text>
                          <Text style={estilos.valorDadoTexto}>
                            {metodoConfigAtual.nomeTitular}
                          </Text>
                        </View>

                        {metodoConfigAtual.iban && (
                          <View style={estilos.linhaDadoCopiar}>
                            <View style={{ flex: 1 }}>
                              <Text style={estilos.rotuloDado}>IBAN</Text>
                              <Text style={estilos.valorDadoDestaque}>
                                {metodoConfigAtual.iban}
                              </Text>
                            </View>
                            <TouchableOpacity
                              style={estilos.botaoCopiarDado}
                              onPress={() =>
                                handleCopiar(
                                  "iban",
                                  "IBAN",
                                  metodoConfigAtual.iban || ""
                                )
                              }
                            >
                              <Text style={estilos.textoBotaoCopiarDado}>
                                {campoCopiado === "iban"
                                  ? "✓ Copiado"
                                  : "Copiar IBAN"}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        )}

                        {metodoConfigAtual.numeroConta && (
                          <View style={estilos.linhaDadoCopiar}>
                            <View style={{ flex: 1 }}>
                              <Text style={estilos.rotuloDado}>
                                Número da Conta
                              </Text>
                              <Text style={estilos.valorDadoTexto}>
                                {metodoConfigAtual.numeroConta}
                              </Text>
                            </View>
                            <TouchableOpacity
                              style={estilos.botaoCopiarDado}
                              onPress={() =>
                                handleCopiar(
                                  "conta",
                                  "Número da Conta",
                                  metodoConfigAtual.numeroConta || ""
                                )
                              }
                            >
                              <Text style={estilos.textoBotaoCopiarDado}>
                                {campoCopiado === "conta"
                                  ? "✓ Copiado"
                                  : "Copiar Conta"}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </>
                    )}

                    {metodoConfigAtual.instrucoes && (
                      <View style={estilos.caixaInstrucoes}>
                        <Text style={estilos.textoInstrucoes}>
                          {metodoConfigAtual.instrucoes}
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                <TouchableOpacity
                  style={estilos.botaoEnviarComprovativo}
                  onPress={() => setModalComprovativoAberto(true)}
                  activeOpacity={0.85}
                >
                  <Text style={estilos.textoBotaoEnviarComprovativo}>
                    📎{" "}
                    {pedidoAtivo.estado === "REJEITADO"
                      ? "Enviar Novo Comprovativo"
                      : "Já fiz a transferência — Enviar Comprovativo"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* 3. CARTÕES DOS PLANOS DISPONÍVEIS (VINDOS DA BASE DE DADOS) */}
        {planos.map((plano) => {
          const ehPro = plano.codigo !== "ESSENCIAL";
          const ehPlanoAtivo =
            planoAtual.codigo === plano.codigo && assinatura.estado === "ATIVA";

          return (
            <View
              key={plano.id}
              style={[estilos.cardPlano, ehPro && estilos.cardPlanoPro]}
            >
              <View style={estilos.linhaTopoPlano}>
                <View style={{ flex: 1 }}>
                  {plano.destaque && (
                    <View style={estilos.pillRecomendado}>
                      <Text style={estilos.textoRecomendado}>MAIS POPULAR</Text>
                    </View>
                  )}
                  <Text
                    style={[
                      estilos.nomePlano,
                      ehPro && { color: "#006C49" },
                    ]}
                  >
                    {plano.nome}
                  </Text>
                  <Text
                    style={ehPro ? estilos.precoPlanoPro : estilos.precoPlano}
                  >
                    {plano.precoMensal === 0
                      ? "0 Kz / sempre"
                      : `${plano.precoMensal.toLocaleString("pt-PT")} ${plano.moeda} / mês`}
                  </Text>
                </View>

                {ehPlanoAtivo && (
                  <View
                    style={[
                      estilos.badgeAtivo,
                      ehPro && { backgroundColor: "#DCFCE7" },
                    ]}
                  >
                    <Text
                      style={[
                        estilos.textoBadgeAtivo,
                        ehPro && { color: "#006C49", fontWeight: "900" },
                      ]}
                    >
                      ✓ Plano Ativo
                    </Text>
                  </View>
                )}
              </View>

              <View style={estilos.divisor} />

              <View style={estilos.listaVantagens}>
                {plano.funcionalidades
                  .filter((f) => f.incluida)
                  .map((func) => (
                    <Text
                      key={func.codigo}
                      style={
                        ehPro ? estilos.itemVantagemPro : estilos.itemVantagem
                      }
                    >
                      {ehPro ? "⭐ " : "✓ "}
                      {func.nome}
                    </Text>
                  ))}
              </View>

              {ehPro && (
                <View style={{ marginTop: 18, gap: 8 }}>
                  {!ehPlanoAtivo ? (
                    <TouchableOpacity
                      style={estilos.botaoUpgrade}
                      onPress={() =>
                        pedidoAtivo
                          ? setModalComprovativoAberto(true)
                          : iniciarSolicitacaoPlano(
                              plano.codigo,
                              assinatura.estado === "EXPIRADA"
                                ? "RENOVACAO"
                                : "UPGRADE"
                            )
                      }
                      disabled={aProcessar}
                      activeOpacity={0.85}
                    >
                      {aProcessar ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text style={estilos.textoBotaoUpgrade}>
                          {pedidoAtivo
                            ? pedidoAtivo.estado === "PENDENTE_VERIFICACAO"
                              ? "A Aguardar Confirmação do Pagamento..."
                              : "Enviar Comprovativo do Pedido (" +
                                pedidoAtivo.referencia +
                                ")"
                            : assinatura.estado === "EXPIRADA"
                              ? `Renovar ${plano.nome} ➔`
                              : `Assinar ${plano.nome} ➔`}
                        </Text>
                      )}
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[
                        estilos.botaoUpgrade,
                        { backgroundColor: "#0F766E" },
                      ]}
                      onPress={() =>
                        iniciarSolicitacaoPlano(plano.codigo, "RENOVACAO")
                      }
                      disabled={aProcessar}
                      activeOpacity={0.85}
                    >
                      <Text style={estilos.textoBotaoUpgrade}>
                        Renovar Antecipadamente (+30 dias) ➔
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          );
        })}

        {/* 4. SECÇÃO DE HISTÓRICO DE PAGAMENTOS E ALTERAÇÕES DE PLANO */}
        <View style={estilos.cartaoHistorico}>
          <View style={estilos.abasHistoricoHeader}>
            <TouchableOpacity
              style={[
                estilos.abaHistBtn,
                abaHistorico === "PAGAMENTOS" && estilos.abaHistBtnAtiva,
              ]}
              onPress={() => setAbaHistorico("PAGAMENTOS")}
            >
              <Text
                style={[
                  estilos.textoAbaHist,
                  abaHistorico === "PAGAMENTOS" && estilos.textoAbaHistAtiva,
                ]}
              >
                Histórico de Pagamentos (
                {resumoAssinatura.historicoPagamentos.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                estilos.abaHistBtn,
                abaHistorico === "ALTERACOES" && estilos.abaHistBtnAtiva,
              ]}
              onPress={() => setAbaHistorico("ALTERACOES")}
            >
              <Text
                style={[
                  estilos.textoAbaHist,
                  abaHistorico === "ALTERACOES" && estilos.textoAbaHistAtiva,
                ]}
              >
                Alterações de Plano (
                {resumoAssinatura.historicoAlteracoes.length})
              </Text>
            </TouchableOpacity>
          </View>

          {abaHistorico === "PAGAMENTOS" ? (
            resumoAssinatura.historicoPagamentos.length === 0 ? (
              <Text style={estilos.textoHistoricoVazio}>
                Ainda não existem pagamentos registados nesta conta.
              </Text>
            ) : (
              <View style={{ gap: 10 }}>
                {resumoAssinatura.historicoPagamentos.map((pag) => {
                  const cor = obterCoresEstadoPagamento(pag.estado);
                  return (
                    <View key={pag.id} style={estilos.itemHistoricoLinha}>
                      <View style={estilos.topoItemHistorico}>
                        <Text style={estilos.refItemHistorico}>
                          {pag.referencia} • {pag.planoNome}
                        </Text>
                        <View
                          style={[
                            estilos.badgeMiniHist,
                            { backgroundColor: cor.bg },
                          ]}
                        >
                          <Text
                            style={[
                              estilos.textoBadgeMiniHist,
                              { color: cor.text },
                            ]}
                          >
                            {cor.label}
                          </Text>
                        </View>
                      </View>
                      <Text style={estilos.detalheItemHistorico}>
                        Valor: {formatarKwanza(pag.valorEsperado)} •{" "}
                        {pag.metodoEscolhido === "MULTICAIXA_EXPRESS"
                          ? "Multicaixa Express"
                          : "Transferência Bancária"}
                      </Text>
                      <Text style={estilos.dataItemHistorico}>
                        Solicitado em {formatarDataPt(pag.dataCriacao)}
                        {pag.dataDecisao
                          ? ` • Decisão em ${formatarDataPt(pag.dataDecisao)}`
                          : ""}
                      </Text>
                      {pag.motivoRejeicao && (
                        <Text style={estilos.motivoItemHistorico}>
                          Motivo da rejeição: {pag.motivoRejeicao}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            )
          ) : resumoAssinatura.historicoAlteracoes.length === 0 ? (
            <Text style={estilos.textoHistoricoVazio}>
              Nenhum histórico de alterações de plano registado.
            </Text>
          ) : (
            <View style={{ gap: 10 }}>
              {resumoAssinatura.historicoAlteracoes.map((alt) => (
                <View key={alt.id} style={estilos.itemHistoricoLinha}>
                  <View style={estilos.topoItemHistorico}>
                    <Text style={estilos.refItemHistorico}>{alt.acao}</Text>
                    <Text style={estilos.dataItemHistorico}>
                      {formatarDataPt(alt.dataCriacao)}
                    </Text>
                  </View>
                  <Text style={estilos.detalheItemHistorico}>
                    {alt.detalhes}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* 5. SOLICITAR CANCELAMENTO DA ASSINATURA */}
        {(ehProfissionalAtivo || pedidoAtivo) && (
          <TouchableOpacity
            style={estilos.botaoCancelarAssinatura}
            onPress={handleCancelarAssinatura}
            disabled={aProcessar}
            activeOpacity={0.75}
          >
            <Text style={estilos.textoCancelarAssinatura}>
              {ehProfissionalAtivo
                ? "Solicitar Cancelamento da Assinatura"
                : "Cancelar Pedido de Pagamento em Aberto"}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Modal de Envio de Comprovativo */}
      <ModalEnviarComprovativo
        visivel={modalComprovativoAberto}
        pedido={pedidoAtivo}
        nomeUtilizadorPadrao={nomeUtilizador}
        aoFechar={() => setModalComprovativoAberto(false)}
        aoSubmeter={handleSubmeterComprovativo}
      />
    </View>
  );
};

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: Cores.fundoEcra,
  },
  barraTopo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Cores.branco,
    borderBottomWidth: 1,
    borderBottomColor: Cores.bordaSuave,
  },
  botaoVoltar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  iconeVoltar: {
    fontSize: 20,
    fontWeight: "bold",
    color: Cores.textoPrincipal,
  },
  tituloTopo: {
    fontSize: 18,
    fontWeight: "900",
    color: Cores.textoPrincipal,
  },
  scrollArea: {
    flex: 1,
  },
  scrollConteudo: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 110,
    gap: 16,
  },
  cartaoEstadoAtual: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    padding: 18,
    gap: 14,
  },
  linhaTopoEstado: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rotuloPequeno: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.6,
  },
  nomePlanoAtual: {
    fontSize: 20,
    fontWeight: "900",
    color: "#006C49",
    marginTop: 2,
  },
  badgeEstadoPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 100,
  },
  textoBadgeEstadoPill: {
    fontSize: 11,
    fontWeight: "800",
  },
  gradeDatasAssinatura: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  colunaData: {
    flex: 1,
  },
  rotuloData: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "700",
  },
  valorData: {
    fontSize: 11,
    color: "#1E293B",
    fontWeight: "800",
    marginTop: 2,
  },
  caixaAlertaVencimento: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  textoAlertaVencimento: {
    fontSize: 12,
    color: "#92400E",
    fontWeight: "700",
    lineHeight: 17,
  },
  caixaAlertaExpirada: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  tituloAlertaExpirada: {
    fontSize: 13,
    fontWeight: "900",
    color: "#991B1B",
  },
  textoAlertaExpirada: {
    fontSize: 12,
    color: "#7F1D1D",
    lineHeight: 17,
  },
  botaoRenovarRapido: {
    backgroundColor: "#006C49",
    paddingVertical: 10,
    borderRadius: 100,
    alignItems: "center",
    marginTop: 4,
  },
  textoBotaoRenovarRapido: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  // Cartão Pedido de Pagamento
  cartaoPedidoPagamento: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#006C49",
    padding: 18,
    gap: 14,
  },
  topoPedido: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  rotuloReferencia: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
  },
  linhaReferenciaCodigo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  codigoReferenciaTexto: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
  },
  botaoCopiarMini: {
    backgroundColor: "#E6F4EA",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  textoBotaoCopiarMini: {
    fontSize: 11,
    fontWeight: "800",
    color: "#006C49",
  },
  caixaRejeicao: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  tituloRejeicao: {
    fontSize: 13,
    fontWeight: "900",
    color: "#991B1B",
  },
  motivoRejeicaoTexto: {
    fontSize: 12,
    fontWeight: "700",
    color: "#B91C1C",
  },
  instrucaoRejeicaoTexto: {
    fontSize: 11,
    color: "#7F1D1D",
    marginTop: 2,
  },
  caixaPendenteVerificacao: {
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  tituloPendenteVerificacao: {
    fontSize: 14,
    fontWeight: "900",
    color: "#92400E",
  },
  textoPendenteVerificacao: {
    fontSize: 12,
    color: "#78350F",
    lineHeight: 18,
  },
  resumoComprovativoEnviado: {
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 10,
    gap: 2,
  },
  textoResumoComp: {
    fontSize: 11,
    fontWeight: "700",
    color: "#92400E",
  },
  caixaValorPagar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#E6F4EA",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  rotuloValorPagar: {
    fontSize: 13,
    fontWeight: "700",
    color: "#065F46",
  },
  numeroValorPagar: {
    fontSize: 18,
    fontWeight: "900",
    color: "#006C49",
  },
  rotuloEscolhaMetodo: {
    fontSize: 12,
    fontWeight: "800",
    color: "#334155",
  },
  linhaSeletorMetodos: {
    flexDirection: "row",
    gap: 8,
  },
  abaMetodoPagamento: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
  },
  abaMetodoPagamentoAtiva: {
    borderColor: "#006C49",
    backgroundColor: "#006C49",
  },
  textoAbaMetodo: {
    fontSize: 12,
    fontWeight: "800",
    color: "#475569",
  },
  textoAbaMetodoAtivo: {
    color: "#FFFFFF",
  },
  caixaDadosBancarios: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    gap: 10,
  },
  tituloDadosBancarios: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0F172A",
  },
  linhaDadoCopiar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 8,
  },
  linhaDadoSimples: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rotuloDado: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "700",
  },
  valorDadoDestaque: {
    fontSize: 13,
    fontWeight: "900",
    color: "#006C49",
    marginTop: 2,
  },
  valorDadoTexto: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1E293B",
  },
  botaoCopiarDado: {
    backgroundColor: "#E6F4EA",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  textoBotaoCopiarDado: {
    fontSize: 11,
    fontWeight: "800",
    color: "#006C49",
  },
  caixaInstrucoes: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 8,
  },
  textoInstrucoes: {
    fontSize: 11,
    color: "#475569",
    lineHeight: 16,
  },
  botaoEnviarComprovativo: {
    backgroundColor: "#006C49",
    height: 48,
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  textoBotaoEnviarComprovativo: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
  },
  // Cards de Planos
  cardPlano: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    padding: 20,
  },
  cardPlanoPro: {
    borderWidth: 2,
    borderColor: "#006C49",
    backgroundColor: "#FAFCFB",
  },
  linhaTopoPlano: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  pillRecomendado: {
    backgroundColor: "#006C49",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 100,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  textoRecomendado: {
    color: Cores.branco,
    fontSize: 10,
    fontWeight: "900",
  },
  nomePlano: {
    fontSize: 18,
    fontWeight: "900",
    color: Cores.textoPrincipal,
  },
  precoPlano: {
    fontSize: 16,
    fontWeight: "800",
    color: Cores.textoSecundario,
    marginTop: 4,
  },
  precoPlanoPro: {
    fontSize: 22,
    fontWeight: "900",
    color: "#006C49",
    marginTop: 4,
  },
  badgeAtivo: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  textoBadgeAtivo: {
    fontSize: 11,
    fontWeight: "700",
    color: Cores.textoSecundario,
  },
  divisor: {
    height: 1,
    backgroundColor: Cores.bordaSuave,
    marginVertical: 14,
  },
  listaVantagens: {
    gap: 8,
  },
  itemVantagem: {
    fontSize: 13,
    color: Cores.textoSecundario,
    fontWeight: "500",
  },
  itemVantagemPro: {
    fontSize: 13,
    color: "#1E293B",
    fontWeight: "700",
  },
  botaoUpgrade: {
    backgroundColor: "#006C49",
    height: 50,
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  textoBotaoUpgrade: {
    color: Cores.branco,
    fontSize: 14,
    fontWeight: "900",
  },
  // Histórico
  cartaoHistorico: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    padding: 16,
    gap: 12,
  },
  abasHistoricoHeader: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 3,
  },
  abaHistBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  abaHistBtnAtiva: {
    backgroundColor: "#FFFFFF",
  },
  textoAbaHist: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
  },
  textoAbaHistAtiva: {
    color: "#006C49",
    fontWeight: "900",
  },
  textoHistoricoVazio: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    paddingVertical: 14,
  },
  itemHistoricoLinha: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 4,
  },
  topoItemHistorico: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  refItemHistorico: {
    fontSize: 12,
    fontWeight: "900",
    color: "#1E293B",
  },
  badgeMiniHist: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
  },
  textoBadgeMiniHist: {
    fontSize: 10,
    fontWeight: "800",
  },
  detalheItemHistorico: {
    fontSize: 11,
    color: "#475569",
    fontWeight: "600",
  },
  dataItemHistorico: {
    fontSize: 10,
    color: "#94A3B8",
  },
  motivoItemHistorico: {
    fontSize: 11,
    color: "#DC2626",
    fontWeight: "700",
    marginTop: 2,
  },
  botaoCancelarAssinatura: {
    borderWidth: 1,
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
    borderRadius: 100,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  textoCancelarAssinatura: {
    fontSize: 12,
    fontWeight: "800",
    color: "#DC2626",
  },
});
