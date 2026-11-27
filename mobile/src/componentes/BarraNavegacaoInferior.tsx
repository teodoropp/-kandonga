import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal, Animated, Pressable } from 'react-native';
import { Cores } from '../constantes/Cores';
import { AbaNavegacao } from '../tipos/Modelos';
import { useUI } from '../contexto/ContextoAplicacao';
import { useIdioma } from '../contexto/ContextoIdioma';
import { IconeApp } from './IconeApp';
import { useToque, Curvas, DURACAO } from '../utilitarios/Animacoes';

/** Abas visíveis na barra (o espaço central é ocupado pelo botão "+"). */
const ABAS_BARRA: { chave: AbaNavegacao; rotulo: string; icone: any; iconeAtivo: any }[] = [
  { chave: 'INICIO', rotulo: 'Início', icone: 'inicio', iconeAtivo: 'inicio-ativo' },
  { chave: 'VENDAS', rotulo: 'Vendas', icone: 'vendas', iconeAtivo: 'vendas-ativo' },
  { chave: 'PRODUTOS', rotulo: 'Produtos', icone: 'produtos', iconeAtivo: 'produtos-ativo' },
  { chave: 'RELATORIOS', rotulo: 'Relatórios', icone: 'relatorios', iconeAtivo: 'relatorios-ativo' },
];

/**
 * Item individual da barra.
 * Separado para poder usar o hook `useToque` (hooks não podem estar em loops).
 */
const ItemAba: React.FC<{
  rotulo: string;
  icone: any;
  iconeAtivo: any;
  activo: boolean;
  aoTocar: () => void;
}> = ({ rotulo, icone, iconeAtivo, activo, aoTocar }) => {
  const { animatedStyle, onPressIn, onPressOut } = useToque(0.88);

  // "Pop" no ícone quando fica activo
  const escala = useRef(new Animated.Value(1)).current;
  const deslocamento = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(escala, {
        toValue: activo ? 1.18 : 1,
        friction: 6,
        tension: 140,
        useNativeDriver: true,
      }),
      Animated.timing(deslocamento, {
        toValue: activo ? -2 : 0,
        duration: DURACAO.rapida,
        easing: Curvas.entrada,
        useNativeDriver: true,
      }),
    ]).start();
  }, [activo, escala, deslocamento]);

  return (
    <Animated.View style={[estilos.itemAba, animatedStyle]} {...{ onPressIn, onPressOut }}>
      <Pressable onPress={aoTocar} style={estilos.areaToque} hitSlop={{ top: 8, bottom: 8 }}>
        <Animated.View
          style={{
            transform: [{ scale: escala }, { translateY: deslocamento }],
          }}>
          <IconeApp
            nome={activo ? iconeAtivo : icone}
            tamanho={22}
            cor={activo ? Cores.primaria : '#64748B'}
          />
        </Animated.View>

        <Text style={[estilos.rotuloAba, activo && estilos.rotuloAtivo]}>{rotulo}</Text>
      </Pressable>
    </Animated.View>
  );
};

/** Botão central "+" com rotação suave entre abrir/fechar. */
const BotaoFlutuante: React.FC<{ aberto: boolean; aoAlternar: () => void }> = ({
  aberto,
  aoAlternar,
}) => {
  const escala = useRef(new Animated.Value(1)).current;
  const rotacao = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(rotacao, {
      toValue: aberto ? 1 : 0,
      friction: 7,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [aberto, rotacao]);

  const aoPressionar = () => {
    Animated.sequence([
      Animated.timing(escala, {
        toValue: 0.88,
        duration: DURACAO.instantaneo,
        easing: Curvas.material,
        useNativeDriver: true,
      }),
      Animated.spring(escala, {
        toValue: 1,
        friction: 5,
        tension: 140,
        useNativeDriver: true,
      }),
    ]).start();
    aoAlternar();
  };

  return (
    <Animated.View
      style={[
        estilos.botaoFlutuante,
        aberto && estilos.botaoFlutuanteAtivo,
        {
          transform: [
            { scale: escala },
            {
              rotate: rotacao.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '90deg'],
              }),
            },
          ],
        },
      ]}>
      <Pressable onPress={aoPressionar} style={estilos.areaToque}>
        <IconeApp nome="mais" tamanho={24} cor={Cores.branco} />
      </Pressable>
    </Animated.View>
  );
};

export const BarraNavegacaoInferior: React.FC = () => {
  // Só depende do estado de UI — não re-renderiza quando mudam os dados.
  const {
    abaAtiva,
    mudarAba,
    abrirModalNovaVenda,
    abrirModalNovoProduto,
    abrirModalNovoFiado
  } = useUI();

  const [menuRapidoAberto, setMenuRapidoAberto] = useState(false);
  const { t } = useIdioma();

  const abasTraduzidas = [
    { chave: 'INICIO' as AbaNavegacao, rotulo: t('nav.inicio'), icone: 'inicio', iconeAtivo: 'inicio-ativo' },
    { chave: 'VENDAS' as AbaNavegacao, rotulo: t('nav.vendas'), icone: 'vendas', iconeAtivo: 'vendas-ativo' },
    { chave: 'PRODUTOS' as AbaNavegacao, rotulo: t('nav.produtos'), icone: 'produtos', iconeAtivo: 'produtos-ativo' },
    { chave: 'RELATORIOS' as AbaNavegacao, rotulo: t('nav.relatorios'), icone: 'relatorios', iconeAtivo: 'relatorios-ativo' },
  ];

  /** Posição horizontal (em %) da barra verde, interpolada entre abas. */
  const posicaoIndicador = useRef(new Animated.Value(0)).current;

  const indiceActivo = Math.max(
    0,
    ABAS_BARRA.findIndex(a => a.chave === abaAtiva)
  );
  // 4 abas ocupa a largura menos o espaço do botão central (60px num ecrã de ~460)
  const larguraUtil = 75; // % reservado às abas (o resto é o espaço do "+")
  const passo = larguraUtil / (ABAS_BARRA.length - 1);

  useEffect(() => {
    Animated.timing(posicaoIndicador, {
      toValue: indiceActivo * passo,
      duration: DURACAO.normal,
      easing: Curvas.entrada,
      useNativeDriver: true,
    }).start();
  }, [indiceActivo, passo, posicaoIndicador]);

  const executarAcaoRapida = (acao: 'VENDA' | 'PRODUTO' | 'FIADO') => {
    setMenuRapidoAberto(false);
    if (acao === 'VENDA') abrirModalNovaVenda();
    if (acao === 'PRODUTO') abrirModalNovoProduto();
    if (acao === 'FIADO') abrirModalNovoFiado();
  };

  return (
    <>
      <View style={estilos.contentorPrincipal}>
        {/* Barra de Abas Inferior */}
        <View style={estilos.barra}>
          {/* Indicador verde que desliza para a aba activa */}
          <Animated.View
            pointerEvents="none"
            style={[
              estilos.indicadorDeslizante,
              {
                left: posicaoIndicador.interpolate({
                  inputRange: [0, larguraUtil],
                  outputRange: ['4%', `${larguraUtil - 4}%`],
                  extrapolate: 'clamp',
                }),
              },
            ]}
          />

          {abasTraduzidas.slice(0, 2).map(aba => (
            <ItemAba
              key={aba.chave}
              rotulo={aba.rotulo}
              icone={aba.icone}
              iconeAtivo={aba.iconeAtivo}
              activo={abaAtiva === aba.chave}
              aoTocar={() => mudarAba(aba.chave)}
            />
          ))}

          {/* Espaço reservado para o Botão Flutuante (+) */}
          <View style={estilos.espacoBotaoCentral} />

          {abasTraduzidas.slice(2).map(aba => (
            <ItemAba
              key={aba.chave}
              rotulo={aba.rotulo}
              icone={aba.icone}
              iconeAtivo={aba.iconeAtivo}
              activo={abaAtiva === aba.chave}
              aoTocar={() => mudarAba(aba.chave)}
            />
          ))}
        </View>

        {/* Botão Flutuante Central Redondo Verde (+) */}
        <BotaoFlutuante
          aberto={menuRapidoAberto}
          aoAlternar={() => setMenuRapidoAberto((ant) => !ant)}
        />
      </View>

      {/* Overlay de Ações Rápidas (idêntico ao Android nativo) */}
      <Modal
        visible={menuRapidoAberto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuRapidoAberto(false)}
      >
        <TouchableOpacity
          style={estilos.mascaraModal}
          activeOpacity={1}
          onPress={() => setMenuRapidoAberto(false)}
        >
          <View style={estilos.contentorCartoesAcao}>
            {/* Ação 1: Registrar Fiado */}
            <TouchableOpacity
              style={estilos.cardAcao}
              onPress={() => executarAcaoRapida('FIADO')}
              activeOpacity={0.85}
            >
              <View style={[estilos.circuloIconeAcao, { backgroundColor: '#FFE4E6' }]}>
                <IconeApp nome="adicionar-fiado" tamanho={24} cor="#842225" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloCardAcao}>{t('nav.registarFiado')}</Text>
                <Text style={estilos.subtituloCardAcao}>{t('nav.registarFiadoDesc')}</Text>
              </View>
            </TouchableOpacity>

            {/* Ação 2: Adicionar Produto */}
            <TouchableOpacity
              style={estilos.cardAcao}
              onPress={() => executarAcaoRapida('PRODUTO')}
              activeOpacity={0.85}
            >
              <View style={[estilos.circuloIconeAcao, { backgroundColor: '#D5E3FD' }]}>
                <IconeApp nome="adicionar-produto" tamanho={24} cor="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloCardAcao}>{t('nav.adicionarProduto')}</Text>
                <Text style={estilos.subtituloCardAcao}>{t('nav.adicionarProdutoDesc')}</Text>
              </View>
            </TouchableOpacity>

            {/* Ação 3: Nova Venda (Destaque Principal Verde) */}
            <TouchableOpacity
              style={[estilos.cardAcao, estilos.cardAcaoDestaque]}
              onPress={() => executarAcaoRapida('VENDA')}
              activeOpacity={0.85}
            >
              <View style={[estilos.circuloIconeAcao, { backgroundColor: '#00422B' }]}>
                <IconeApp nome="carrinho" tamanho={24} cor="#6FFBBE" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[estilos.tituloCardAcao, { color: '#FFFFFF' }]}>{t('nav.novaVenda')}</Text>
                <Text style={[estilos.subtituloCardAcao, { color: 'rgba(255, 255, 255, 0.85)' }]}>
                  {t('nav.novaVendaDesc')}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Botão Fechar Central Verde com X */}
            <TouchableOpacity
              style={estilos.botaoFecharMenu}
              onPress={() => setMenuRapidoAberto(false)}
              activeOpacity={0.85}
            >
              <IconeApp nome="fechar" tamanho={22} cor="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const estilos = StyleSheet.create({
  contentorPrincipal: {
    position: 'relative',
    backgroundColor: 'transparent',
  },
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 66,
    backgroundColor: '#F4FBF7',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  indicadorDeslizante: {
    position: 'absolute',
    bottom: 0,
    width: 22,
    height: 3,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    backgroundColor: Cores.primaria,
  },
  areaToque: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 3,
  },
  itemAba: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotuloAba: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  rotuloAtivo: {
    color: '#006C49',
    fontWeight: '800',
  },
  espacoBotaoCentral: {
    width: 60,
  },
  botaoFlutuante: {
    position: 'absolute',
    top: -24,
    left: '50%',
    marginLeft: -28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006C49',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 3,
    borderColor: '#F4FBF7',
  },
  botaoFlutuanteAtivo: {
    backgroundColor: '#1E293B',
  },
  mascaraModal: {
    flex: 1,
    backgroundColor: 'rgba(19, 27, 46, 0.65)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 24,
  },
  contentorCartoesAcao: {
    width: '100%',
    maxWidth: 420,
    paddingHorizontal: 20,
    gap: 12,
    alignItems: 'center',
  },
  cardAcao: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  cardAcaoDestaque: {
    backgroundColor: '#009665',
    borderColor: '#009665',
  },
  circuloIconeAcao: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tituloCardAcao: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  subtituloCardAcao: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  setaCardAcao: {
    fontSize: 22,
    color: '#94A3B8',
    fontWeight: '300',
  },
  botaoFecharMenu: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
});
