/** @format */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { AppState, AppStateStatus, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Produto,
  Venda,
  Fiado,
  Fornecedor,
  AbaNavegacao,
  CodigoFuncionalidade,
  EstadoAssinaturaResumo,
} from "../tipos/Modelos";
// NOTA: os dados de demonstração (DadosIniciais) deixaram de alimentar o estado.
// Uma conta nova tem de começar vazia, não com o stock de outra loja.
import { ProductMobileService } from "../services/product.mobile.service";
import { SaleMobileService } from "../services/sale.mobile.service";
import { FiadoMobileService } from "../services/fiado.mobile.service";
import { FornecedorMobileService } from "../services/fornecedor.mobile.service";
import { AssinaturaMobileService } from "../services/assinatura.mobile.service";
import {
  RESUMO_ASSINATURA_PADRAO_ESSENCIAL,
  verificarPermissaoFuncionalidade,
} from "../constantes/PermissoesPlano";
import { ApiClient } from "../services/api.client";
import { StorageService } from "../services/storage.service";
import {
  CACHE_PREFIXOS,
  chaveCache,
  guardarListaLocal,
  lerListaLocal,
  limparCacheListas,
} from "../services/cacheLoja";

/* ---------------------------------------------------------------------------
 * Fluxo de arranque da aplicação
 *
 *   ABERTURA  →  (1ª vez?) APRESENTACAO  →  ENTRADA (Login | Cadastro)
 *                                              ↓
 *                                            PIN
 *                                              ↓
 *                                            APP
 *
 * Quem já tem sessão guardada salta a APRESENTACAO e a ENTRADA, indo directo ao PIN.
 * ------------------------------------------------------------------------- */

/** Fase actual do arranque da aplicação. */
export type FaseAbertura =
  | "ABERTURA"
  | "APRESENTACAO"
  | "ENTRADA"
  | "PIN"
  | "APP";

/** Qual dos ecrãs de entrada está visível. */
export type EcraEntrada = "LOGIN" | "CADASTRO";

/** Chaves de armazenamento local da sessão. */
const CHAVE_TOKEN = "kandonga_user_token"; // legado (AsyncStorage)
const CHAVE_PIN = "kandonga_user_pin";
const CHAVE_ONBOARDING = "kandonga_onboarding_visto";
const CHAVE_EMAIL = "kandonga_user_email";
const CHAVE_NOME = "kandonga_user_nome";
const CHAVE_NOME_LOJA = "kandonga_nome_loja";
const CHAVE_META_DIARIA = "kandonga_meta_diaria";
const CHAVE_CONTA_LOCAL_PREFIXO = "@kandonga_conta_local:";

/** Gera uma assinatura local determinística para permitir login offline em contas já autenticadas neste dispositivo. */
function gerarAssinaturaLocal(email: string, palavraPasse: string): string {
  const texto = `${email.trim().toLowerCase()}::${palavraPasse}::kandonga-offline-v1`;
  let hash = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `k_${(hash >>> 0).toString(16)}`;
}

interface ContextoAplicacaoTipo {
  abaAtiva: AbaNavegacao;
  mudarAba: (novaAba: AbaNavegacao) => void;
  modoOnline: boolean;
  alternarModoConexao: () => void;
  sincronizarComServidor: () => Promise<void>;
  aCarregar: boolean;
  metaDiaria: number;
  definirMetaDiaria: (valor: number) => Promise<void>;

  // Sistema de Planos, Assinaturas e Permissões
  resumoAssinatura: EstadoAssinaturaResumo;
  atualizarEstadoAssinatura: () => Promise<void>;
  temFuncionalidade: (codigo: CodigoFuncionalidade) => boolean;
  exigirFuncionalidadePro: (codigo: CodigoFuncionalidade) => boolean;

  listaProdutos: Produto[];
  listaVendas: Venda[];
  listaFiados: Fiado[];
  listaFornecedores: Fornecedor[];

  // Ações de Fornecedor
  adicionarFornecedor: (dados: Omit<Fornecedor, "id">) => Promise<void>;
  removerFornecedor: (id: string) => Promise<void>;

  // Ações de Venda
  registarNovaVenda: (dados: {
    produtoId: string;
    quantidade: number;
    metodoPagamento: Venda["metodoPagamento"];
    nomeCliente?: string;
  }) => Promise<boolean>;
  finalizarVendaCarrinho: (dados: {
    itens: Array<{ produto: Produto; quantidade: number }>;
    metodoPagamento: Venda["metodoPagamento"];
    nomeCliente?: string;
    telefoneCliente?: string;
  }) => Promise<boolean>;

  // Ações de Produto
  adicionarNovoProduto: (dados: Omit<Produto, "id">) => Promise<void>;
  atualizarProduto: (produtoAtualizado: Produto) => Promise<void>;
  eliminarProduto: (produtoId: string) => Promise<void>;

  // Ações de Fiado
  registarNovoFiado: (dados: {
    nomeCliente: string;
    telefoneCliente?: string;
    valor: number;
    dataVencimento: string;
    observacoes?: string;
  }) => Promise<void>;
  liquidarFiado: (fiadoId: string, valorPago: number) => Promise<void>;

  // Modais globais
  modalNovaVendaAberto: boolean;
  abrirModalNovaVenda: () => void;
  fecharModalNovaVenda: () => void;

  modalNovoProdutoAberto: boolean;
  abrirModalNovoProduto: () => void;
  fecharModalNovoProduto: () => void;

  modalNovoFiadoAberto: boolean;
  abrirModalNovoFiado: () => void;
  fecharModalNovoFiado: () => void;

  modalDefinicoesAberto: boolean;
  abrirModalDefinicoes: () => void;
  fecharModalDefinicoes: () => void;

  modalSuporteAberto: boolean;
  abrirModalSuporte: () => void;
  fecharModalSuporte: () => void;

  modalPrivacidadeAberto: boolean;
  abrirModalPrivacidade: () => void;
  fecharModalPrivacidade: () => void;

  modalNotificacoesAberto: boolean;
  abrirModalNotificacoes: () => void;
  fecharModalNotificacoes: () => void;

  modalDefinirMetaAberto: boolean;
  abrirModalDefinirMeta: () => void;
  fecharModalDefinirMeta: () => void;

  // Estado de Bloqueio & Segurança (PIN)
  estaBloqueado: boolean;
  pinCode: string;
  perfilUtilizador: "administrador" | "vendedor";
  desbloquearApp: (pin: string) => Promise<boolean>;
  bloquearApp: () => void;
  definirPerfilUtilizador: (perfil: "administrador" | "vendedor") => void;
  alterarPin: (pinAtual: string, novoPin: string) => Promise<boolean>;

  vendaSelecionadaDetalhe: Venda | null;
  abrirDetalhesVenda: (venda: Venda) => void;
  fecharDetalhesVenda: () => void;

  funcionalidadeBloqueadaModal: CodigoFuncionalidade | null;
  abrirModalUpgradePlano: (codigo: CodigoFuncionalidade) => void;
  fecharModalUpgradePlano: () => void;

  /* ------------------------------------------------------------------ */
  /* Fluxo de arranque: Abertura → Apresentação → Login/Cadastro → PIN   */
  /* ------------------------------------------------------------------ */
  fase: FaseAbertura;
  ecraEntrada: EcraEntrada;
  verificandoRegisto: boolean;
  onboardingConcluido: boolean;
  /** Nome do dono da conta (vem do login). Antes estava fixo como "Weza". */
  nomeUtilizador: string;
  /** Nome da loja registada. */
  nomeLoja: string;
  /** URI (ou base64) da foto de perfil definida pelo cliente. Fica null se não tiver definido. */
  fotoPerfil: string | null;
  definirFotoPerfil: (uri: string | null) => Promise<void>;

  /** Avança da tela de abertura para a apresentação ou directamente para o PIN/Login. */
  avancarAposAbertura: () => void;
  /** Marca a apresentação como vista e segue para a entrada (Login/Cadastro). */
  concluirApresentacao: () => void;
  /** Reabre a tela de apresentação (boas-vindas). */
  abrirApresentacao: () => void;
  /** Troca entre os ecrãs de Login e Cadastro. */
  abrirEcraLogin: () => void;
  abrirEcraCadastro: () => void;
  /** Faz login com email + palavra-passe e segue para o ecrã do PIN. */
  iniciarSessao: (email: string, palavraPasse: string) => Promise<boolean>;
  /** Limpa a sessão local e volta ao ecrã de Login. */
  terminarSessao: () => Promise<void>;

  registarNovaLojaAPI: (dados: {
    nomeLoja: string;
    nomeProprietario: string;
    telefone: string;
    email: string;
    palavraPasse: string;
    pin: string;
  }) => Promise<boolean>;
}

/* ---------------------------------------------------------------------------
 * DIVISÃO DO CONTEXTO (performance)
 *
 * Antes: um único contexto com ~50 campos. Qualquer alteração (abrir um modal,
 * mudar de aba, escrever num campo) re-renderizava os 23 consumidores.
 *
 * Agora: três contextos independentes. Um ecrã que só precisa dos produtos
 * deixa de re-renderizar quando muda o PIN, e vice-versa.
 *
 * `useStock()` continua disponível e junta os três — nenhum ecrã existente
 * precisou de mudar. Os ecrãs mais pesados usam os hooks granulares.
 * ------------------------------------------------------------------------- */

/** Estado dos dados do negócio (produtos, vendas, fiados, fornecedores). */
export type ContextoDadosTipo = Pick<
  ContextoAplicacaoTipo,
  | "modoOnline"
  | "aCarregar"
  | "metaDiaria"
  | "definirMetaDiaria"
  | "resumoAssinatura"
  | "atualizarEstadoAssinatura"
  | "temFuncionalidade"
  | "exigirFuncionalidadePro"
  | "listaProdutos"
  | "listaVendas"
  | "listaFiados"
  | "listaFornecedores"
  | "alternarModoConexao"
  | "sincronizarComServidor"
  | "adicionarFornecedor"
  | "removerFornecedor"
  | "registarNovaVenda"
  | "finalizarVendaCarrinho"
  | "adicionarNovoProduto"
  | "atualizarProduto"
  | "eliminarProduto"
  | "registarNovoFiado"
  | "liquidarFiado"
>;

/** Estado da interface (aba activa, modais, perfil). */
export type ContextoUITipo = Pick<
  ContextoAplicacaoTipo,
  | "abaAtiva"
  | "mudarAba"
  | "perfilUtilizador"
  | "definirPerfilUtilizador"
  | "modalNovaVendaAberto"
  | "abrirModalNovaVenda"
  | "fecharModalNovaVenda"
  | "modalNovoProdutoAberto"
  | "abrirModalNovoProduto"
  | "fecharModalNovoProduto"
  | "modalNovoFiadoAberto"
  | "abrirModalNovoFiado"
  | "fecharModalNovoFiado"
  | "modalDefinicoesAberto"
  | "abrirModalDefinicoes"
  | "fecharModalDefinicoes"
  | "modalSuporteAberto"
  | "abrirModalSuporte"
  | "fecharModalSuporte"
  | "modalPrivacidadeAberto"
  | "abrirModalPrivacidade"
  | "fecharModalPrivacidade"
  | "modalNotificacoesAberto"
  | "abrirModalNotificacoes"
  | "fecharModalNotificacoes"
  | "modalDefinirMetaAberto"
  | "abrirModalDefinirMeta"
  | "fecharModalDefinirMeta"
  | "vendaSelecionadaDetalhe"
  | "abrirDetalhesVenda"
  | "fecharDetalhesVenda"
  | "funcionalidadeBloqueadaModal"
  | "abrirModalUpgradePlano"
  | "fecharModalUpgradePlano"
>;

/** Estado de autenticação e do fluxo de arranque. */
export type ContextoAuthTipo = Pick<
  ContextoAplicacaoTipo,
  | "estaBloqueado"
  | "pinCode"
  | "desbloquearApp"
  | "bloquearApp"
  | "alterarPin"
  | "fase"
  | "ecraEntrada"
  | "verificandoRegisto"
  | "onboardingConcluido"
  | "nomeUtilizador"
  | "nomeLoja"
  | "fotoPerfil"
  | "definirFotoPerfil"
  | "avancarAposAbertura"
  | "concluirApresentacao"
  | "abrirApresentacao"
  | "abrirEcraLogin"
  | "abrirEcraCadastro"
  | "iniciarSessao"
  | "terminarSessao"
  | "registarNovaLojaAPI"
>;

const ContextoDados = createContext<ContextoDadosTipo | undefined>(undefined);
const ContextoUI = createContext<ContextoUITipo | undefined>(undefined);
const ContextoAuth = createContext<ContextoAuthTipo | undefined>(undefined);

/** Hook granular: só os dados do negócio. */
export const useDados = () => {
  const contexto = useContext(ContextoDados);
  if (!contexto)
    throw new Error("useDados deve ser utilizado dentro de ProvedorAplicacao");
  return contexto;
};

/** Hook granular: só o estado da interface (abas e modais). */
export const useUI = () => {
  const contexto = useContext(ContextoUI);
  if (!contexto)
    throw new Error("useUI deve ser utilizado dentro de ProvedorAplicacao");
  return contexto;
};

/** Hook granular: só autenticação e fluxo de arranque. */
export const useAuth = () => {
  const contexto = useContext(ContextoAuth);
  if (!contexto)
    throw new Error("useAuth deve ser utilizado dentro de ProvedorAplicacao");
  return contexto;
};

/**
 * Hook de compatibilidade: junta os três contextos.
 *
 * ATENÇÃO: quem usar `useStock()` continua a subscrever aos três contextos,
 * ou seja, re-renderiza com qualquer alteração. Para desempenho, use
 * `useDados()` / `useUI()` / `useAuth()` em vez deste.
 */
export const useStock = () => {
  const dados = useContext(ContextoDados);
  const ui = useContext(ContextoUI);
  const auth = useContext(ContextoAuth);

  if (!dados || !ui || !auth) {
    throw new Error("useStock deve ser utilizado dentro de ProvedorAplicacao");
  }

  return useMemo(() => ({ ...dados, ...ui, ...auth }), [dados, ui, auth]);
};

export const ProvedorAplicacao: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [abaAtiva, setAbaAtiva] = useState<AbaNavegacao>("INICIO");
  const [modoOnline, setModoOnline] = useState<boolean>(false);
  const [aCarregar, setACarregar] = useState<boolean>(true);
  // Meta diária começa em 0 (não definida) até o cliente configurar explicitamente
  const [metaDiaria, setMetaDiaria] = useState<number>(0);

  // Segurança e Bloqueio PIN
  const [estaBloqueado, setEstaBloqueado] = useState<boolean>(true);
  const [pinCode, setPinCode] = useState<string>("123456");
  const [perfilUtilizador, setPerfilUtilizador] = useState<
    "administrador" | "vendedor"
  >("administrador");

  // As listas começam VAZIAS de propósito.
  // Antes eram inicializadas com dados de demonstração (PRODUTOS_INICIAIS, etc.),
  // o que fazia uma conta nova aparecer com o stock de outra pessoa.
  const [listaProdutos, setListaProdutos] = useState<Produto[]>([]);
  const [listaVendas, setListaVendas] = useState<Venda[]>([]);
  const [listaFiados, setListaFiados] = useState<Fiado[]>([]);
  const [listaFornecedores, setListaFornecedores] = useState<Fornecedor[]>([]);

  // Estado centralizado da Assinatura e Planos (por omissão: Plano Essencial gratuito)
  const [resumoAssinatura, setResumoAssinatura] =
    useState<EstadoAssinaturaResumo>(RESUMO_ASSINATURA_PADRAO_ESSENCIAL);
  const [funcionalidadeBloqueadaModal, setFuncionalidadeBloqueadaModal] =
    useState<CodigoFuncionalidade | null>(null);

  /* ------------------------------------------------------------------ */
  /* Estado de autenticação / arranque                                   */
  /* ------------------------------------------------------------------ */
  const [fase, setFase] = useState<FaseAbertura>("ABERTURA");
  const [ecraEntrada, setEcraEntrada] = useState<EcraEntrada>("LOGIN");
  const [verificandoRegisto, setVerificandoRegisto] = useState<boolean>(true);
  const [onboardingConcluido, setOnboardingConcluido] =
    useState<boolean>(false);
  const [nomeUtilizador, setNomeUtilizador] = useState<string>("");
  const [nomeLoja, setNomeLoja] = useState<string>("");
  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);

  // Ref para saber se existe um PIN validado NESTE dispositivo.
  // Se existir, o desbloqueio é local e instantâneo (sem rede).
  const pinLocalRef = useRef<string | null>(null);

  /** Verdadeiro quando existe sessão (token) guardada neste dispositivo. */
  const temSessaoRef = useRef<boolean>(false);

  /** Fase actual em formato de ref (evita closures desatualizadas no AppState). */
  const faseRef = useRef<FaseAbertura>("ABERTURA");
  faseRef.current = fase;

  /**
   * BLOQUEIO AUTOMÁTICO AO SAIR DA APP
   *
   * Quando a app deixa de estar em primeiro plano (botão Home, troca de app,
   * ecrã desligado, aba do browser fechada), a app bloqueia e exige o PIN
   * de 6 dígitos tal como o ecrã de bloqueio do telemóvel.
   *
   * Só conta quando o utilizador está dentro da app (`APP`), para não
   * bloquear enquanto está no login ou no ecrã de apresentação.
   */
  useEffect(() => {
    const aoMudarEstado = (estado: AppStateStatus) => {
      // 'background' cobre Android/iOS (botão Home, troca de app, ecrã desligado)
      // e também o browser (aba fechada ou escondida).
      const saiuDaApp = estado === "background";

      if (saiuDaApp && faseRef.current === "APP") {
        setEstaBloqueado(true);
        setFase("PIN");
      }
    };

    const sub = AppState.addEventListener("change", aoMudarEstado);
    return () => sub.remove();
  }, []);

  // Verificação inicial: lê token, PIN local e se a apresentação já foi vista
  useEffect(() => {
    const verificarSessao = async () => {
      try {
        const [chaveMetaConta, chaveFotoConta] = await Promise.all([
          chaveCache(CACHE_PREFIXOS.META_DIARIA),
          chaveCache(CACHE_PREFIXOS.FOTO_PERFIL),
        ]);

        const [
          tokenSeguro,
          pinSeguro,
          tokenLegado,
          pinLegado,
          onboarding,
          nomeGuardado,
          lojaGuardada,
          metaContaGuardada,
          metaLegada,
          fotoGuardada,
        ] = await Promise.all([
          ApiClient.getAuthToken(),
          StorageService.getSecure(CHAVE_PIN),
          AsyncStorage.getItem(CHAVE_TOKEN),
          AsyncStorage.getItem(CHAVE_PIN),
          AsyncStorage.getItem(CHAVE_ONBOARDING),
          AsyncStorage.getItem(CHAVE_NOME),
          AsyncStorage.getItem(CHAVE_NOME_LOJA),
          AsyncStorage.getItem(chaveMetaConta),
          AsyncStorage.getItem(CHAVE_META_DIARIA),
          AsyncStorage.getItem(chaveFotoConta),
        ]);

        // Nome do dono, loja, meta diária e foto de perfil
        if (nomeGuardado) setNomeUtilizador(nomeGuardado);
        if (lojaGuardada) setNomeLoja(lojaGuardada);
        const metaBruta = metaContaGuardada ?? metaLegada;
        if (metaBruta) {
          const metaNum = parseFloat(metaBruta);
          if (!isNaN(metaNum) && metaNum > 0) setMetaDiaria(metaNum);
        }
        setFotoPerfil(fotoGuardada || null);

        const pinGuardado = pinSeguro || pinLegado;
        const temToken = !!(tokenSeguro || tokenLegado);

        if (pinGuardado) {
          pinLocalRef.current = pinGuardado;
          setPinCode(pinGuardado);
        }

        if (temToken) {
          // Reutiliza o token guardado para não obrigar a novo login
          if (tokenSeguro) {
            await ApiClient.setAuthToken(tokenSeguro);
          } else if (tokenLegado) {
            await ApiClient.setAuthToken(tokenLegado);
          }
          temSessaoRef.current = true;
        }

        const jaViuApresentacao = onboarding === "1";
        setOnboardingConcluido(jaViuApresentacao);
      } catch (error) {
        console.error("Erro ao verificar sessão:", error);
      } finally {
        setVerificandoRegisto(false);
      }
    };

    verificarSessao();
  }, []);

  /** Decide para onde ir depois da tela de abertura (logo). */
  const avancarAposAbertura = useCallback(() => {
    if (!onboardingConcluido) {
      setFase("APRESENTACAO");
      return;
    }

    if (temSessaoRef.current) {
      setFase("PIN"); // Já entrou antes: vai directo ao PIN
    } else {
      setFase("ENTRADA"); // Nova instalação ou app desinstalada: Login/Cadastro
    }
  }, [onboardingConcluido]);

  /** Fecha a apresentação (primeira vez) e segue para o Login/Cadastro. */
  const concluirApresentacao = useCallback(async () => {
    try {
      await AsyncStorage.setItem(CHAVE_ONBOARDING, "1");
    } catch (e) {
      console.warn("Não foi possível guardar o estado da apresentação:", e);
    }
    setOnboardingConcluido(true);
    if (temSessaoRef.current && !estaBloqueado) {
      setFase("APP");
    } else {
      setFase(temSessaoRef.current ? "PIN" : "ENTRADA");
    }
  }, [estaBloqueado]);

  /** Reabre a tela de apresentação (boas-vindas). */
  const abrirApresentacao = useCallback(() => {
    setFase("APRESENTACAO");
  }, []);

  const definirMetaDiaria = useCallback(async (valor: number) => {
    if (!isNaN(valor) && valor >= 0) {
      setMetaDiaria(valor);
      try {
        const chaveConta = await chaveCache(CACHE_PREFIXOS.META_DIARIA);
        await AsyncStorage.setItem(chaveConta, String(valor));
        await AsyncStorage.setItem(CHAVE_META_DIARIA, String(valor));
      } catch (e) {
        console.warn("Não foi possível guardar a meta diária:", e);
      }
    }
  }, []);

  const definirFotoPerfil = useCallback(async (uri: string | null) => {
    setFotoPerfil(uri);
    try {
      const chaveConta = await chaveCache(CACHE_PREFIXOS.FOTO_PERFIL);
      if (uri) {
        await AsyncStorage.setItem(chaveConta, uri);
      } else {
        await AsyncStorage.removeItem(chaveConta);
      }
    } catch (e) {
      console.warn("Não foi possível guardar a foto de perfil:", e);
    }
  }, []);

  const abrirEcraLogin = useCallback(() => {
    setEcraEntrada("LOGIN");
    setFase("ENTRADA");
  }, []);

  const abrirEcraCadastro = useCallback(() => {
    setEcraEntrada("CADASTRO");
    setFase("ENTRADA");
  }, []);

  /** Hidrata o estado imediatamente a partir da base de dados local (offline-first). */
  const hidratarDadosLocais = useCallback(async () => {
    try {
      const [prodsLoc, vendsLoc, fdsLoc, fornsLoc, chaveFoto, chaveMeta, emailAtivo] =
        await Promise.all([
          lerListaLocal<Produto>(CACHE_PREFIXOS.PRODUTOS),
          lerListaLocal<Venda>(CACHE_PREFIXOS.VENDAS),
          lerListaLocal<Fiado>(CACHE_PREFIXOS.FIADOS),
          lerListaLocal<Fornecedor>(CACHE_PREFIXOS.FORNECEDORES),
          chaveCache(CACHE_PREFIXOS.FOTO_PERFIL),
          chaveCache(CACHE_PREFIXOS.META_DIARIA),
          AsyncStorage.getItem(CHAVE_EMAIL),
        ]);

      if (prodsLoc) setListaProdutos(prodsLoc);
      if (vendsLoc) setListaVendas(vendsLoc);
      if (fdsLoc) setListaFiados(fdsLoc);
      if (fornsLoc) setListaFornecedores(fornsLoc);

      if (emailAtivo) {
        const assGuardada = await AsyncStorage.getItem(
          `@kandonga_assinatura_cache:${emailAtivo.trim().toLowerCase()}`
        );
        if (assGuardada) {
          try {
            const parsed = JSON.parse(assGuardada) as EstadoAssinaturaResumo;
            if (parsed && parsed.planoAtual) {
              setResumoAssinatura(parsed);
            }
          } catch {}
        }
      }

      const [fotoGuardada, metaGuardada] = await Promise.all([
        AsyncStorage.getItem(chaveFoto),
        AsyncStorage.getItem(chaveMeta),
      ]);
      setFotoPerfil(fotoGuardada || null);
      if (metaGuardada) {
        const metaNum = parseFloat(metaGuardada);
        setMetaDiaria(!isNaN(metaNum) && metaNum > 0 ? metaNum : 0);
      }
    } catch (e) {
      console.warn("[ContextoAplicacao] Aviso ao ler base de dados local:", e);
    }
  }, []);

  /**
   * Atualiza o estado da assinatura e os planos diretamente do servidor,
   * permitindo reconhecer automaticamente a aprovação do Plano Profissional
   * sem precisar de novo login.
   */
  const atualizarEstadoAssinatura = useCallback(async () => {
    if (!temSessaoRef.current) return;
    try {
      const estadoRemoto = await AssinaturaMobileService.obterMinhaAssinatura();
      if (estadoRemoto && estadoRemoto.planoAtual) {
        setResumoAssinatura(estadoRemoto);
        const emailAtivo = await AsyncStorage.getItem(CHAVE_EMAIL);
        if (emailAtivo) {
          await AsyncStorage.setItem(
            `@kandonga_assinatura_cache:${emailAtivo.trim().toLowerCase()}`,
            JSON.stringify(estadoRemoto)
          );
        }
      }
    } catch {
      // Offline: mantém o estado hidratado localmente
    }
  }, []);

  const temFuncionalidade = useCallback(
    (codigo: CodigoFuncionalidade): boolean => {
      return verificarPermissaoFuncionalidade(resumoAssinatura, codigo);
    },
    [resumoAssinatura]
  );

  const abrirModalUpgradePlano = useCallback(
    (codigo: CodigoFuncionalidade) => {
      setFuncionalidadeBloqueadaModal(codigo);
    },
    []
  );

  const fecharModalUpgradePlano = useCallback(() => {
    setFuncionalidadeBloqueadaModal(null);
  }, []);

  /**
   * Verifica se uma funcionalidade está autorizada; se pertencer ao Plano Profissional
   * e o utilizador estiver no Essencial, abre automaticamente o modal de upgrade e devolve false.
   */
  const exigirFuncionalidadePro = useCallback(
    (codigo: CodigoFuncionalidade): boolean => {
      if (verificarPermissaoFuncionalidade(resumoAssinatura, codigo)) {
        return true;
      }
      setFuncionalidadeBloqueadaModal(codigo);
      return false;
    },
    [resumoAssinatura]
  );

  /**
   * Carrega os dados da loja autenticada (Offline-First + Sincronização Neon).
   *
   * 1. Carrega primeiro da base de dados local para funcionamento instantâneo mesmo sem internet.
   * 2. Se houver ligação ao servidor (Neon Cloud / Fallback Local), envia a fila offline
   *    e actualiza os dados locais com o estado mais recente do servidor.
   */
  const carregarDadosDoServidor = useCallback(async () => {
    if (!temSessaoRef.current) return;

    setACarregar(true);
    // 1. Garante dados locais disponíveis de imediato mesmo antes da rede responder
    await hidratarDadosLocais();

    try {
      const resHealth = await ApiClient.get<{ status: string }>("/health");
      const online =
        resHealth &&
        (resHealth.status === "OK" || resHealth.status === "HEALTHY");
      setModoOnline(!!online);

      if (online) {
        // Atualizar sempre o estado da assinatura (reconhece aprovação imediata sem novo login)
        let assRemota: EstadoAssinaturaResumo | null = null;
        try {
          assRemota = await AssinaturaMobileService.obterMinhaAssinatura();
          if (assRemota && assRemota.planoAtual) {
            setResumoAssinatura(assRemota);
            const emailAtivo = await AsyncStorage.getItem(CHAVE_EMAIL);
            if (emailAtivo) {
              await AsyncStorage.setItem(
                `@kandonga_assinatura_cache:${emailAtivo.trim().toLowerCase()}`,
                JSON.stringify(assRemota)
              );
            }
          }
        } catch (e) {
          console.log("[ContextoAplicacao] Aviso ao consultar assinatura:", e);
        }

        // Sincronizar pendências da fila offline para a Neon
        try {
          await ApiClient.syncOfflineQueue();
        } catch (e) {
          console.log("[ContextoAplicacao] Aviso na sincronização da fila:", e);
        }

        const [prods, vends, fds, forns] = await Promise.all([
          ProductMobileService.getProducts(),
          SaleMobileService.listSales(),
          FiadoMobileService.listFiados(),
          FornecedorMobileService.listFornecedores(),
        ]);

        const listaProds = Array.isArray(prods) ? prods : [];
        const listaVends = Array.isArray(vends) ? vends : [];
        const listaFds = Array.isArray(fds) ? fds : [];
        const listaForns = Array.isArray(forns) ? forns : [];

        setListaProdutos(listaProds);
        setListaVendas(listaVends);
        setListaFiados(listaFds);
        setListaFornecedores(listaForns);

        // Mantém a base de dados local sempre sincronizada com a Neon
        await Promise.all([
          guardarListaLocal(CACHE_PREFIXOS.PRODUTOS, listaProds),
          guardarListaLocal(CACHE_PREFIXOS.VENDAS, listaVends),
          guardarListaLocal(CACHE_PREFIXOS.FIADOS, listaFds),
          guardarListaLocal(CACHE_PREFIXOS.FORNECEDORES, listaForns),
        ]);
      }
    } catch (erro: any) {
      // 401 = token expirado: volta ao login em vez de mostrar dados errados
      if (erro?.response?.status === 401) {
        console.warn("[ContextoAplicacao] Sessão expirada.");
        await ApiClient.clearAuthToken();
        await AsyncStorage.multiRemove([CHAVE_TOKEN, CHAVE_PIN]);
        pinLocalRef.current = null;
        temSessaoRef.current = false;
        setEcraEntrada("LOGIN");
        setFase("ENTRADA");
      } else {
        console.log(
          "[ContextoAplicacao] Backend inacessível. A operar com Base de Dados Local (Modo Offline).",
        );
        setModoOnline(false);
      }
    } finally {
      setACarregar(false);
    }
  }, [hidratarDadosLocais]);

  // Carrega assim que existir sessão (login/registo já tratam disto)
  useEffect(() => {
    if (verificandoRegisto) return;
    carregarDadosDoServidor();
  }, [verificandoRegisto, carregarDadosDoServidor]);

  // Monitor automático de reconexão: quando a internet volta, sincroniza a fila offline com a Neon
  useEffect(() => {
    if (fase !== "APP") return;

    const tentarSincronizacaoSilenciosa = async () => {
      if (!temSessaoRef.current) return;
      try {
        const resHealth = await ApiClient.get<{ status: string }>("/health");
        const online =
          resHealth &&
          (resHealth.status === "OK" || resHealth.status === "HEALTHY");
        if (online) {
          setModoOnline(true);
          // Atualiza o estado da assinatura em background (ex: aprovação pelo admin)
          await atualizarEstadoAssinatura();
          const resultado = await ApiClient.syncOfflineQueue();
          if (resultado.synced > 0) {
            await carregarDadosDoServidor();
          }
        } else {
          setModoOnline(false);
        }
      } catch {
        setModoOnline(false);
      }
    };

    const intervalo = setInterval(tentarSincronizacaoSilenciosa, 30000);

    if (Platform.OS === "web" && typeof window !== "undefined") {
      const aoVoltarOnline = () => {
        carregarDadosDoServidor();
      };
      const aoFicarOffline = () => {
        setModoOnline(false);
      };
      window.addEventListener("online", aoVoltarOnline);
      window.addEventListener("offline", aoFicarOffline);
      return () => {
        clearInterval(intervalo);
        window.removeEventListener("online", aoVoltarOnline);
        window.removeEventListener("offline", aoFicarOffline);
      };
    }

    return () => clearInterval(intervalo);
  }, [fase, carregarDadosDoServidor]);

  /** Faz login (email + palavra-passe). Usa a Neon/API quando online e faz fallback local se sem internet. */
  const iniciarSessao = useCallback(
    async (email: string, palavraPasse: string): Promise<boolean> => {
      const emailNorm = email.trim().toLowerCase();
      const assinatura = gerarAssinaturaLocal(emailNorm, palavraPasse);
      const chaveContaLocal = `${CHAVE_CONTA_LOCAL_PREFIXO}${emailNorm}`;

      try {
        const resposta = await ApiClient.post<{
          token: string;
          user: any;
          loja?: any;
        }>("/auth/login", {
          email: emailNorm,
          password: palavraPasse,
        });

        if (!resposta?.token) {
          return false;
        }

        // Nome do dono e da loja (usados no cabeçalho)
        const nome = resposta.user?.name || resposta.user?.nome || "";
        const loja = resposta.loja?.nomeLoja || "";
        setNomeUtilizador(nome);
        setNomeLoja(loja);
        await AsyncStorage.multiSet([
          [CHAVE_NOME, nome],
          [CHAVE_NOME_LOJA, loja],
          [CHAVE_TOKEN, resposta.token],
          [CHAVE_EMAIL, emailNorm],
          [
            chaveContaLocal,
            JSON.stringify({
              email: emailNorm,
              assinatura,
              nome,
              loja,
              token: resposta.token,
              atualizadoEm: Date.now(),
            }),
          ],
        ]);

        // Token guardado em SecureStore (é de onde o ApiClient lê para o header)
        await ApiClient.setAuthToken(resposta.token);

        // O PIN foi perdido (app reinstalada) — validado no servidor no ecrã do PIN
        pinLocalRef.current = null;
        temSessaoRef.current = true;

        // Carrega os dados desta loja (Neon + base local)
        await carregarDadosDoServidor();

        setEstaBloqueado(true);
        setFase("PIN");

        return true;
      } catch (erro: any) {
        const erroDeRede =
          !erro?.response ||
          erro?.code === "ECONNABORTED" ||
          erro?.message?.includes("Network Error");

        if (erroDeRede) {
          // Fallback para base de dados local: se esta conta já entrou antes neste dispositivo
          const salvoStr = await AsyncStorage.getItem(chaveContaLocal);
          if (salvoStr) {
            const salvo = JSON.parse(salvoStr);
            if (salvo.assinatura === assinatura && salvo.token) {
              setNomeUtilizador(salvo.nome || "");
              setNomeLoja(salvo.loja || "");
              await ApiClient.setAuthToken(salvo.token);
              await AsyncStorage.multiSet([
                [CHAVE_NOME, salvo.nome || ""],
                [CHAVE_NOME_LOJA, salvo.loja || ""],
                [CHAVE_TOKEN, salvo.token],
                [CHAVE_EMAIL, emailNorm],
              ]);
              temSessaoRef.current = true;
              setModoOnline(false);
              await hidratarDadosLocais();
              setEstaBloqueado(false);
              setFase("APP");
              return true;
            }
          }
        }
        throw erro;
      }
    },
    [carregarDadosDoServidor, hidratarDadosLocais],
  );

  /** Termina a sessão: limpa credenciais locais e volta ao Login. */
  const terminarSessao = useCallback(async () => {
    try {
      await ApiClient.clearAuthToken();
      await StorageService.removeSecure(CHAVE_PIN);
      await AsyncStorage.multiRemove([
        CHAVE_TOKEN,
        CHAVE_PIN,
        CHAVE_EMAIL,
        CHAVE_NOME,
        CHAVE_NOME_LOJA,
      ]);
      // Apaga o cache: os dados de uma loja não podem ficar para a próxima
      await limparCacheListas();
    } catch (e) {
      console.warn("Erro ao limpar sessão:", e);
    }

    pinLocalRef.current = null;
    temSessaoRef.current = false;

    // Limpa os dados para não restarem visíveis de outra conta
    setListaProdutos([]);
    setListaVendas([]);
    setListaFiados([]);
    setListaFornecedores([]);

    setPinCode("123456");
    setNomeUtilizador("");
    setNomeLoja("");
    setFotoPerfil(null);
    setMetaDiaria(0);
    setResumoAssinatura(RESUMO_ASSINATURA_PADRAO_ESSENCIAL);
    setFuncionalidadeBloqueadaModal(null);
    setEstaBloqueado(true);
    setEcraEntrada("LOGIN");
    setFase("ENTRADA");
  }, []);

  const alternarModoConexao = useCallback(() => {
    if (!modoOnline) {
      carregarDadosDoServidor();
    } else {
      setModoOnline(false);
    }
  }, [modoOnline, carregarDadosDoServidor]);

  const sincronizarComServidor = useCallback(async () => {
    await carregarDadosDoServidor();
  }, [carregarDadosDoServidor]);

  /**
   * Desbloqueia a app com o PIN de 6 dígitos.
   *
   * - Se este dispositivo já tem um PIN validado, a comparação é local (instantâneo).
   * - Se não tem (ex.: depois de reinstalar a app e fazer login), valida no servidor
   *   e guarda o PIN localmente para os próximos arranques.
   */
  const desbloquearApp = useCallback(async (pin: string): Promise<boolean> => {
    if (pinLocalRef.current) {
      if (pin === pinLocalRef.current) {
        setEstaBloqueado(false);
        setFase("APP");
        return true;
      }
      return false; // Já temos PIN local, portanto está errado — não gastar rede
    }

    try {
      await ApiClient.post("/auth/verificar-pin", { pin });
    } catch (e) {
      console.warn("[ContextoAplicacao] PIN não validado:", e);
      return false;
    }

    pinLocalRef.current = pin;
    setPinCode(pin);
    try {
      await StorageService.saveSecure(CHAVE_PIN, pin);
      await AsyncStorage.setItem(CHAVE_PIN, pin);
    } catch (e) {
      console.warn("Não foi possível guardar o PIN localmente:", e);
    }

    setEstaBloqueado(false);
    setFase("APP");
    return true;
  }, []);

  const bloquearApp = useCallback(() => {
    setEstaBloqueado(true);
    setFase("PIN");
  }, []);

  const definirPerfilUtilizador = useCallback(
    (perfil: "administrador" | "vendedor") => {
      setPerfilUtilizador(perfil);
    },
    [],
  );

  /**
   * Altera o PIN de 6 dígitos.
   * Valida localmente e sincroniza com o servidor (para continuar a funcionar
   * depois de uma reinstalação).
   */
  const alterarPin = useCallback(
    async (pinAtual: string, novoPin: string): Promise<boolean> => {
      if (novoPin.length !== 6 || !/^\d+$/.test(novoPin)) {
        return false;
      }

      const pinConhecido = pinLocalRef.current || pinCode;
      if (pinAtual !== pinConhecido) {
        return false;
      }

      pinLocalRef.current = novoPin;
      setPinCode(novoPin);
      try {
        await StorageService.saveSecure(CHAVE_PIN, novoPin);
        await AsyncStorage.setItem(CHAVE_PIN, novoPin);
      } catch (e) {
        console.warn("Não foi possível guardar o novo PIN localmente:", e);
      }

      // Sincroniza com o servidor (falha silenciosa: o PIN local já está actualizado)
      if (temSessaoRef.current) {
        try {
          await ApiClient.put("/auth/pin", { pinActual: pinAtual, novoPin });
        } catch (e) {
          console.warn("Não foi possível sincronizar o PIN com o servidor:", e);
        }
      }

      return true;
    },
    [pinCode],
  );

  const adicionarFornecedor = useCallback(
    async (dados: Omit<Fornecedor, "id">) => {
      let novoItem: Fornecedor;
      try {
        novoItem = await FornecedorMobileService.createFornecedor(dados);
      } catch {
        novoItem = {
          ...dados,
          id: `forn-${Date.now()}`,
        };
      }
      setListaFornecedores((anteriores) => {
        const atualizada = [novoItem, ...anteriores];
        guardarListaLocal(CACHE_PREFIXOS.FORNECEDORES, atualizada);
        return atualizada;
      });
    },
    [],
  );

  const removerFornecedor = useCallback(async (id: string) => {
    try {
      await FornecedorMobileService.deleteFornecedor(id);
    } catch (e) {
      console.log("[ContextoAplicacao] Fornecedor removido offline.");
    }
    setListaFornecedores((anteriores) => {
      const atualizada = anteriores.filter((f) => f.id !== id);
      guardarListaLocal(CACHE_PREFIXOS.FORNECEDORES, atualizada);
      return atualizada;
    });
  }, []);

  // Estados dos modais
  const [modalNovaVendaAberto, setModalNovaVendaAberto] =
    useState<boolean>(false);
  const [modalNovoProdutoAberto, setModalNovoProdutoAberto] =
    useState<boolean>(false);
  const [modalNovoFiadoAberto, setModalNovoFiadoAberto] =
    useState<boolean>(false);
  const [modalDefinicoesAberto, setModalDefinicoesAberto] =
    useState<boolean>(false);
  const [modalSuporteAberto, setModalSuporteAberto] = useState<boolean>(false);
  const [modalPrivacidadeAberto, setModalPrivacidadeAberto] =
    useState<boolean>(false);
  const [modalNotificacoesAberto, setModalNotificacoesAberto] =
    useState<boolean>(false);
  const [modalDefinirMetaAberto, setModalDefinirMetaAberto] =
    useState<boolean>(false);
  const [vendaSelecionadaDetalhe, setVendaSelecionadaDetalhe] =
    useState<Venda | null>(null);

  const mudarAba = useCallback((novaAba: AbaNavegacao) => {
    setAbaAtiva(novaAba);
  }, []);

  const registarNovaVenda = useCallback(
    async ({
      produtoId,
      quantidade,
      metodoPagamento,
      nomeCliente = "Consumidor Geral",
    }: {
      produtoId: string;
      quantidade: number;
      metodoPagamento: Venda["metodoPagamento"];
      nomeCliente?: string;
    }): Promise<boolean> => {
      const produto = listaProdutos.find((p) => p.id === produtoId);
      if (!produto || produto.quantidadeStock < quantidade) {
        return false;
      }

      const valorTotal = produto.precoVenda * quantidade;
      const lucroTotal = (produto.precoVenda - produto.precoCusto) * quantidade;

      // 1. Atualizar estoque do produto localmente (e persistir na base local)
      setListaProdutos((anteriores) => {
        const atualizada = anteriores.map((p) =>
          p.id === produtoId
            ? { ...p, quantidadeStock: p.quantidadeStock - quantidade }
            : p,
        );
        guardarListaLocal(CACHE_PREFIXOS.PRODUTOS, atualizada);
        return atualizada;
      });

      // 2. Criar nova venda
      const novaVenda: Venda = {
        id: `venda-${Date.now()}`,
        numeroFatura: `FAC-2026-${String(listaVendas.length + 1).padStart(3, "0")}`,
        dataHora: Date.now(),
        nomeCliente,
        metodoPagamento,
        valorTotal,
        lucroTotal,
        itens: [
          {
            id: `item-${Date.now()}`,
            produtoId: produto.id,
            nomeProduto: produto.nome,
            quantidade,
            precoUnitario: produto.precoVenda,
            subtotal: valorTotal,
            lucroItem: lucroTotal,
          },
        ],
      };

      setListaVendas((anteriores) => {
        const atualizada = [novaVenda, ...anteriores];
        guardarListaLocal(CACHE_PREFIXOS.VENDAS, atualizada);
        return atualizada;
      });

      // 3. Se for fiado, regista na lista de fiados pendentes
      if (metodoPagamento === "FIADO") {
        const dataVencimento = new Date(Date.now() + 15 * 86400000)
          .toISOString()
          .split("T")[0];
        const novoFiado: Fiado = {
          id: `fiado-${Date.now()}`,
          nomeCliente,
          valorOriginal: valorTotal,
          valorLiquidado: 0,
          valorPendente: valorTotal,
          dataEmissao: Date.now(),
          dataVencimento,
          estaLiquidado: false,
          observacoes: `Referente à fatura ${novaVenda.numeroFatura}`,
        };
        setListaFiados((anteriores) => {
          const atualizada = [novoFiado, ...anteriores];
          guardarListaLocal(CACHE_PREFIXOS.FIADOS, atualizada);
          return atualizada;
        });
      }

      // 4. Enviar para o backend (se online ou enfileirar se offline)
      try {
        await SaleMobileService.submitSale({
          itens: [{ produtoId, quantidade }],
          metodoPagamento,
          nomeCliente,
        });
      } catch (e) {
        console.log("[ContextoAplicacao] Venda registada em modo offline.");
      }

      return true;
    },
    [listaProdutos, listaVendas],
  );

  const finalizarVendaCarrinho = useCallback(
    async ({
      itens,
      metodoPagamento,
      nomeCliente = "Consumidor Geral",
      telefoneCliente,
    }: {
      itens: Array<{ produto: Produto; quantidade: number }>;
      metodoPagamento: Venda["metodoPagamento"];
      nomeCliente?: string;
      telefoneCliente?: string;
    }): Promise<boolean> => {
      if (itens.length === 0) return false;

      // Verificar se há stock suficiente para todos os produtos
      for (const item of itens) {
        if (item.produto.quantidadeStock < item.quantidade) {
          return false;
        }
      }

      const valorTotal = itens.reduce(
        (acc, item) => acc + item.produto.precoVenda * item.quantidade,
        0,
      );
      const lucroTotal = itens.reduce(
        (acc, item) =>
          acc +
          (item.produto.precoVenda - item.produto.precoCusto) * item.quantidade,
        0,
      );

      // 1. Atualizar estoque de cada produto (e guardar na base local)
      setListaProdutos((anteriores) => {
        const atualizada = anteriores.map((p) => {
          const itemComprado = itens.find((i) => i.produto.id === p.id);
          if (itemComprado) {
            return {
              ...p,
              quantidadeStock: Math.max(
                0,
                p.quantidadeStock - itemComprado.quantidade,
              ),
            };
          }
          return p;
        });
        guardarListaLocal(CACHE_PREFIXOS.PRODUTOS, atualizada);
        return atualizada;
      });

      // 2. Criar itens da venda
      const itensVenda = itens.map((item, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        produtoId: item.produto.id,
        nomeProduto: item.produto.nome,
        quantidade: item.quantidade,
        precoUnitario: item.produto.precoVenda,
        subtotal: item.produto.precoVenda * item.quantidade,
        lucroItem:
          (item.produto.precoVenda - item.produto.precoCusto) * item.quantidade,
      }));

      // 3. Criar a nova venda
      const novaVenda: Venda = {
        id: `venda-${Date.now()}`,
        numeroFatura: `FAC-2026-${String(listaVendas.length + 1).padStart(3, "0")}`,
        dataHora: Date.now(),
        nomeCliente: nomeCliente.trim() || "Consumidor Geral",
        telefoneCliente,
        metodoPagamento,
        valorTotal,
        lucroTotal,
        itens: itensVenda,
      };

      setListaVendas((anteriores) => {
        const atualizada = [novaVenda, ...anteriores];
        guardarListaLocal(CACHE_PREFIXOS.VENDAS, atualizada);
        return atualizada;
      });

      // 4. Se for fiado, adiciona aos fiados pendentes
      if (metodoPagamento === "FIADO") {
        const dataVencimento = new Date(Date.now() + 15 * 86400000)
          .toISOString()
          .split("T")[0];
        const novoFiado: Fiado = {
          id: `fiado-${Date.now()}`,
          nomeCliente: nomeCliente.trim() || "Consumidor Geral",
          telefoneCliente,
          valorOriginal: valorTotal,
          valorLiquidado: 0,
          valorPendente: valorTotal,
          dataEmissao: Date.now(),
          dataVencimento,
          estaLiquidado: false,
          observacoes: `Referente à fatura ${novaVenda.numeroFatura}`,
        };
        setListaFiados((anteriores) => {
          const atualizada = [novoFiado, ...anteriores];
          guardarListaLocal(CACHE_PREFIXOS.FIADOS, atualizada);
          return atualizada;
        });
      }

      // 5. Enviar para o backend
      try {
        await SaleMobileService.submitSale({
          itens: itens.map((i) => ({
            produtoId: i.produto.id,
            quantidade: i.quantidade,
          })),
          metodoPagamento,
          nomeCliente,
          telefoneCliente,
        });
      } catch (e) {
        console.log("[ContextoAplicacao] Venda do carrinho guardada offline.");
      }

      return true;
    },
    [listaVendas],
  );

  const adicionarNovoProduto = useCallback(
    async (dados: Omit<Produto, "id">) => {
      let novoProduto: Produto;
      try {
        novoProduto = await ProductMobileService.createProduct(dados);
      } catch {
        novoProduto = {
          ...dados,
          id: `prod-${Date.now()}`,
        };
      }
      setListaProdutos((anteriores) => {
        const atualizada = [novoProduto, ...anteriores];
        guardarListaLocal(CACHE_PREFIXOS.PRODUTOS, atualizada);
        return atualizada;
      });
    },
    [],
  );

  const atualizarProduto = useCallback(async (produtoAtualizado: Produto) => {
    try {
      await ProductMobileService.updateProduct(
        produtoAtualizado.id,
        produtoAtualizado,
      );
    } catch (e) {
      console.log("[ContextoAplicacao] Atualização do produto feita offline.");
    }
    setListaProdutos((anteriores) => {
      const atualizada = anteriores.map((p) =>
        p.id === produtoAtualizado.id ? produtoAtualizado : p,
      );
      guardarListaLocal(CACHE_PREFIXOS.PRODUTOS, atualizada);
      return atualizada;
    });
  }, []);

  const eliminarProduto = useCallback(async (produtoId: string) => {
    try {
      await ProductMobileService.deleteProduct(produtoId);
    } catch (e) {
      console.log("[ContextoAplicacao] Eliminação do produto feita offline.");
    }
    setListaProdutos((anteriores) => {
      const atualizada = anteriores.filter((p) => p.id !== produtoId);
      guardarListaLocal(CACHE_PREFIXOS.PRODUTOS, atualizada);
      return atualizada;
    });
  }, []);

  const registarNovoFiado = useCallback(
    async ({
      nomeCliente,
      telefoneCliente,
      valor,
      dataVencimento,
      observacoes,
    }: {
      nomeCliente: string;
      telefoneCliente?: string;
      valor: number;
      dataVencimento: string;
      observacoes?: string;
    }) => {
      let novoFiado: Fiado;
      try {
        novoFiado = await FiadoMobileService.createFiado({
          nomeCliente,
          telefoneCliente,
          valor,
          dataVencimento,
          observacoes,
        });
      } catch {
        novoFiado = {
          id: `fiado-${Date.now()}`,
          nomeCliente,
          telefoneCliente,
          valorOriginal: valor,
          valorLiquidado: 0,
          valorPendente: valor,
          dataEmissao: Date.now(),
          dataVencimento,
          estaLiquidado: false,
          observacoes,
        };
      }
      setListaFiados((anteriores) => {
        const atualizada = [novoFiado, ...anteriores];
        guardarListaLocal(CACHE_PREFIXOS.FIADOS, atualizada);
        return atualizada;
      });
    },
    [],
  );

  const liquidarFiado = useCallback(
    async (fiadoId: string, valorPago: number) => {
      try {
        await FiadoMobileService.liquidar(fiadoId, valorPago);
      } catch (e) {
        console.log("[ContextoAplicacao] Liquidação registada offline.");
      }

      setListaFiados((anteriores) => {
        const atualizada = anteriores.map((f) => {
          if (f.id !== fiadoId) return f;
          const novoLiquidado = f.valorLiquidado + valorPago;
          const novoPendente = Math.max(0, f.valorOriginal - novoLiquidado);
          return {
            ...f,
            valorLiquidado: novoLiquidado,
            valorPendente: novoPendente,
            estaLiquidado: novoPendente <= 0,
          };
        });
        guardarListaLocal(CACHE_PREFIXOS.FIADOS, atualizada);
        return atualizada;
      });
    },
    [],
  );

  const registarNovaLojaAPI = useCallback(
    async (dados: {
      nomeLoja: string;
      nomeProprietario: string;
      telefone: string;
      email: string;
      palavraPasse: string;
      pin: string;
    }) => {
      try {
        // Chama o endpoint real de registo
        const resposta = await ApiClient.post<{
          token: string;
          user: any;
          loja: any;
        }>("/auth/registar-loja", dados);

        if (resposta && resposta.token) {
          // Guardar token (SecureStore para os headers + AsyncStorage por compatibilidade)
          await ApiClient.setAuthToken(resposta.token);
          await AsyncStorage.setItem(CHAVE_TOKEN, resposta.token);
          await AsyncStorage.setItem(CHAVE_EMAIL, dados.email);

          // Guardar o PIN localmente (já é conhecido, foi criado agora)
          await StorageService.saveSecure(CHAVE_PIN, dados.pin);
          await AsyncStorage.setItem(CHAVE_PIN, dados.pin);

          pinLocalRef.current = dados.pin;
          temSessaoRef.current = true;

          // Conta nova: garante que não fica nenhum vestígio de dados anteriores
          setListaProdutos([]);
          setListaVendas([]);
          setListaFiados([]);
          setListaFornecedores([]);
          setFotoPerfil(null);
          setMetaDiaria(0);
          await limparCacheListas();
          carregarDadosDoServidor();

          // Nome do dono e da loja, vindos da resposta do registo
          const nome =
            resposta.user?.name ||
            resposta.user?.nome ||
            dados.nomeProprietario;
          const loja = resposta.loja?.nomeLoja || dados.nomeLoja;
          const emailNorm = dados.email.trim().toLowerCase();
          setNomeUtilizador(nome);
          setNomeLoja(loja);
          await AsyncStorage.multiSet([
            [CHAVE_NOME, nome],
            [CHAVE_NOME_LOJA, loja],
            [
              `${CHAVE_CONTA_LOCAL_PREFIXO}${emailNorm}`,
              JSON.stringify({
                email: emailNorm,
                assinatura: gerarAssinaturaLocal(emailNorm, dados.palavraPasse),
                nome,
                loja,
                token: resposta.token,
                atualizadoEm: Date.now(),
              }),
            ],
          ]);

          setPinCode(dados.pin);
          // Registo concluído: entra de imediato na app
          setEstaBloqueado(false);
          setFase("APP");

          return true;
        }
        return false;
      } catch (e) {
        console.error("Erro ao registar nova loja:", e);
        throw e;
      }
    },
    [],
  );

  /* ------------------------------------------------------------------ */
  /* Valores dos três contextos (memoizados para evitar renders inúteis) */
  /* ------------------------------------------------------------------ */

  const abrirModalNovaVenda = useCallback(
    () => setModalNovaVendaAberto(true),
    [],
  );
  const fecharModalNovaVenda = useCallback(
    () => setModalNovaVendaAberto(false),
    [],
  );
  const abrirModalNovoProduto = useCallback(
    () => setModalNovoProdutoAberto(true),
    [],
  );
  const fecharModalNovoProduto = useCallback(
    () => setModalNovoProdutoAberto(false),
    [],
  );
  const abrirModalNovoFiado = useCallback(
    () => setModalNovoFiadoAberto(true),
    [],
  );
  const fecharModalNovoFiado = useCallback(
    () => setModalNovoFiadoAberto(false),
    [],
  );
  const abrirModalDefinicoes = useCallback(
    () => setModalDefinicoesAberto(true),
    [],
  );
  const fecharModalDefinicoes = useCallback(
    () => setModalDefinicoesAberto(false),
    [],
  );
  const abrirModalSuporte = useCallback(() => setModalSuporteAberto(true), []);
  const fecharModalSuporte = useCallback(
    () => setModalSuporteAberto(false),
    [],
  );
  const abrirModalPrivacidade = useCallback(
    () => setModalPrivacidadeAberto(true),
    [],
  );
  const fecharModalPrivacidade = useCallback(
    () => setModalPrivacidadeAberto(false),
    [],
  );
  const abrirModalNotificacoes = useCallback(
    () => setModalNotificacoesAberto(true),
    [],
  );
  const fecharModalNotificacoes = useCallback(
    () => setModalNotificacoesAberto(false),
    [],
  );
  const abrirModalDefinirMeta = useCallback(
    () => setModalDefinirMetaAberto(true),
    [],
  );
  const fecharModalDefinirMeta = useCallback(
    () => setModalDefinirMetaAberto(false),
    [],
  );
  const abrirDetalhesVenda = useCallback(
    (venda: Venda) => setVendaSelecionadaDetalhe(venda),
    [],
  );
  const fecharDetalhesVenda = useCallback(
    () => setVendaSelecionadaDetalhe(null),
    [],
  );

  const valorDados = useMemo<ContextoDadosTipo>(
    () => ({
      modoOnline,
      alternarModoConexao,
      sincronizarComServidor,
      aCarregar,
      metaDiaria,
      definirMetaDiaria,
      resumoAssinatura,
      atualizarEstadoAssinatura,
      temFuncionalidade,
      exigirFuncionalidadePro,
      listaProdutos,
      listaVendas,
      listaFiados,
      listaFornecedores,
      adicionarFornecedor,
      removerFornecedor,
      registarNovaVenda,
      finalizarVendaCarrinho,
      adicionarNovoProduto,
      atualizarProduto,
      eliminarProduto,
      registarNovoFiado,
      liquidarFiado,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      modoOnline,
      alternarModoConexao,
      sincronizarComServidor,
      aCarregar,
      metaDiaria,
      definirMetaDiaria,
      resumoAssinatura,
      atualizarEstadoAssinatura,
      temFuncionalidade,
      exigirFuncionalidadePro,
      listaProdutos,
      listaVendas,
      listaFiados,
      listaFornecedores,
      adicionarFornecedor,
      removerFornecedor,
      registarNovaVenda,
      finalizarVendaCarrinho,
      adicionarNovoProduto,
      atualizarProduto,
      eliminarProduto,
      registarNovoFiado,
      liquidarFiado,
    ],
  );

  const valorUI = useMemo<ContextoUITipo>(
    () => ({
      abaAtiva,
      mudarAba,
      perfilUtilizador,
      definirPerfilUtilizador,
      modalNovaVendaAberto,
      abrirModalNovaVenda,
      fecharModalNovaVenda,
      modalNovoProdutoAberto,
      abrirModalNovoProduto,
      fecharModalNovoProduto,
      modalNovoFiadoAberto,
      abrirModalNovoFiado,
      fecharModalNovoFiado,
      modalDefinicoesAberto,
      abrirModalDefinicoes,
      fecharModalDefinicoes,
      modalSuporteAberto,
      abrirModalSuporte,
      fecharModalSuporte,
      modalPrivacidadeAberto,
      abrirModalPrivacidade,
      fecharModalPrivacidade,
      modalNotificacoesAberto,
      abrirModalNotificacoes,
      fecharModalNotificacoes,
      modalDefinirMetaAberto,
      abrirModalDefinirMeta,
      fecharModalDefinirMeta,
      vendaSelecionadaDetalhe,
      abrirDetalhesVenda,
      fecharDetalhesVenda,
      funcionalidadeBloqueadaModal,
      abrirModalUpgradePlano,
      fecharModalUpgradePlano,
    }),
    [
      abaAtiva,
      mudarAba,
      perfilUtilizador,
      definirPerfilUtilizador,
      modalNovaVendaAberto,
      modalNovoProdutoAberto,
      modalNovoFiadoAberto,
      modalDefinicoesAberto,
      modalSuporteAberto,
      modalPrivacidadeAberto,
      modalNotificacoesAberto,
      modalDefinirMetaAberto,
      vendaSelecionadaDetalhe,
      funcionalidadeBloqueadaModal,
      abrirModalNovaVenda,
      fecharModalNovaVenda,
      abrirModalNovoProduto,
      fecharModalNovoProduto,
      abrirModalNovoFiado,
      fecharModalNovoFiado,
      abrirModalDefinicoes,
      fecharModalDefinicoes,
      abrirModalSuporte,
      fecharModalSuporte,
      abrirModalPrivacidade,
      fecharModalPrivacidade,
      abrirModalNotificacoes,
      fecharModalNotificacoes,
      abrirModalDefinirMeta,
      fecharModalDefinirMeta,
      abrirDetalhesVenda,
      fecharDetalhesVenda,
      abrirModalUpgradePlano,
      fecharModalUpgradePlano,
    ],
  );

  const valorAuth = useMemo<ContextoAuthTipo>(
    () => ({
      estaBloqueado,
      pinCode,
      desbloquearApp,
      bloquearApp,
      alterarPin,
      fase,
      ecraEntrada,
      verificandoRegisto,
      onboardingConcluido,
      nomeUtilizador,
      nomeLoja,
      fotoPerfil,
      definirFotoPerfil,
      avancarAposAbertura,
      concluirApresentacao,
      abrirApresentacao,
      abrirEcraLogin,
      abrirEcraCadastro,
      iniciarSessao,
      terminarSessao,
      registarNovaLojaAPI,
    }),
    [
      estaBloqueado,
      pinCode,
      desbloquearApp,
      bloquearApp,
      alterarPin,
      fase,
      ecraEntrada,
      verificandoRegisto,
      onboardingConcluido,
      nomeUtilizador,
      nomeLoja,
      fotoPerfil,
      definirFotoPerfil,
      avancarAposAbertura,
      concluirApresentacao,
      abrirApresentacao,
      abrirEcraLogin,
      abrirEcraCadastro,
      iniciarSessao,
      terminarSessao,
      registarNovaLojaAPI,
    ],
  );

  return (
    <ContextoDados.Provider value={valorDados}>
      <ContextoUI.Provider value={valorUI}>
        <ContextoAuth.Provider value={valorAuth}>
          {children}
        </ContextoAuth.Provider>
      </ContextoUI.Provider>
    </ContextoDados.Provider>
  );
};
