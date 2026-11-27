import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStock } from '../contexto/ContextoAplicacao';
import { IconeApp } from '../componentes/IconeApp';

const CATEGORIAS_KOTLIN = [
  'Alimentação',
  'Animais',
  'Bebé',
  'Bebidas',
  'Carnes',
  'Congelados',
  'Cosméticos',
  'Electrodomésticos',
  'Escritório',
  'Frutas',
  'Higiene Pessoal',
  'Lacticínios',
  'Legumes',
  'Limpeza',
  'Padaria',
  'Peixaria',
  'Produtos Regionais PALOP',
  'Snacks e Cantina',
  'Tabacaria',
  'Utilidades Domésticas',
  'Outros',
];

const UNIDADES_KOTLIN = [
  'UN',
  'un',
  'Kg',
  'kg',
  'g',
  'L',
  'ml',
  'Pacote',
  'pacote',
  'Caixa',
  'caixa',
  'Frasco',
  'Lata',
  'Saco',
  'Rolo',
  'Resma',
  'Maço',
  'Porção',
  'Fatia',
  'Chávena',
  'Copo',
  'Garrafa',
];

export const ModalNovoProduto: React.FC = () => {
  const { modalNovoProdutoAberto, fecharModalNovoProduto, adicionarNovoProduto } = useStock();

  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('Alimentação');
  const [quantidade, setQuantidade] = useState('');
  const [unidade, setUnidade] = useState('un');
  const [precoCusto, setPrecoCusto] = useState('');
  const [precoVenda, setPrecoVenda] = useState('');
  const [limiteMinimoStock, setLimiteMinimoStock] = useState('5');

  const [isError, setIsError] = useState(false);
  const [showCategorySheet, setShowCategorySheet] = useState(false);
  const [showUnitSheet, setShowUnitSheet] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  // Laser animation for scanner
  const laserAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (showScanner) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(laserAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(laserAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      laserAnim.setValue(0);
    }
  }, [showScanner]);

  const resetarFormulario = () => {
    setNome('');
    setCategoria('Alimentação');
    setQuantidade('');
    setUnidade('un');
    setPrecoCusto('');
    setPrecoVenda('');
    setLimiteMinimoStock('5');
    setIsError(false);
    setShowCategorySheet(false);
    setShowUnitSheet(false);
    setShowScanner(false);
  };

  const fechar = () => {
    resetarFormulario();
    fecharModalNovoProduto();
  };

  const salvar = () => {
    const qtyVal = parseFloat(quantidade);
    const sellVal = parseFloat(precoVenda);
    const costVal = parseFloat(precoCusto) || 0;
    const minVal = parseFloat(limiteMinimoStock) || 5;

    if (!nome.trim() || isNaN(sellVal) || isNaN(qtyVal) || !quantidade.trim() || !precoVenda.trim()) {
      setIsError(true);
      Alert.alert(
        'Aviso',
        'Por favor, preencha todos os campos obrigatórios (*)'
      );
      return;
    }

    adicionarNovoProduto({
      nome: nome.trim(),
      categoria,
      quantidadeStock: Math.max(0, qtyVal),
      unidade,
      precoCusto: Math.max(0, costVal),
      precoVenda: Math.max(0, sellVal),
      limiteMinimoStock: Math.max(0, minVal),
    });

    Alert.alert('Sucesso', 'Produto adicionado ao estoque com sucesso!');
    fechar();
  };

  return (
    <Modal
      visible={modalNovoProdutoAberto}
      animationType="slide"
      transparent={false}
      onRequestClose={fechar}
    >
      <SafeAreaView style={estilos.ecraPrincipal}>
        <KeyboardAvoidingView
          style={estilos.tecladoWrapper}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header Row - Igual ao Kotlin */}
          <View style={estilos.linhaCabecalho}>
            <View style={estilos.blocoEsquerdaCabecalho}>
              <TouchableOpacity
                onPress={fechar}
                style={estilos.botaoVoltar}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <IconeApp nome="seta-esquerda" tamanho={28} cor="#1E2134" />
              </TouchableOpacity>
              <View>
                <Text style={estilos.tituloNovoProduto}>Novo Produto</Text>
                <Text style={estilos.subtituloNovoProduto}>Adicionar ao estoque</Text>
              </View>
            </View>

            {/* Botão Ler Código */}
            <TouchableOpacity
              style={estilos.botaoLerCodigo}
              onPress={() => setShowScanner(true)}
              activeOpacity={0.8}
            >
              <IconeApp nome="codigo-barras" tamanho={20} cor="#006C49" />
              <Text style={estilos.textoBotaoLerCodigo}>Ler Código</Text>
            </TouchableOpacity>
          </View>

          {/* Form Fields (Scrollable) */}
          <ScrollView
            style={estilos.scrollFormulario}
            contentContainerStyle={estilos.scrollConteudo}
            showsVerticalScrollIndicator={false}
          >
            {/* Nome do Produto * */}
            <View style={estilos.blocoCampo}>
              <Text style={estilos.rotuloCampo}>Nome do Produto *</Text>
              <View
                style={[
                  estilos.caixaInput,
                  isError && !nome.trim() ? estilos.caixaInputErro : null,
                ]}
              >
                <IconeApp nome="caixa" tamanho={22} cor="#75799C" />
                <TextInput
                  style={estilos.inputTexto}
                  placeholder="Ex: Arroz Luxo 5kg"
                  placeholderTextColor="#75799C"
                  value={nome}
                  onChangeText={(txt) => {
                    setNome(txt);
                    if (txt.trim()) setIsError(false);
                  }}
                />
              </View>
            </View>

            {/* Categoria Selector */}
            <View style={estilos.blocoCampo}>
              <Text style={estilos.rotuloCampo}>Categoria</Text>
              <TouchableOpacity
                style={estilos.caixaSeletor}
                onPress={() => setShowCategorySheet(true)}
                activeOpacity={0.75}
              >
                <View style={estilos.linhaInternaSeletor}>
                  <IconeApp nome="categoria" tamanho={22} cor="#75799C" />
                  <Text style={estilos.valorSeletor}>{categoria}</Text>
                </View>
                <IconeApp nome="seta-baixo" tamanho={20} cor="#5E627E" />
              </TouchableOpacity>
            </View>

            {/* Prices Row: Preço de Venda * e Preço de Custo */}
            <View style={estilos.linhaCamposDupla}>
              <View style={{ flex: 1 }}>
                <Text style={estilos.rotuloCampo}>Preço de Venda (Kz) *</Text>
                <View
                  style={[
                    estilos.caixaInput,
                    isError && !precoVenda.trim() ? estilos.caixaInputErro : null,
                  ]}
                >
                  <TextInput
                    style={estilos.inputTexto}
                    placeholder="0"
                    placeholderTextColor="#75799C"
                    keyboardType="numeric"
                    value={precoVenda}
                    onChangeText={setPrecoVenda}
                  />
                </View>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={estilos.rotuloCampo}>Preço de Custo (Kz)</Text>
                <View style={estilos.caixaInput}>
                  <TextInput
                    style={estilos.inputTexto}
                    placeholder="0"
                    placeholderTextColor="#75799C"
                    keyboardType="numeric"
                    value={precoCusto}
                    onChangeText={setPrecoCusto}
                  />
                </View>
              </View>
            </View>

            {/* Stock Row: Stock Inicial * e Stock Mínimo */}
            <View style={estilos.linhaCamposDupla}>
              <View style={{ flex: 1 }}>
                <Text style={estilos.rotuloCampo}>Stock Inicial *</Text>
                <View
                  style={[
                    estilos.caixaInput,
                    isError && !quantidade.trim() ? estilos.caixaInputErro : null,
                  ]}
                >
                  <TextInput
                    style={estilos.inputTexto}
                    placeholder="0"
                    placeholderTextColor="#75799C"
                    keyboardType="numeric"
                    value={quantidade}
                    onChangeText={setQuantidade}
                  />
                </View>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={estilos.rotuloCampo}>Stock Mínimo</Text>
                <View style={estilos.caixaInput}>
                  <TextInput
                    style={estilos.inputTexto}
                    placeholder="5"
                    placeholderTextColor="#75799C"
                    keyboardType="numeric"
                    value={limiteMinimoStock}
                    onChangeText={setLimiteMinimoStock}
                  />
                </View>
              </View>
            </View>

            {/* Unidade de Medida Selector */}
            <View style={estilos.blocoCampo}>
              <Text style={estilos.rotuloCampo}>Unidade de Medida</Text>
              <TouchableOpacity
                style={estilos.caixaSeletor}
                onPress={() => setShowUnitSheet(true)}
                activeOpacity={0.75}
              >
                <View style={estilos.linhaInternaSeletor}>
                  <IconeApp nome="camadas" tamanho={22} cor="#75799C" />
                  <Text style={estilos.valorSeletor}>{unidade}</Text>
                </View>
                <IconeApp nome="seta-baixo" tamanho={20} cor="#5E627E" />
              </TouchableOpacity>
            </View>

            <View style={{ height: 16 }} />
          </ScrollView>

          {/* Bottom Action Button: Salvar Produto */}
          <View style={estilos.barraInferior}>
            <TouchableOpacity
              style={estilos.botaoSalvarProduto}
              onPress={salvar}
              activeOpacity={0.85}
            >
              <Text style={estilos.textoBotaoSalvarProduto}>Salvar Produto</Text>
            </TouchableOpacity>
          </View>

          {/* Categoria Bottom Sheet Modal */}
          <Modal
            visible={showCategorySheet}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowCategorySheet(false)}
          >
            <View style={estilos.fundoMascaraModal}>
              <TouchableOpacity
                style={estilos.areaFechoBackdrop}
                activeOpacity={1}
                onPress={() => setShowCategorySheet(false)}
              />
              <View style={estilos.janelaBottomSheet}>
                {/* Pega central */}
                <View style={estilos.barraPega} />

                <Text style={estilos.tituloBottomSheet}>Categoria</Text>

                <ScrollView
                  style={estilos.scrollBottomSheet}
                  showsVerticalScrollIndicator={false}
                >
                  {CATEGORIAS_KOTLIN.map((cat) => {
                    const isSelected = categoria === cat;
                    return (
                      <View key={cat}>
                        <TouchableOpacity
                          style={estilos.itemLinhaBottomSheet}
                          onPress={() => {
                            setCategoria(cat);
                            setShowCategorySheet(false);
                          }}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              estilos.textoItemBottomSheet,
                              isSelected && estilos.textoItemSelecionado,
                            ]}
                          >
                            {cat}
                          </Text>
                          {isSelected && (
                            <IconeApp nome="check" tamanho={20} cor="#006C49" />
                          )}
                        </TouchableOpacity>
                        <View style={estilos.divisorHorizontal} />
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            </View>
          </Modal>

          {/* Unidade de Medida Bottom Sheet Modal */}
          <Modal
            visible={showUnitSheet}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowUnitSheet(false)}
          >
            <View style={estilos.fundoMascaraModal}>
              <TouchableOpacity
                style={estilos.areaFechoBackdrop}
                activeOpacity={1}
                onPress={() => setShowUnitSheet(false)}
              />
              <View style={estilos.janelaBottomSheet}>
                {/* Pega central */}
                <View style={estilos.barraPega} />

                <Text style={estilos.tituloBottomSheet}>Unidade de Medida</Text>

                <ScrollView
                  style={estilos.scrollBottomSheet}
                  showsVerticalScrollIndicator={false}
                >
                  {UNIDADES_KOTLIN.map((u) => {
                    const isSelected = unidade === u;
                    return (
                      <View key={u}>
                        <TouchableOpacity
                          style={estilos.itemLinhaBottomSheet}
                          onPress={() => {
                            setUnidade(u);
                            setShowUnitSheet(false);
                          }}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              estilos.textoItemBottomSheet,
                              isSelected && estilos.textoItemSelecionado,
                            ]}
                          >
                            {u}
                          </Text>
                          {isSelected && (
                            <IconeApp nome="check" tamanho={20} cor="#006C49" />
                          )}
                        </TouchableOpacity>
                        <View style={estilos.divisorHorizontal} />
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            </View>
          </Modal>

          {/* Scanner de Código de Barras Overlay Modal */}
          <Modal
            visible={showScanner}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setShowScanner(false)}
          >
            <View style={estilos.overlayScanner}>
              <View style={estilos.contentorScanner}>
                <Text style={estilos.tituloScanner}>Escanear Código de Barras</Text>
                <Text style={estilos.subtituloScanner}>
                  Aponte a câmera para o código de barras do produto
                </Text>

                {/* Caixa da Câmara / Mira */}
                <View style={estilos.miraScanner}>
                  {/* Linha laser animada */}
                  <Animated.View
                    style={[
                      estilos.laserLinha,
                      {
                        transform: [
                          {
                            translateY: laserAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [-120, 120],
                            }),
                          },
                        ],
                      },
                    ]}
                  />

                  {/* Barras decorativas centrais */}
                  <View style={estilos.barrasDecorativas}>
                    {[8, 16, 6, 12, 6, 16, 8].map((largura, i) => (
                      <View
                        key={i}
                        style={[
                          estilos.barraDecorativa,
                          { width: largura, height: 70 },
                        ]}
                      />
                    ))}
                  </View>
                </View>

                <Text style={estilos.rotuloSimulacao}>
                  Ou simule leituras rápidas para teste:
                </Text>

                {/* Botões de Leitura Rápida */}
                <View style={estilos.linhaBotoesSimulacao}>
                  <TouchableOpacity
                    style={estilos.botaoSimularLeitura}
                    onPress={() => {
                      setNome('Arroz Luxo 5kg');
                      setCategoria('Alimentação');
                      setUnidade('un');
                      setPrecoCusto('1500');
                      setPrecoVenda('2500');
                      setQuantidade('50');
                      setLimiteMinimoStock('10');
                      setShowScanner(false);
                      Alert.alert('Sucesso', 'Arroz Luxo 5kg lido com sucesso!');
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={estilos.textoBotaoSimulacao}>Arroz 5kg</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={estilos.botaoSimularLeitura}
                    onPress={() => {
                      setNome('Coca-Cola 2L');
                      setCategoria('Bebidas');
                      setUnidade('un');
                      setPrecoCusto('800');
                      setPrecoVenda('1200');
                      setQuantidade('100');
                      setLimiteMinimoStock('15');
                      setShowScanner(false);
                      Alert.alert('Sucesso', 'Coca-Cola 2L lido com sucesso!');
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={estilos.textoBotaoSimulacao}>Coca-Cola</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={estilos.botaoCancelarScanner}
                  onPress={() => setShowScanner(false)}
                  activeOpacity={0.7}
                >
                  <Text style={estilos.textoCancelarScanner}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  ecraPrincipal: {
    flex: 1,
    backgroundColor: '#F7F8FC',
  },
  tecladoWrapper: {
    flex: 1,
  },
  linhaCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: '#F7F8FC',
  },
  blocoEsquerdaCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  botaoVoltar: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginRight: 4,
  },
  tituloNovoProduto: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1E2134',
    letterSpacing: -0.5,
  },
  subtituloNovoProduto: {
    fontSize: 14,
    color: '#75799C',
    fontWeight: '500',
    marginTop: 1,
  },
  botaoLerCodigo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E6F4EA',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 150, 101, 0.5)',
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  textoBotaoLerCodigo: {
    color: '#006C49',
    fontWeight: 'bold',
    fontSize: 14,
  },
  scrollFormulario: {
    flex: 1,
  },
  scrollConteudo: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 16,
  },
  blocoCampo: {
    gap: 8,
  },
  rotuloCampo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#5E627E',
  },
  caixaInput: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    backgroundColor: '#F1F2FC',
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: '#E2E4FA',
    paddingHorizontal: 18,
    gap: 12,
  },
  caixaInputErro: {
    borderColor: '#BA1A1A',
    backgroundColor: '#FFF5F5',
  },
  inputTexto: {
    flex: 1,
    fontSize: 16,
    color: '#1E2134',
    fontWeight: '600',
  },
  caixaSeletor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 54,
    backgroundColor: '#F1F2FC',
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: '#E2E4FA',
    paddingHorizontal: 18,
  },
  linhaInternaSeletor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  valorSeletor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  linhaCamposDupla: {
    flexDirection: 'row',
    gap: 12,
  },
  barraInferior: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F7F8FC',
  },
  botaoSalvarProduto: {
    height: 52,
    borderRadius: 9999,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006C49',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  textoBotaoSalvarProduto: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  // Bottom Sheet
  fundoMascaraModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  areaFechoBackdrop: {
    flex: 1,
  },
  janelaBottomSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 32,
    maxHeight: '75%',
  },
  barraPega: {
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 16,
    width: 40,
    height: 4,
    borderRadius: 100,
    backgroundColor: '#E2E4FA',
  },
  tituloBottomSheet: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E2134',
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  scrollBottomSheet: {
    paddingTop: 8,
  },
  itemLinhaBottomSheet: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
  },
  textoItemBottomSheet: {
    fontSize: 16,
    color: '#5E627E',
  },
  textoItemSelecionado: {
    fontWeight: 'bold',
    color: '#1E2134',
  },
  divisorHorizontal: {
    height: 1,
    backgroundColor: '#F0F1FB',
    marginHorizontal: 24,
  },
  // Scanner Overlay
  overlayScanner: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  contentorScanner: {
    width: '100%',
    alignItems: 'center',
  },
  tituloScanner: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtituloScanner: {
    fontSize: 14,
    color: '#A0AEC0',
    textAlign: 'center',
    marginBottom: 32,
  },
  miraScanner: {
    width: 260,
    height: 260,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#006C49',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  laserLinha: {
    position: 'absolute',
    width: '100%',
    height: 2.5,
    backgroundColor: '#00FF87',
    shadowColor: '#00FF87',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  barrasDecorativas: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  barraDecorativa: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 100,
  },
  rotuloSimulacao: {
    fontSize: 13,
    color: '#CBD5E1',
    marginTop: 32,
    marginBottom: 12,
  },
  linhaBotoesSimulacao: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    maxWidth: 300,
  },
  botaoSimularLeitura: {
    flex: 1,
    height: 46,
    backgroundColor: '#006C49',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotaoSimulacao: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  botaoCancelarScanner: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  textoCancelarScanner: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
