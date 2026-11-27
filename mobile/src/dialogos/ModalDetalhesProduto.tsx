import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cores } from '../constantes/Cores';
import { Produto } from '../tipos/Modelos';
import { IconeApp } from '../componentes/IconeApp';
import { formatarKwanzaSemDecimais } from '../utilitarios/Formatadores';

interface ModalDetalhesProdutoProps {
  produto: Produto | null;
  aoFechar: () => void;
  aoGuardar: (produtoAtualizado: Produto) => void;
}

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

export const ModalDetalhesProduto: React.FC<ModalDetalhesProdutoProps> = ({
  produto,
  aoFechar,
  aoGuardar,
}) => {
  if (!produto) return null;

  const [nome, setNome] = useState(produto.nome);
  const [categoria, setCategoria] = useState(produto.categoria);
  const [quantidade, setQuantidade] = useState(String(produto.quantidadeStock));
  const [unidade, setUnidade] = useState(produto.unidade || 'UN');
  const [precoCusto, setPrecoCusto] = useState(String(produto.precoCusto));
  const [precoVenda, setPrecoVenda] = useState(String(produto.precoVenda));
  const [limiteMinimoStock, setLimiteMinimoStock] = useState(
    String(produto.limiteMinimoStock ?? 5)
  );
  const [houveErro, setHouveErro] = useState(false);

  useEffect(() => {
    if (produto) {
      setNome(produto.nome);
      setCategoria(produto.categoria);
      setQuantidade(String(produto.quantidadeStock));
      setUnidade(produto.unidade || 'UN');
      setPrecoCusto(String(produto.precoCusto));
      setPrecoVenda(String(produto.precoVenda));
      setLimiteMinimoStock(String(produto.limiteMinimoStock ?? 5));
      setHouveErro(false);
    }
  }, [produto]);

  const custoVal = parseFloat(precoCusto) || 0;
  const vendaVal = parseFloat(precoVenda) || 0;
  const lucro = vendaVal - custoVal;
  const percentagemMargem = custoVal > 0 ? (lucro / custoVal) * 100 : 0;
  const qtdAtual = parseFloat(quantidade) || 0;
  const limiteAlerta = parseFloat(limiteMinimoStock) || 0;
  const isStockBaixo = qtdAtual <= limiteAlerta;

  const confirmarAlteracoes = () => {
    if (!nome.trim()) {
      setHouveErro(true);
      Alert.alert('Erro', 'O nome do produto é obrigatório.');
      return;
    }

    const qtdVal = parseFloat(quantidade) || produto.quantidadeStock;
    const custoValParsed = parseFloat(precoCusto) || produto.precoCusto;
    const vendaValParsed = parseFloat(precoVenda) || produto.precoVenda;
    const minVal = parseFloat(limiteMinimoStock) || (produto.limiteMinimoStock ?? 5);

    aoGuardar({
      ...produto,
      nome: nome.trim(),
      categoria,
      quantidadeStock: Math.max(0, qtdVal),
      unidade,
      precoCusto: Math.max(0, custoValParsed),
      precoVenda: Math.max(0, vendaValParsed),
      limiteMinimoStock: Math.max(0, minVal),
    });
  };

  return (
    <Modal
      visible={produto !== null}
      animationType="slide"
      transparent={false}
      onRequestClose={aoFechar}
    >
      <SafeAreaView style={estilos.contentorPrincipal}>
        <KeyboardAvoidingView
          style={estilos.tecladoWrapper}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header Superior - Igual ao Kotlin */}
          <View style={estilos.cabecalho}>
            <TouchableOpacity
              onPress={aoFechar}
              style={estilos.botaoVoltar}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <IconeApp nome="seta-esquerda" tamanho={22} cor="#1E2134" />
            </TouchableOpacity>

            <View style={estilos.infoCabecalho}>
              <Text style={estilos.tituloModal}>Detalhes do Produto</Text>
              <Text style={estilos.subtituloModal}>Visualizar e editar informações</Text>
            </View>

            <View
              style={[
                estilos.badgeStock,
                isStockBaixo ? estilos.badgeStockBaixo : estilos.badgeStockOk,
              ]}
            >
              <Text
                style={[
                  estilos.textoBadgeStock,
                  isStockBaixo ? estilos.textoStockBaixo : estilos.textoStockOk,
                ]}
              >
                {isStockBaixo ? 'Stock Baixo' : 'Stock OK'}
              </Text>
            </View>
          </View>

          {/* Área de Conteúdo Scrollável */}
          <ScrollView
            style={estilos.scrollArea}
            contentContainerStyle={estilos.scrollConteudo}
            showsVerticalScrollIndicator={false}
          >
            {/* Cartão Visual Principal (Big visual header card) */}
            <View style={estilos.cartaoVisualPrincipal}>
              <View style={estilos.avatarCircular}>
                <Text style={estilos.letraAvatar}>
                  {nome.trim().length > 0 ? nome.trim()[0].toUpperCase() : 'P'}
                </Text>
              </View>
              <View style={estilos.infoVisualCard}>
                <Text style={estilos.nomeVisual} numberOfLines={2}>
                  {nome.trim().length > 0 ? nome.trim() : 'Sem nome'}
                </Text>
                <Text style={estilos.categoriaVisual}>
                  Categoria: {categoria}
                </Text>
              </View>
            </View>

            {/* Secção: Indicadores Principais */}
            <Text style={estilos.tituloSeccao}>Indicadores Principais</Text>
            <View style={estilos.grelhaIndicadores}>
              {/* Card A: Venda */}
              <View style={estilos.cartaoIndicador}>
                <Text style={estilos.rotuloIndicador}>Venda</Text>
                <Text style={estilos.valorIndicador} numberOfLines={1}>
                  {formatarKwanzaSemDecimais(vendaVal)}
                </Text>
              </View>

              {/* Card B: Margem */}
              <View style={estilos.cartaoIndicador}>
                <Text style={estilos.rotuloIndicador}>Margem</Text>
                <View style={estilos.linhaMargem}>
                  <Text
                    style={[
                      estilos.valorMargem,
                      { color: percentagemMargem >= 0 ? '#006C49' : '#EF4444' },
                    ]}
                  >
                    {Math.round(percentagemMargem)}%
                  </Text>
                  <View style={estilos.iconeMargem}>
                    <IconeApp
                      nome={percentagemMargem >= 0 ? 'tendencia-cima' : 'tendencia-baixo'}
                      tamanho={16}
                      cor={percentagemMargem >= 0 ? '#006C49' : '#EF4444'}
                    />
                  </View>
                </View>
              </View>

              {/* Card C: Stock */}
              <View style={estilos.cartaoIndicador}>
                <Text style={estilos.rotuloIndicador}>Stock</Text>
                <Text
                  style={[
                    estilos.valorIndicador,
                    isStockBaixo ? estilos.valorStockCritico : null,
                  ]}
                  numberOfLines={1}
                >
                  {qtdAtual} {unidade}
                </Text>
              </View>
            </View>

            {/* Secção: Informações do Fornecedor */}
            <Text style={estilos.tituloSeccao}>Informações do Fornecedor</Text>
            <View style={estilos.cartaoFornecedor}>
              <View style={estilos.iconeFornecedor}>
                <IconeApp nome="camiao" tamanho={24} cor="#006C49" />
              </View>
              <View style={estilos.infoFornecedor}>
                <Text style={estilos.nomeFornecedor}>Fornecedor Principal</Text>
                <Text style={estilos.descFornecedor}>Distribuidor Geral / Importador Local</Text>
                <Text style={estilos.contatoFornecedor}>+244 923 000 000 — Luanda, AO</Text>
              </View>
            </View>

            {/* Secção: Editar Cadastro */}
            <Text style={estilos.tituloSeccao}>Editar Cadastro</Text>
            <View style={estilos.blocoFormulario}>
              {/* Campo: Nome do Produto */}
              <View style={estilos.campoOutlinedContainer}>
                <Text style={estilos.rotuloCampo}>Nome do Produto *</Text>
                <TextInput
                  style={[
                    estilos.inputOutlined,
                    houveErro && !nome.trim() ? estilos.inputErro : null,
                  ]}
                  value={nome}
                  onChangeText={(txt) => {
                    setNome(txt);
                    if (txt.trim()) setHouveErro(false);
                  }}
                  placeholder="Nome do Produto"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              {/* Campo: Categoria */}
              <View style={estilos.blocoCategoria}>
                <Text style={estilos.rotuloSecundario}>Categoria *</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={estilos.scrollChips}
                >
                  {CATEGORIAS_KOTLIN.map((cat) => {
                    const isSelected = categoria === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[
                          estilos.chipCategoria,
                          isSelected && estilos.chipCategoriaAtivo,
                        ]}
                        onPress={() => setCategoria(cat)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            estilos.textoChipCategoria,
                            isSelected && estilos.textoChipCategoriaAtivo,
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Linha: Quantidade & Unidade */}
              <View style={estilos.linhaInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.rotuloCampo}>Quantidade *</Text>
                  <TextInput
                    style={estilos.inputOutlined}
                    value={quantidade}
                    onChangeText={setQuantidade}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                <View style={{ flex: 1.2 }}>
                  <Text style={estilos.rotuloSecundario}>Unidade</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={estilos.scrollChips}
                  >
                    {UNIDADES_KOTLIN.map((u) => {
                      const isSelected = unidade === u;
                      return (
                        <TouchableOpacity
                          key={u}
                          style={[
                            estilos.chipUnidade,
                            isSelected && estilos.chipUnidadeAtivo,
                          ]}
                          onPress={() => setUnidade(u)}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              estilos.textoChipUnidade,
                              isSelected && estilos.textoChipUnidadeAtivo,
                            ]}
                          >
                            {u}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              </View>

              {/* Linha: Custo & Venda */}
              <View style={estilos.linhaInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.rotuloCampo}>Custo (Kz) *</Text>
                  <TextInput
                    style={estilos.inputOutlined}
                    value={precoCusto}
                    onChangeText={setPrecoCusto}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={estilos.rotuloCampo}>Venda (Kz) *</Text>
                  <TextInput
                    style={estilos.inputOutlined}
                    value={precoVenda}
                    onChangeText={setPrecoVenda}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              {/* Campo: Limite de Alerta de Stock Baixo */}
              <View style={estilos.campoOutlinedContainer}>
                <Text style={estilos.rotuloCampo}>Limite de Alerta de Stock Baixo</Text>
                <TextInput
                  style={estilos.inputOutlined}
                  value={limiteMinimoStock}
                  onChangeText={setLimiteMinimoStock}
                  keyboardType="numeric"
                  placeholder="5.0"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <View style={{ height: 24 }} />
          </ScrollView>

          {/* Barra de Ações: Cancelar e Confirmar */}
          <View style={estilos.rodapeAcoes}>
            <TouchableOpacity
              style={estilos.botaoCancelar}
              onPress={aoFechar}
              activeOpacity={0.75}
            >
              <Text style={estilos.textoBotaoCancelar}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botaoConfirmar}
              onPress={confirmarAlteracoes}
              activeOpacity={0.85}
            >
              <Text style={estilos.textoBotaoConfirmar}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  contentorPrincipal: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  tecladoWrapper: {
    flex: 1,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EAEBFF',
  },
  botaoVoltar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCabecalho: {
    flex: 1,
    paddingHorizontal: 8,
  },
  tituloModal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  subtituloModal: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  badgeStock: {
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeStockBaixo: {
    backgroundColor: '#FCE8E6',
  },
  badgeStockOk: {
    backgroundColor: '#E6F4EA',
  },
  textoBadgeStock: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  textoStockBaixo: {
    color: '#C5221F',
  },
  textoStockOk: {
    color: '#137333',
  },
  scrollArea: {
    flex: 1,
  },
  scrollConteudo: {
    padding: 16,
    gap: 16,
  },
  cartaoVisualPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(5, 150, 105, 0.05)',
    borderRadius: 18,
    padding: 16,
  },
  avatarCircular: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letraAvatar: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  infoVisualCard: {
    flex: 1,
    marginLeft: 16,
  },
  nomeVisual: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  categoriaVisual: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  tituloSeccao: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  grelhaIndicadores: {
    flexDirection: 'row',
    gap: 10,
  },
  cartaoIndicador: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
  },
  rotuloIndicador: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  valorIndicador: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  valorStockCritico: {
    color: '#EF4444',
  },
  linhaMargem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valorMargem: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  iconeMargem: {
    marginLeft: 4,
  },
  cartaoFornecedor: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 12,
  },
  iconeFornecedor: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoFornecedor: {
    flex: 1,
    marginLeft: 12,
  },
  nomeFornecedor: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  descFornecedor: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  contatoFornecedor: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  blocoFormulario: {
    gap: 12,
  },
  campoOutlinedContainer: {
    gap: 4,
  },
  rotuloCampo: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
  },
  rotuloSecundario: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
    marginBottom: 4,
  },
  inputOutlined: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 100,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 15,
    color: '#1E2134',
  },
  inputErro: {
    borderColor: '#EF4444',
  },
  blocoCategoria: {
    gap: 4,
  },
  scrollChips: {
    gap: 8,
    paddingVertical: 2,
  },
  chipCategoria: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: '#F1F2FC',
  },
  chipCategoriaAtivo: {
    backgroundColor: '#006C49',
  },
  textoChipCategoria: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5E627E',
  },
  textoChipCategoriaAtivo: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  linhaInputs: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  chipUnidade: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: '#F1F2FC',
  },
  chipUnidadeAtivo: {
    backgroundColor: '#006C49',
  },
  textoChipUnidade: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5E627E',
  },
  textoChipUnidadeAtivo: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  rodapeAcoes: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EAEBFF',
  },
  botaoCancelar: {
    flex: 1,
    height: 50,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  textoBotaoCancelar: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  botaoConfirmar: {
    flex: 1,
    height: 50,
    borderRadius: 9999,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006C49',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  textoBotaoConfirmar: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
