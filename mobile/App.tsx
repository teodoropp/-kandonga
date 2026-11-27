import React, { useEffect, useRef } from 'react';
import { StatusBar, StyleSheet, View, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { ProvedorAplicacao, useAuth, useUI } from './src/contexto/ContextoAplicacao';
import { ProvedorIdioma } from './src/contexto/ContextoIdioma';
import { Cores } from './src/constantes/Cores';
import { AbaNavegacao } from './src/tipos/Modelos';
import { animarEntradaEcran } from './src/utilitarios/Animacoes';

// Fluxo de Abertura (logo → apresentação → login/cadastro → PIN)
import { EcraAbertura } from './src/ecras/EcraAbertura';
import { EcraApresentacao } from './src/ecras/EcraApresentacao';
import { EcraLogin } from './src/ecras/EcraLogin';

// Ecrãs Principais
import { EcraInicio } from './src/ecras/EcraInicio';
import { EcraVendas } from './src/ecras/EcraVendas';
import { EcraProdutos } from './src/ecras/EcraProdutos';
import { EcraRelatorios } from './src/ecras/EcraRelatorios';
import { EcraFornecedores } from './src/ecras/EcraFornecedores';
import { EcraSubscricao } from './src/ecras/EcraSubscricao';
import { EcraBloqueioPin } from './src/ecras/EcraBloqueioPin';
import { EcraCadastro } from './src/ecras/EcraCadastro';

// Componentes Globais
import { BarraNavegacaoInferior } from './src/componentes/BarraNavegacaoInferior';

// Diálogos & Modais Globais
import { ModalNovaVenda } from './src/dialogos/ModalNovaVenda';
import { ModalNovoProduto } from './src/dialogos/ModalNovoProduto';
import { ModalRegistarFiado } from './src/dialogos/ModalRegistarFiado';
import { ModalDefinicoesConta } from './src/dialogos/ModalDefinicoesConta';
import { ModalApoioCliente } from './src/dialogos/ModalApoioCliente';
import { ModalPoliticaPrivacidade } from './src/dialogos/ModalPoliticaPrivacidade';
import { ModalDetalhesVenda } from './src/dialogos/ModalDetalhesVenda';
import { ModalNotificacoes } from './src/dialogos/ModalNotificacoes';
import { ModalDefinirMeta } from './src/dialogos/ModalDefinirMeta';
import { ModalUpgradePlano } from './src/dialogos/ModalUpgradePlano';

/** Ordem das abas — usada para decidir a direção do slide. */
const ORDEM_ABAS: AbaNavegacao[] = ['INICIO', 'VENDAS', 'PRODUTOS', 'RELATORIOS'];

/** Devolve o ecrã correspondente a uma aba. */
const EcraDaAba: React.FC<{ aba: AbaNavegacao }> = ({ aba }) => {
  switch (aba) {
    case 'VENDAS':
      return <EcraVendas />;
    case 'PRODUTOS':
      return <EcraProdutos />;
    case 'RELATORIOS':
      return <EcraRelatorios />;
    case 'FORNECEDORES':
      return <EcraFornecedores />;
    case 'SUBSCRICAO':
      return <EcraSubscricao />;
    default:
      return <EcraInicio />;
  }
};

/**
 * involvement do ecrã activo com transição.
 *
 * Entra com fade + slide lateral na direcção em que o utilizador navegou
 * (avançar = da esquerda para a direita, voltar = o contrário).
 */
const EcraAnimado: React.FC<{ aba: AbaNavegacao }> = ({ aba }) => {
  const abaAnterior = useRef<AbaNavegacao>(aba);
  const opacidade = useRef(new Animated.Value(1)).current;
  const traducao = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const indiceActual = ORDEM_ABAS.indexOf(aba);
    const indiceAnterior = ORDEM_ABAS.indexOf(abaAnterior.current);
    const avancou = indiceActual >= indiceAnterior;

    animarEntradaEcran(opacidade, traducao, avancou ? 1 : -1);
    abaAnterior.current = aba;
  }, [aba, opacidade, traducao]);

  return (
    <Animated.View
      style={[
        estilos.ecraAnimado,
        { opacity: opacidade, transform: [{ translateX: traducao }] },
      ]}>
      <EcraDaAba aba={aba} />
    </Animated.View>
  );
};

const AplicacaoPrincipal: React.FC = () => {
  // Este componente só precisa do fluxo de autenticação e do estado da UI —
  // não re-renderiza quando os dados do negócio mudam.
  const { verificandoRegisto, fase, ecraEntrada } = useAuth();
  const {
    abaAtiva,
    mudarAba,
    // Modais montados apenas quando abertos (evita ~5.300 linhas sempre ativas)
    modalNovaVendaAberto,
    modalNovoProdutoAberto,
    modalNovoFiadoAberto,
    modalDefinicoesAberto,
    fecharModalDefinicoes,
    abrirModalSuporte,
    modalSuporteAberto,
    fecharModalSuporte,
    abrirModalPrivacidade,
    modalPrivacidadeAberto,
    fecharModalPrivacidade,
    modalNotificacoesAberto,
    fecharModalNotificacoes,
    modalDefinirMetaAberto,
    vendaSelecionadaDetalhe,
    fecharDetalhesVenda,
    funcionalidadeBloqueadaModal,
    fecharModalUpgradePlano,
  } = useUI();

  // 1. Ainda está a ler o armazenamento local (token / PIN / onboarding)
  if (verificandoRegisto) {
    return (
      <View style={[estilos.safeArea, { backgroundColor: Cores.fundoEcra }]}>
        <ActivityIndicator size="large" color={Cores.primaria} />
      </View>
    );
  }

  // 2. Fluxo de arranque: logo → apresentação → login/cadastro → PIN
  switch (fase) {
    case 'ABERTURA':
      return <EcraAbertura />;

    case 'APRESENTACAO':
      return <EcraApresentacao />;

    case 'ENTRADA':
      return ecraEntrada === 'CADASTRO' ? <EcraCadastro /> : <EcraLogin />;

    case 'PIN':
      return <EcraBloqueioPin />;

    default:
      break;
  }

  // 3. Aplicação a funcionar
  return (
    <SafeAreaView style={estilos.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Cores.fundoEcra} />

      <View style={estilos.wrapperMobile}>
        <View style={estilos.contentorCorpo}>
          <EcraAnimado aba={abaAtiva} />
        </View>

        {/* Barra de Navegação Inferior */}
        <BarraNavegacaoInferior />
      </View>

      {/* Diálogos e Modais Globais — montados só enquanto visíveis */}
      {modalNovaVendaAberto && <ModalNovaVenda />}
      {modalNovoProdutoAberto && <ModalNovoProduto />}
      {modalNovoFiadoAberto && <ModalRegistarFiado />}

      {modalDefinicoesAberto && (
        <ModalDefinicoesConta
          visivel={modalDefinicoesAberto}
          aoFechar={fecharModalDefinicoes}
          aoAbrirSuporte={abrirModalSuporte}
          aoAbrirPrivacidade={abrirModalPrivacidade}
        />
      )}

      {modalSuporteAberto && (
        <ModalApoioCliente visivel={modalSuporteAberto} aoFechar={fecharModalSuporte} />
      )}

      {modalPrivacidadeAberto && (
        <ModalPoliticaPrivacidade
          visivel={modalPrivacidadeAberto}
          aoFechar={fecharModalPrivacidade}
        />
      )}

      {vendaSelecionadaDetalhe && (
        <ModalDetalhesVenda
          venda={vendaSelecionadaDetalhe}
          aoFechar={fecharDetalhesVenda}
        />
      )}

      {modalNotificacoesAberto && (
        <ModalNotificacoes
          visivel={modalNotificacoesAberto}
          aoFechar={fecharModalNotificacoes}
        />
      )}

      {modalDefinirMetaAberto && <ModalDefinirMeta />}

      {funcionalidadeBloqueadaModal && (
        <ModalUpgradePlano
          visivel={funcionalidadeBloqueadaModal !== null}
          funcionalidade={funcionalidadeBloqueadaModal}
          aoFechar={fecharModalUpgradePlano}
          aoVerPlanos={() => {
            fecharModalUpgradePlano();
            fecharModalDefinicoes();
            mudarAba('SUBSCRICAO');
          }}
        />
      )}
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ProvedorIdioma>
        <ProvedorAplicacao>
          <AplicacaoPrincipal />
        </ProvedorAplicacao>
      </ProvedorIdioma>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A', // Fundo elegante em ecrãs ultra-largos
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrapperMobile: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    backgroundColor: Cores.fundoEcra,
  },
  contentorCorpo: {
    flex: 1,
    overflow: 'hidden', // o slide da troca de aba não deve "transbordar"
  },
  ecraAnimado: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});