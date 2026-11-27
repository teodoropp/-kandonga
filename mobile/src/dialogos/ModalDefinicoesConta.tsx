/** @format */

import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  Alert,
  Linking,
  Platform,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import { User, Camera } from "lucide-react-native";
import { useDados, useUI, useAuth } from "../contexto/ContextoAplicacao";
import { useIdioma } from "../contexto/ContextoIdioma";
import { IconeApp } from "../componentes/IconeApp";
import { BandeiraPais } from "../componentes/BandeiraPais";
import { formatarKwanza } from "../utilitarios/Formatadores";
import { escolherFotoPerfil } from "../utilitarios/seletorFoto";

const CHAVE_PERFIL_NEGOCIO = "kandonga_perfil_negocio";
const CHAVE_DADOS_BANCO = "kandonga_dados_bancarios";
const CHAVE_ESTABELECIMENTOS = "kandonga_estabelecimentos";

const mostrarAlerta = (titulo: string, mensagem: string) => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.alert(`${titulo}\n\n${mensagem}`);
  } else {
    Alert.alert(titulo, mensagem);
  }
};

interface ModalDefinicoesContaProps {
  visivel: boolean;
  aoFechar: () => void;
  aoAbrirSuporte: () => void;
  aoAbrirPrivacidade: () => void;
}

export const ModalDefinicoesConta: React.FC<ModalDefinicoesContaProps> = ({
  visivel,
  aoFechar,
  aoAbrirSuporte,
  aoAbrirPrivacidade,
}) => {
  const {
    listaFornecedores,
    metaDiaria,
    definirMetaDiaria,
    sincronizarComServidor,
    resumoAssinatura,
    temFuncionalidade,
    exigirFuncionalidadePro,
  } = useDados();
  const { mudarAba } = useUI();
  const {
    terminarSessao,
    bloquearApp,
    nomeLoja,
    fotoPerfil,
    definirFotoPerfil,
    alterarPin,
    abrirApresentacao,
  } = useAuth();
  const { idioma, mudarIdioma, t } = useIdioma();

  // Dados do Negocio e Perfil
  // O nome vem da loja registada pelo utilizador
  const [nomeNegocio, setNomeNegocio] = useState(nomeLoja || "A minha loja");
  const [infoLicenca, setInfoLicenca] = useState("Licença Ativa");
  const [telefone, setTelefone] = useState("");
  const [localizacao, setLocalizacao] = useState("Luanda, Angola");

  // Sincroniza quando o nome real chega do servidor
  React.useEffect(() => {
    if (nomeLoja) setNomeNegocio(nomeLoja);
  }, [nomeLoja]);

  // Subscrição & Plano
  const [planoAssinatura, setPlanoAssinatura] = useState<
    "teste_gratuito" | "basico" | "profissional"
  >("teste_gratuito");
  const [trialExpirado, setTrialExpirado] = useState(false);

  // Aparência & Idioma
  const [modoEscuro, setModoEscuro] = useState(false);
  const [seguirSistema, setSeguirSistema] = useState(true);

  // Estabelecimentos
  const [estabelecimentos, setEstabelecimentos] = useState([
    "Sede Principal — Maianga, Luanda",
  ]);

  // Dados Bancários — vazios por omissão; o dono da loja preenche os seus.
  const [nomeBanco, setNomeBanco] = useState("");
  const [iban, setIban] = useState("");
  const [titularConta, setTitularConta] = useState("");

  // Carrega dados locais guardados (perfil, banco, estabelecimentos)
  React.useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(CHAVE_PERFIL_NEGOCIO),
      AsyncStorage.getItem(CHAVE_DADOS_BANCO),
      AsyncStorage.getItem(CHAVE_ESTABELECIMENTOS),
    ])
      .then(([perfilStr, bancoStr, estStr]) => {
        if (perfilStr) {
          const p = JSON.parse(perfilStr);
          if (p.nome) setNomeNegocio(p.nome);
          if (p.telefone) setTelefone(p.telefone);
          if (p.localizacao) setLocalizacao(p.localizacao);
        }
        if (bancoStr) {
          const b = JSON.parse(bancoStr);
          if (b.nomeBanco) setNomeBanco(b.nomeBanco);
          if (b.iban) setIban(b.iban);
          if (b.titularConta) setTitularConta(b.titularConta);
        }
        if (estStr) {
          const e = JSON.parse(estStr);
          if (Array.isArray(e) && e.length > 0) setEstabelecimentos(e);
        }
      })
      .catch(() => {});
  }, []);

  // Sub-diálogos
  const [dialogoPerfilAberto, setDialogoPerfilAberto] = useState(false);
  const [dialogoSenhaAberto, setDialogoSenhaAberto] = useState(false);
  const [dialogoMetaAberto, setDialogoMetaAberto] = useState(false);
  const [dialogoBancoAberto, setDialogoBancoAberto] = useState(false);
  const [dialogoEstabelecimentosAberto, setDialogoEstabelecimentosAberto] =
    useState(false);
  const [dialogoSobreAberto, setDialogoSobreAberto] = useState(false);

  // Estados temporários para edição
  const [tempNome, setTempNome] = useState("");
  const [tempTelefone, setTempTelefone] = useState("");
  const [tempLocal, setTempLocal] = useState("");
  const [tempMeta, setTempMeta] = useState("");
  const [tempPinAtual, setTempPinAtual] = useState("");
  const [tempNovaSenha, setTempNovaSenha] = useState("");
  const [tempConfirmarSenha, setTempConfirmarSenha] = useState("");
  const [tempBanco, setTempBanco] = useState("");
  const [tempIban, setTempIban] = useState("");
  const [tempTitular, setTempTitular] = useState("");
  const [tempNovoLocal, setTempNovoLocal] = useState("");

  const navegarPara = (destino: "FORNECEDORES" | "SUBSCRICAO") => {
    aoFechar();
    mudarAba(destino);
  };

  const abrirWhatsApp = () => {
    const url =
      "https://wa.me/244946951866?text=Ol%C3%A1%2C%20preciso%20de%20apoio%20no%20aplicativo%20%2BKandonga";
    Linking.openURL(url).catch(() => {
      Alert.alert("WhatsApp", "Apoio ao Cliente: +244 946 951 866");
    });
  };

  const abrirEmail = () => {
    const url =
      "mailto:WezaLabs@gmail.com?subject=Apoio%20ao%20Cliente%20%E2%80%94%20%2BKandonga";
    Linking.openURL(url).catch(() => {
      Alert.alert("E-mail", "Envie mensagem para: WezaLabs@gmail.com");
    });
  };

  const abrirTelefone = () => {
    const url = "tel:+244946951866";
    Linking.openURL(url).catch(() => {
      Alert.alert("Telefone", "Ligue para: +244 946 951 866");
    });
  };

  const confirmarLogout = () => {
    const executarLogout = async () => {
      aoFechar();
      await terminarSessao();
    };

    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (
        window.confirm(
          "Tem a certeza que deseja terminar sessão do +Kandonga? Terá de entrar novamente com email e palavra-passe.",
        )
      ) {
        executarLogout();
      }
      return;
    }

    Alert.alert(
      "Terminar Sessão",
      "Tem a certeza que deseja terminar sessão do +Kandonga? Terá de entrar novamente com email e palavra-passe.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: executarLogout,
        },
      ],
    );
  };

  return (
    <Modal
      visible={visivel}
      animationType="slide"
      transparent={false}
      onRequestClose={aoFechar}>
      <SafeAreaView style={estilos.ecraPrincipal}>
        {/* Top Header - Idêntico ao Kotlin */}
        <View style={estilos.cabecalhoTopo}>
          <TouchableOpacity
            onPress={aoFechar}
            style={estilos.botaoVoltar}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <IconeApp nome="seta-esquerda" tamanho={24} cor="#1E2134" />
          </TouchableOpacity>
          <Text style={estilos.tituloTopo}>{t("def.titulo")}</Text>
        </View>

        {/* Scroll Body */}
        <ScrollView
          style={estilos.scrollArea}
          contentContainerStyle={estilos.scrollConteudo}
          showsVerticalScrollIndicator={false}>
          {/* 1. BUSINESS PROFILE BANNER CARD */}
          <TouchableOpacity
            style={estilos.cartaoPerfilBanner}
            onPress={() => {
              setTempNome(nomeNegocio);
              setTempTelefone(telefone);
              setTempLocal(localizacao);
              setDialogoPerfilAberto(true);
            }}
            activeOpacity={0.8}>
            <View style={estilos.linhaPerfilInterna}>
              <TouchableOpacity
                style={[
                  estilos.avatarInitialsCircle,
                  !fotoPerfil && estilos.avatarSemFotoDefinicoes,
                ]}
                onPress={async () => {
                  const uri = await escolherFotoPerfil();
                  if (uri) {
                    await definirFotoPerfil(uri);
                    mostrarAlerta("Sucesso", "Foto de perfil carregada com sucesso!");
                  }
                }}
                activeOpacity={0.8}>
                {fotoPerfil ? (
                  <Image
                    source={{ uri: fotoPerfil }}
                    style={estilos.avatarFotoDefinicoes}
                  />
                ) : (
                  <User size={24} color="#64748B" />
                )}
                <View style={estilos.badgeCameraDefinicoes}>
                  <Camera size={11} color="#FFFFFF" />
                </View>
              </TouchableOpacity>

              <View style={{ flex: 1 }}>
                <Text style={estilos.nomeNegocioTexto}>{nomeNegocio}</Text>
                <Text style={estilos.infoNegocioTexto}>
                  {infoLicenca} — {localizacao}
                </Text>
                <Text style={estilos.telefoneNegocioTexto}>
                  {telefone || (fotoPerfil ? "Toque na foto para alterar" : "Toque no ícone para carregar foto")}
                </Text>
              </View>

              <IconeApp nome="editar" tamanho={18} cor="#94A3B8" />
            </View>
          </TouchableOpacity>

          {/* 2. GRUPO: CONTA & SEGURANÇA */}
          <Text style={estilos.rotuloGrupo}>{t("def.contaSeguranca")}</Text>
          <View style={estilos.cartaoGrupo}>
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => {
                setTempPinAtual("");
                setTempNovaSenha("");
                setTempConfirmarSenha("");
                setDialogoSenhaAberto(true);
              }}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#E6F4EA" },
                ]}>
                <IconeApp nome="cadeado" tamanho={20} cor="#006C49" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloItemGrupo}>
                  {t("def.alterarPin")}
                </Text>
                <Text style={estilos.subtituloItemGrupo}>
                  {t("def.alterarPinDesc")}
                </Text>
              </View>
              <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
            </TouchableOpacity>

            <View style={estilos.divisorInterno} />

            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => {
                aoFechar();
                bloquearApp();
              }}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#FEF3F2" },
                ]}>
                <IconeApp nome="cadeado" tamanho={20} cor="#D92D20" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloItemGrupo}>
                  {t("def.bloquearApp")}
                </Text>
                <Text style={estilos.subtituloItemGrupo}>
                  {t("def.bloquearAppDesc")}
                </Text>
              </View>
              <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
            </TouchableOpacity>

            <View style={estilos.divisorInterno} />

            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => {
                aoFechar();
                abrirApresentacao();
              }}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#EFF6FF" },
                ]}>
                <IconeApp nome="estrela" tamanho={20} cor="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloItemGrupo}>
                  {t("def.reverBoasVindas")}
                </Text>
                <Text style={estilos.subtituloItemGrupo}>
                  {t("def.reverBoasVindasDesc")}
                </Text>
              </View>
              <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* 3. GRUPO: ASSINATURA (Conectado à Base de Dados) */}
          <Text style={estilos.rotuloGrupo}>ASSINATURA</Text>
          <View style={estilos.cartaoGrupo}>
            <View style={estilos.conteudoAssinatura}>
              <View style={estilos.linhaTopoAssinatura}>
                <View
                  style={[
                    estilos.iconeItemContainer,
                    {
                      backgroundColor:
                        resumoAssinatura.planoAtual.codigo === "PROFISSIONAL" &&
                        resumoAssinatura.assinatura.estado === "ATIVA"
                          ? "#E6F4EA"
                          : "#EEF2F6",
                    },
                  ]}>
                  <IconeApp
                    nome={
                      resumoAssinatura.planoAtual.codigo === "PROFISSIONAL" &&
                      resumoAssinatura.assinatura.estado === "ATIVA"
                        ? "check"
                        : "estrela"
                    }
                    tamanho={20}
                    cor={
                      resumoAssinatura.planoAtual.codigo === "PROFISSIONAL" &&
                      resumoAssinatura.assinatura.estado === "ATIVA"
                        ? "#006C49"
                        : "#4F46E5"
                    }
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      estilos.tituloPlanoTexto,
                      {
                        color:
                          resumoAssinatura.assinatura.estado === "EXPIRADA" ||
                          resumoAssinatura.assinatura.estado === "SUSPENSA"
                            ? "#DC2626"
                            : resumoAssinatura.planoAtual.codigo ===
                                "PROFISSIONAL"
                              ? "#006C49"
                              : "#1E2134",
                      },
                    ]}>
                    {resumoAssinatura.planoAtual.nome} ({resumoAssinatura.assinatura.estado})
                  </Text>
                  <Text style={estilos.subtituloPlanoTexto}>
                    {resumoAssinatura.pedidoAtivo
                      ? `Pedido ${resumoAssinatura.pedidoAtivo.referencia} — ${
                          resumoAssinatura.pedidoAtivo.estado ===
                          "PENDENTE_VERIFICACAO"
                            ? "Pendente de Verificação"
                            : resumoAssinatura.pedidoAtivo.estado === "REJEITADO"
                              ? "Comprovativo Rejeitado"
                              : "Aguardando Comprovativo"
                        }`
                      : resumoAssinatura.planoAtual.codigo === "PROFISSIONAL" &&
                          resumoAssinatura.assinatura.dataExpiracao
                        ? `Válido até ${new Date(
                            resumoAssinatura.assinatura.dataExpiracao
                          ).toLocaleDateString("pt-PT")}`
                        : "0 Kz / Sempre — Plano Essencial Ativo"}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  estilos.botaoGerirPlano,
                  {
                    backgroundColor:
                      resumoAssinatura.planoAtual.codigo === "PROFISSIONAL"
                        ? "#4F46E5"
                        : "#006C49",
                  },
                ]}
                onPress={() => navegarPara("SUBSCRICAO")}
                activeOpacity={0.85}>
                <IconeApp
                  nome={
                    resumoAssinatura.planoAtual.codigo === "PROFISSIONAL"
                      ? "editar"
                      : "estrela"
                  }
                  tamanho={18}
                  cor="#FFFFFF"
                />
                <Text style={estilos.textoBotaoGerirPlano}>
                  {resumoAssinatura.planoAtual.codigo === "PROFISSIONAL"
                    ? "Gerir Assinatura e Pagamentos"
                    : "Fazer Upgrade para Profissional (4 990 Kz/mês)"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 4. GRUPO: GESTÃO DE NEGÓCIO */}
          <Text style={estilos.rotuloGrupo}>GESTÃO DE NEGÓCIO</Text>
          <View style={estilos.cartaoGrupo}>
            {/* Gerir Estabelecimento / Multiutilizador */}
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => {
                if (!exigirFuncionalidadePro("MULTIUTILIZADOR")) return;
                setDialogoEstabelecimentosAberto(true);
              }}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#FFF3E0" },
                ]}>
                <IconeApp nome="loja" tamanho={20} cor="#EF6C00" />
              </View>
              <Text style={estilos.tituloItemGrupo}>
                Multiutilizador & Locais{" "}
                {!temFuncionalidade("MULTIUTILIZADOR") ? "👑 PRO" : ""}
              </Text>
              <View style={estilos.linhaValorDireita}>
                <Text style={estilos.textoValorInfo}>
                  {estabelecimentos.length} locais
                </Text>
                <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
              </View>
            </TouchableOpacity>

            <View style={estilos.divisorInterno} />

            {/* Fornecedores */}
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => navegarPara("FORNECEDORES")}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#EDE7F6" },
                ]}>
                <IconeApp nome="camiao" tamanho={20} cor="#5E35B1" />
              </View>
              <Text style={estilos.tituloItemGrupo}>Fornecedores</Text>
              <View style={estilos.linhaValorDireita}>
                <Text style={estilos.textoValorInfo}>
                  {listaFornecedores
                    ? `${listaFornecedores.length} reg.`
                    : "0 reg."}
                </Text>
                <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
              </View>
            </TouchableOpacity>

            <View style={estilos.divisorInterno} />

            {/* Meta de Vendas Diária */}
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => {
                setTempMeta(metaDiaria > 0 ? String(metaDiaria) : "");
                setDialogoMetaAberto(true);
              }}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#E8F5E9" },
                ]}>
                <IconeApp nome="alvo" tamanho={20} cor="#2E7D32" />
              </View>
              <Text style={estilos.tituloItemGrupo}>Meta de Vendas Diária</Text>
              <View style={estilos.linhaValorDireita}>
                <Text style={estilos.textoValorMeta}>
                  {metaDiaria > 0 ? formatarKwanza(metaDiaria) : "00 · Definir meta"}
                </Text>
                <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
              </View>
            </TouchableOpacity>

            <View style={estilos.divisorInterno} />

            {/* Backup na Nuvem em Tempo Real (Exclusivo Plano Profissional) */}
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={async () => {
                if (!exigirFuncionalidadePro("BACKUP_NUVEM_TEMPO_REAL")) return;
                const executarSync = async () => {
                  await sincronizarComServidor();
                  mostrarAlerta(
                    "Sucesso",
                    "Backup na nuvem em tempo real concluído!",
                  );
                };
                if (Platform.OS === "web" && typeof window !== "undefined") {
                  if (
                    window.confirm(
                      "Deseja sincronizar e efetuar o backup na nuvem agora?",
                    )
                  ) {
                    await executarSync();
                  }
                  return;
                }
                Alert.alert(
                  "Backup na Nuvem",
                  "Deseja sincronizar e atualizar o backup da loja na nuvem?",
                  [
                    { text: "Cancelar", style: "cancel" },
                    { text: "Sincronizar", onPress: executarSync },
                  ],
                );
              }}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#FFEBEE" },
                ]}>
                <IconeApp nome="caixa" tamanho={20} cor="#C62828" />
              </View>
              <Text style={estilos.tituloItemGrupo}>
                {t("def.sincronizar")}{" "}
                {!temFuncionalidade("BACKUP_NUVEM_TEMPO_REAL") ? "👑 PRO" : ""}
              </Text>
              <IconeApp nome="recarregar" tamanho={18} cor="#C62828" />
            </TouchableOpacity>
          </View>

          {/* 5. GRUPO: APARÊNCIA */}
          <Text style={estilos.rotuloGrupo}>APARÊNCIA</Text>
          <View style={estilos.cartaoGrupo}>
            <View style={estilos.itemGrupoLinha}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#EFF6FF" },
                ]}>
                <IconeApp nome="lua" tamanho={20} cor="#2563EB" />
              </View>
              <Text style={estilos.tituloItemGrupo}>Modo Noturno</Text>
              <Switch
                value={modoEscuro}
                onValueChange={(val) => {
                  setModoEscuro(val);
                  if (seguirSistema) setSeguirSistema(false);
                }}
                trackColor={{ false: "#CBD5E1", true: "#006C49" }}
              />
            </View>

            <View style={estilos.divisorInterno} />

            <View style={estilos.itemGrupoLinha}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#F0FDFA" },
                ]}>
                <IconeApp nome="engrenagem" tamanho={20} cor="#0D9488" />
              </View>
              <Text style={estilos.tituloItemGrupo}>Seguir Sistema</Text>
              <Switch
                value={seguirSistema}
                onValueChange={setSeguirSistema}
                trackColor={{ false: "#CBD5E1", true: "#006C49" }}
              />
            </View>
          </View>

          {/* 6. GRUPO: IDIOMA */}
          <Text style={estilos.rotuloGrupo}>{t("def.idioma")}</Text>
          <View style={estilos.cartaoGrupo}>
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => mudarIdioma("pt")}
              activeOpacity={0.7}>
              <View style={{ marginRight: 12 }}>
                <BandeiraPais codigo="AO" />
              </View>
              <Text style={estilos.tituloItemGrupo}>Português</Text>
              {idioma === "pt" && (
                <IconeApp nome="check" tamanho={20} cor="#006C49" />
              )}
            </TouchableOpacity>

            <View style={estilos.divisorInterno} />

            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => mudarIdioma("fr")}
              activeOpacity={0.7}>
              <View style={{ marginRight: 12 }}>
                <BandeiraPais codigo="FR" />
              </View>
              <Text style={estilos.tituloItemGrupo}>Français</Text>
              {idioma === "fr" && (
                <IconeApp nome="check" tamanho={20} cor="#006C49" />
              )}
            </TouchableOpacity>

            <View style={estilos.divisorInterno} />

            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => mudarIdioma("en")}
              activeOpacity={0.7}>
              <View style={{ marginRight: 12 }}>
                <BandeiraPais codigo="GB" />
              </View>
              <Text style={estilos.tituloItemGrupo}>English</Text>
              {idioma === "en" && (
                <IconeApp nome="check" tamanho={20} cor="#006C49" />
              )}
            </TouchableOpacity>
          </View>

          {/* 7. GRUPO: PAGAMENTOS */}
          <Text style={estilos.rotuloGrupo}>PAGAMENTOS</Text>
          <View style={estilos.cartaoGrupo}>
            {/* Multicaixa Express */}
            <View style={estilos.itemGrupoLinha}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#FFF3E0" },
                ]}>
                <IconeApp nome="contactless" tamanho={20} cor="#E65100" />
              </View>
              <Text style={estilos.tituloItemGrupo}>Multicaixa Express</Text>
              <View style={estilos.badgeActivoPill}>
                <Text style={estilos.textoBadgeActivo}>Activo</Text>
              </View>
            </View>

            <View style={estilos.divisorInterno} />

            {/* Transferência Bancária */}
            <View style={estilos.itemGrupoLinha}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#E1F5FE" },
                ]}>
                <IconeApp nome="banco" tamanho={20} cor="#0288D1" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloItemGrupo}>
                  Transferência Bancária
                </Text>
                <Text style={estilos.subtituloItemGrupo}>
                  {iban
                    ? `${nomeBanco} — ${iban.slice(0, 15)}...`
                    : "Adicione os dados bancários da sua loja"}
                </Text>
              </View>
              <TouchableOpacity
                style={estilos.botaoConfigurarBanco}
                onPress={() => {
                  setTempBanco(nomeBanco);
                  setTempIban(iban);
                  setTempTitular(titularConta);
                  setDialogoBancoAberto(true);
                }}
                activeOpacity={0.8}>
                <Text style={estilos.textoConfigurarBanco}>Configurar</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 8. GRUPO: SUPORTE */}
          <Text style={estilos.rotuloGrupo}>SUPORTE</Text>
          <View style={estilos.cartaoGrupo}>
            {/* Apoio ao Cliente */}
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={aoAbrirSuporte}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#E8F5E9" },
                ]}>
                <IconeApp nome="auscultadores" tamanho={20} cor="#2E7D32" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloItemGrupo}>Apoio ao Cliente</Text>
                <Text style={estilos.subtituloItemGrupo}>
                  WhatsApp • E-mail • Telefone
                </Text>
              </View>
              <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
            </TouchableOpacity>

            {/* 3 Quick Action Contact Buttons */}
            <View style={estilos.linhaBotoesRapidosContacto}>
              {/* WhatsApp */}
              <TouchableOpacity
                style={[
                  estilos.botaoContactoRapido,
                  { backgroundColor: "#DCFCE7", borderColor: "#86EFAC" },
                ]}
                onPress={abrirWhatsApp}
                activeOpacity={0.8}>
                <IconeApp nome="whatsapp" tamanho={18} cor="#006C49" />
                <Text
                  style={[estilos.textoContactoRapido, { color: "#15803D" }]}>
                  WhatsApp
                </Text>
              </TouchableOpacity>

              {/* E-mail */}
              <TouchableOpacity
                style={[
                  estilos.botaoContactoRapido,
                  { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
                ]}
                onPress={abrirEmail}
                activeOpacity={0.8}>
                <IconeApp nome="email" tamanho={18} cor="#2563EB" />
                <Text
                  style={[estilos.textoContactoRapido, { color: "#1D4ED8" }]}>
                  E-mail
                </Text>
              </TouchableOpacity>

              {/* Telefone */}
              <TouchableOpacity
                style={[
                  estilos.botaoContactoRapido,
                  { backgroundColor: "#F0FDF4", borderColor: "#99F6E4" },
                ]}
                onPress={abrirTelefone}
                activeOpacity={0.8}>
                <IconeApp nome="telefone" tamanho={18} cor="#0F766E" />
                <Text
                  style={[estilos.textoContactoRapido, { color: "#0F766E" }]}>
                  Telefone
                </Text>
              </TouchableOpacity>
            </View>

            <View style={estilos.divisorInterno} />

            {/* Sobre o +Kandonga */}
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={() => setDialogoSobreAberto(true)}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#FBE9E7" },
                ]}>
                <IconeApp nome="info" tamanho={20} cor="#7C2D12" />
              </View>
              <Text style={estilos.tituloItemGrupo}>Sobre o +Kandonga</Text>
              <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
            </TouchableOpacity>

            <View style={estilos.divisorInterno} />

            {/* Política de Privacidade */}
            <TouchableOpacity
              style={estilos.itemGrupoLinha}
              onPress={aoAbrirPrivacidade}
              activeOpacity={0.7}>
              <View
                style={[
                  estilos.iconeItemContainer,
                  { backgroundColor: "#EDE7F6" },
                ]}>
                <IconeApp nome="escudo" tamanho={20} cor="#5E35B1" />
              </View>
              <Text style={estilos.tituloItemGrupo}>
                Política de Privacidade
              </Text>
              <IconeApp nome="seta-direita" tamanho={18} cor="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* 9. BOTÃO DE LOGOUT */}
          <TouchableOpacity
            style={estilos.botaoLogout}
            onPress={confirmarLogout}
            activeOpacity={0.85}>
            <IconeApp nome="sair" tamanho={20} cor="#DC2626" />
            <Text style={estilos.textoLogout}>Terminar Sessão</Text>
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </SafeAreaView>

      {/* DIÁLOGO A: EDITAR PERFIL */}
      <Modal
        visible={dialogoPerfilAberto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDialogoPerfilAberto(false)}>
        <View style={estilos.fundoMascaraDialogo}>
          <View style={estilos.janelaDialogoEdicao}>
            <Text style={estilos.tituloDialogo}>Editar Perfil do Negócio</Text>

            <View style={estilos.linhaAcoesFotoDialogo}>
              <TouchableOpacity
                style={estilos.botaoFotoDialogo}
                onPress={async () => {
                  const uri = await escolherFotoPerfil();
                  if (uri) {
                    await definirFotoPerfil(uri);
                    mostrarAlerta("Sucesso", "Foto de perfil atualizada!");
                  }
                }}
                activeOpacity={0.8}>
                <Camera size={16} color="#006C49" />
                <Text style={estilos.textoBotaoFotoDialogo}>
                  {fotoPerfil ? t("perfil.alterarFoto") : t("perfil.carregarFoto")}
                </Text>
              </TouchableOpacity>

              {fotoPerfil && (
                <TouchableOpacity
                  style={estilos.botaoRemoverFotoDialogo}
                  onPress={async () => {
                    await definirFotoPerfil(null);
                    mostrarAlerta("Foto removida", "Ficou sem foto de perfil.");
                  }}
                  activeOpacity={0.8}>
                  <Text style={estilos.textoRemoverFotoDialogo}>
                    {t("perfil.removerFoto")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>Nome do Negócio</Text>
              <TextInput
                style={estilos.inputDialogo}
                value={tempNome}
                onChangeText={setTempNome}
                placeholder="Ex: Mercearia Central"
              />
            </View>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>Telefone</Text>
              <TextInput
                style={estilos.inputDialogo}
                value={tempTelefone}
                onChangeText={setTempTelefone}
                placeholder="+244 923 000 000"
              />
            </View>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>Localização</Text>
              <TextInput
                style={estilos.inputDialogo}
                value={tempLocal}
                onChangeText={setTempLocal}
                placeholder="Luanda, Angola"
              />
            </View>

            <View style={estilos.linhaBotoesDialogo}>
              <TouchableOpacity
                style={estilos.botaoCancelarDialogo}
                onPress={() => setDialogoPerfilAberto(false)}>
                <Text style={estilos.textoCancelarDialogo}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={estilos.botaoSalvarDialogo}
                onPress={async () => {
                  const novoNome = tempNome.trim() || nomeNegocio;
                  const novoTel = tempTelefone.trim();
                  const novoLocal = tempLocal.trim() || localizacao;
                  setNomeNegocio(novoNome);
                  setTelefone(novoTel);
                  setLocalizacao(novoLocal);
                  try {
                    await AsyncStorage.setItem(
                      CHAVE_PERFIL_NEGOCIO,
                      JSON.stringify({
                        nome: novoNome,
                        telefone: novoTel,
                        localizacao: novoLocal,
                      }),
                    );
                  } catch {}
                  setDialogoPerfilAberto(false);
                  mostrarAlerta("Sucesso", "Perfil atualizado com sucesso!");
                }}>
                <Text style={estilos.textoSalvarDialogo}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* DIÁLOGO B: ALTERAR SENHA / PIN */}
      <Modal
        visible={dialogoSenhaAberto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDialogoSenhaAberto(false)}>
        <View style={estilos.fundoMascaraDialogo}>
          <View style={estilos.janelaDialogoEdicao}>
            <Text style={estilos.tituloDialogo}>Alterar Código PIN</Text>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>
                PIN Atual (6 dígitos)
              </Text>
              <TextInput
                style={estilos.inputDialogo}
                secureTextEntry
                keyboardType="numeric"
                maxLength={6}
                value={tempPinAtual}
                onChangeText={setTempPinAtual}
                placeholder="Introduza o PIN atual"
              />
            </View>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>
                Novo PIN (6 dígitos)
              </Text>
              <TextInput
                style={estilos.inputDialogo}
                secureTextEntry
                keyboardType="numeric"
                maxLength={6}
                value={tempNovaSenha}
                onChangeText={setTempNovaSenha}
                placeholder="Ex: 123456"
              />
            </View>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>Confirmar Novo PIN</Text>
              <TextInput
                style={estilos.inputDialogo}
                secureTextEntry
                keyboardType="numeric"
                maxLength={6}
                value={tempConfirmarSenha}
                onChangeText={setTempConfirmarSenha}
                placeholder="Repita o novo PIN"
              />
            </View>

            <View style={estilos.linhaBotoesDialogo}>
              <TouchableOpacity
                style={estilos.botaoCancelarDialogo}
                onPress={() => setDialogoSenhaAberto(false)}>
                <Text style={estilos.textoCancelarDialogo}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={estilos.botaoSalvarDialogo}
                onPress={async () => {
                  if (
                    tempNovaSenha.length !== 6 ||
                    !/^\d+$/.test(tempNovaSenha)
                  ) {
                    mostrarAlerta(
                      "Erro",
                      "O novo PIN deve ter exatamente 6 dígitos numéricos.",
                    );
                    return;
                  }
                  if (tempNovaSenha !== tempConfirmarSenha) {
                    mostrarAlerta("Erro", "Os novos PINs não coincidem.");
                    return;
                  }
                  const ok = await alterarPin(tempPinAtual, tempNovaSenha);
                  if (!ok) {
                    mostrarAlerta("Erro", "O PIN atual está incorreto.");
                    return;
                  }
                  setDialogoSenhaAberto(false);
                  mostrarAlerta(
                    "Sucesso",
                    "Código PIN atualizado com sucesso!",
                  );
                }}>
                <Text style={estilos.textoSalvarDialogo}>Atualizar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* DIÁLOGO C: META DIÁRIA */}
      <Modal
        visible={dialogoMetaAberto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDialogoMetaAberto(false)}>
        <View style={estilos.fundoMascaraDialogo}>
          <View style={estilos.janelaDialogoEdicao}>
            <Text style={estilos.tituloDialogo}>Meta de Vendas Diária</Text>
            <Text style={estilos.descricaoDialogo}>
              Defina o valor diário pretendido para motivar o rendimento da
              equipa.
            </Text>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>Meta Diária (Kz)</Text>
              <TextInput
                style={estilos.inputDialogo}
                keyboardType="numeric"
                value={tempMeta}
                onChangeText={setTempMeta}
                placeholder="150000"
              />
            </View>

            <View style={estilos.linhaBotoesDialogo}>
              <TouchableOpacity
                style={estilos.botaoCancelarDialogo}
                onPress={() => setDialogoMetaAberto(false)}>
                <Text style={estilos.textoCancelarDialogo}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={estilos.botaoSalvarDialogo}
                onPress={async () => {
                  const val = parseFloat(tempMeta);
                  if (!isNaN(val) && val > 0) {
                    await definirMetaDiaria(val);
                    setDialogoMetaAberto(false);
                    mostrarAlerta("Sucesso", "Meta diária configurada!");
                  } else {
                    mostrarAlerta(
                      "Erro",
                      "Introduza um valor numérico válido maior que zero.",
                    );
                  }
                }}>
                <Text style={estilos.textoSalvarDialogo}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* DIÁLOGO D: CONFIGURAR CONTA BANCÁRIA */}
      <Modal
        visible={dialogoBancoAberto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDialogoBancoAberto(false)}>
        <View style={estilos.fundoMascaraDialogo}>
          <View style={estilos.janelaDialogoEdicao}>
            <Text style={estilos.tituloDialogo}>Configurar Conta Bancária</Text>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>Nome do Banco</Text>
              <TextInput
                style={estilos.inputDialogo}
                value={tempBanco}
                onChangeText={setTempBanco}
                placeholder="Ex: Banco BFA / BAI"
              />
            </View>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>IBAN</Text>
              <TextInput
                style={estilos.inputDialogo}
                value={tempIban}
                onChangeText={setTempIban}
                placeholder="AO06.0040..."
              />
            </View>

            <View style={estilos.campoDialogoContainer}>
              <Text style={estilos.rotuloCampoDialogo}>Titular da Conta</Text>
              <TextInput
                style={estilos.inputDialogo}
                value={tempTitular}
                onChangeText={setTempTitular}
                placeholder="Nome da empresa ou titular"
              />
            </View>

            <View style={estilos.linhaBotoesDialogo}>
              <TouchableOpacity
                style={estilos.botaoCancelarDialogo}
                onPress={() => setDialogoBancoAberto(false)}>
                <Text style={estilos.textoCancelarDialogo}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={estilos.botaoSalvarDialogo}
                onPress={async () => {
                  const b = tempBanco.trim();
                  const i = tempIban.trim();
                  const tTitular = tempTitular.trim();
                  if (b) setNomeBanco(b);
                  if (i) setIban(i);
                  if (tTitular) setTitularConta(tTitular);
                  try {
                    await AsyncStorage.setItem(
                      CHAVE_DADOS_BANCO,
                      JSON.stringify({
                        nomeBanco: b || nomeBanco,
                        iban: i || iban,
                        titularConta: tTitular || titularConta,
                      }),
                    );
                  } catch {}
                  setDialogoBancoAberto(false);
                  mostrarAlerta(
                    "Sucesso",
                    "Dados bancários atualizados com sucesso!",
                  );
                }}>
                <Text style={estilos.textoSalvarDialogo}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* DIÁLOGO E: GERIR ESTABELECIMENTOS */}
      <Modal
        visible={dialogoEstabelecimentosAberto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDialogoEstabelecimentosAberto(false)}>
        <View style={estilos.fundoMascaraDialogo}>
          <View style={estilos.janelaDialogoEdicao}>
            <Text style={estilos.tituloDialogo}>Locais e Estabelecimentos</Text>

            <ScrollView style={{ maxHeight: 200, marginVertical: 8 }}>
              {estabelecimentos.map((loc, i) => (
                <View key={i} style={estilos.itemEstabelecimentoLinha}>
                  <Text style={estilos.textoLocal}>{loc}</Text>
                </View>
              ))}
            </ScrollView>

            <View style={estilos.campoDialogoContainer}>
              <TextInput
                style={estilos.inputDialogo}
                value={tempNovoLocal}
                onChangeText={setTempNovoLocal}
                placeholder="Adicionar novo local/filial"
              />
            </View>

            <View style={estilos.linhaBotoesDialogo}>
              <TouchableOpacity
                style={estilos.botaoCancelarDialogo}
                onPress={() => setDialogoEstabelecimentosAberto(false)}>
                <Text style={estilos.textoCancelarDialogo}>Fechar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={estilos.botaoSalvarDialogo}
                onPress={async () => {
                  if (tempNovoLocal.trim()) {
                    const novaLista = [
                      ...estabelecimentos,
                      tempNovoLocal.trim(),
                    ];
                    setEstabelecimentos(novaLista);
                    setTempNovoLocal("");
                    try {
                      await AsyncStorage.setItem(
                        CHAVE_ESTABELECIMENTOS,
                        JSON.stringify(novaLista),
                      );
                    } catch {}
                  }
                }}>
                <Text style={estilos.textoSalvarDialogo}>+ Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* DIÁLOGO F: SOBRE O +KANDONGA */}
      <Modal
        visible={dialogoSobreAberto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDialogoSobreAberto(false)}>
        <View style={estilos.fundoMascaraDialogo}>
          <View style={estilos.janelaDialogoEdicao}>
            <Text style={estilos.tituloDialogo}>+Kandonga Stock</Text>
            <Text style={estilos.descricaoDialogo}>
              Versão 2.4.0 — Gestão Comercial Inteligente para Mercearias,
              Cantinas e Armazéns em Angola e PALOP.
            </Text>
            <Text style={[estilos.descricaoDialogo, { marginTop: 8 }]}>
              Desenvolvido por Weza Labs. Todos os direitos reservados.
            </Text>

            <TouchableOpacity
              style={[
                estilos.botaoSalvarDialogo,
                { alignSelf: "stretch", marginTop: 16 },
              ]}
              onPress={() => setDialogoSobreAberto(false)}>
              <Text style={estilos.textoSalvarDialogo}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  ecraPrincipal: {
    flex: 1,
    backgroundColor: "#F8F9FE",
  },
  cabecalhoTopo: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EAEBFF",
  },
  botaoVoltar: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  tituloTopo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1E2134",
    marginLeft: 8,
  },
  scrollArea: {
    flex: 1,
  },
  scrollConteudo: {
    padding: 16,
    gap: 16,
  },
  cartaoPerfilBanner: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
  },
  linhaPerfilInterna: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatarInitialsCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    borderWidth: 1.5,
    borderColor: "rgba(0, 108, 73, 0.25)",
  },
  avatarSemFotoDefinicoes: {
    borderStyle: "dashed",
    borderColor: "#94A3B8",
  },
  avatarFotoDefinicoes: {
    width: "100%",
    height: "100%",
    borderRadius: 28,
  },
  badgeCameraDefinicoes: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#006C49",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  linhaAcoesFotoDialogo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  botaoFotoDialogo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#E6F4EA",
    paddingVertical: 10,
    borderRadius: 10,
  },
  textoBotaoFotoDialogo: {
    fontSize: 13,
    fontWeight: "700",
    color: "#006C49",
  },
  botaoRemoverFotoDialogo: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#FEF2F2",
  },
  textoRemoverFotoDialogo: {
    fontSize: 12,
    fontWeight: "700",
    color: "#DC2626",
  },
  textoAvatarInitials: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0284C7",
  },
  nomeNegocioTexto: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1E2134",
  },
  infoNegocioTexto: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  telefoneNegocioTexto: {
    fontSize: 11,
    color: "#0284C7",
    fontWeight: "600",
    marginTop: 2,
  },
  rotuloGrupo: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#64748B",
    letterSpacing: 1,
    marginTop: 6,
    marginLeft: 4,
  },
  cartaoGrupo: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  itemGrupoLinha: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  iconeItemContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  tituloItemGrupo: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E2134",
    flex: 1,
  },
  subtituloItemGrupo: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  divisorInterno: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginLeft: 64,
  },
  linhaValorDireita: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  textoValorInfo: {
    fontSize: 12,
    color: "#64748B",
  },
  textoValorMeta: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#006C49",
  },
  // Assinatura
  conteudoAssinatura: {
    padding: 16,
  },
  linhaTopoAssinatura: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  tituloPlanoTexto: {
    fontSize: 15,
    fontWeight: "bold",
  },
  subtituloPlanoTexto: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  botaoGerirPlano: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    height: 44,
    borderRadius: 100,
    marginTop: 16,
  },
  textoBotaoGerirPlano: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  linkDevSimulacao: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    textAlign: "center",
  },
  badgeActivoPill: {
    backgroundColor: "#E6F4EA",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 100,
  },
  textoBadgeActivo: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#137333",
  },
  botaoConfigurarBanco: {
    backgroundColor: "#EDE7F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
  },
  textoConfigurarBanco: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#5E35B1",
  },
  // Contactos
  linhaBotoesRapidosContacto: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  botaoContactoRapido: {
    flex: 1,
    height: 42,
    borderRadius: 100,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  textoContactoRapido: {
    fontSize: 12,
    fontWeight: "bold",
  },
  botaoLogout: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    height: 54,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
    marginTop: 4,
  },
  textoLogout: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#DC2626",
  },
  // Sub-diálogos
  fundoMascaraDialogo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  janelaDialogoEdicao: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  tituloDialogo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E2134",
  },
  descricaoDialogo: {
    fontSize: 13,
    color: "#64748B",
  },
  campoDialogoContainer: {
    gap: 6,
  },
  rotuloCampoDialogo: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#64748B",
  },
  inputDialogo: {
    height: 48,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 16,
    fontSize: 14,
    color: "#1E2134",
  },
  linhaBotoesDialogo: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 6,
  },
  botaoCancelarDialogo: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
  },
  textoCancelarDialogo: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#64748B",
  },
  botaoSalvarDialogo: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 100,
    backgroundColor: "#006C49",
    alignItems: "center",
  },
  textoSalvarDialogo: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  itemEstabelecimentoLinha: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  textoLocal: {
    fontSize: 13,
    color: "#1E2134",
    fontWeight: "500",
  },
});
