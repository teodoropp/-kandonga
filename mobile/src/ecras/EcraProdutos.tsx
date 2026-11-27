import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { Cores } from '../constantes/Cores';
import { SEM_CONTORNO_FOCO } from '../utilitarios/Estilos';
import { Produto } from '../tipos/Modelos';
import { useDados, useUI } from '../contexto/ContextoAplicacao';
import { CabecalhoGlobal } from '../componentes/CabecalhoGlobal';
import { IconeApp } from '../componentes/IconeApp';
import { ModalDetalhesProduto } from '../dialogos/ModalDetalhesProduto';
import { formatarKwanza, formatarKwanzaSemDecimais } from '../utilitarios/Formatadores';

export const EcraProdutos: React.FC = () => {
  const { listaProdutos, atualizarProduto, eliminarProduto } = useDados();
  const { abrirModalNovoProduto } = useUI();

  const [pesquisa, setPesquisa] = useState<string>('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>('Todas');
  const [produtoDetalhe, setProdutoDetalhe] = useState<Produto | null>(null);
  const [produtoParaEliminar, setProdutoParaEliminar] = useState<Produto | null>(null);

  // Cálculos do cabeçalho idênticos ao Kotlin
  const totalValuation = useMemo(
    () => listaProdutos.reduce((acc, p) => acc + p.quantidadeStock * p.precoVenda, 0),
    [listaProdutos]
  );
  const totalStockUnits = useMemo(
    () => listaProdutos.reduce((acc, p) => acc + p.quantidadeStock, 0),
    [listaProdutos]
  );
  const lowStockCount = useMemo(
    () => listaProdutos.filter((p) => p.quantidadeStock <= (p.limiteMinimoStock || 5)).length,
    [listaProdutos]
  );

  // Categorias disponíveis
  const categorias = useMemo(() => {
    const cats = Array.from(new Set(listaProdutos.map((p) => p.categoria))).filter(Boolean).sort();
    return ['Todas', ...cats];
  }, [listaProdutos]);

  // Filtragem de Produtos
  const produtosFiltrados = useMemo(() => {
    return listaProdutos.filter((p) => {
      const correspondePesquisa =
        p.nome.toLowerCase().includes(pesquisa.toLowerCase()) ||
        p.categoria.toLowerCase().includes(pesquisa.toLowerCase());
      const correspondeCategoria =
        categoriaSelecionada === 'Todas' ||
        p.categoria.toLowerCase() === categoriaSelecionada.toLowerCase();
      return correspondePesquisa && correspondeCategoria;
    });
  }, [listaProdutos, pesquisa, categoriaSelecionada]);

  // Cores do ícone da categoria
  const obterCoresCategoria = (categoria: string) => {
    switch (categoria.toLowerCase().trim()) {
      case 'alimentação':
        return { fundo: '#E6F4EA', icone: '#006C49' };
      case 'bebidas':
        return { fundo: '#FFF0F0', icone: '#E53E3E' };
      default:
        return { fundo: '#F0FDF4', icone: '#3182CE' };
    }
  };

  const confirmarEliminacao = () => {
    if (produtoParaEliminar) {
      eliminarProduto(produtoParaEliminar.id);
      setProdutoParaEliminar(null);
      Alert.alert('Sucesso', 'Produto eliminado com sucesso!');
    }
  };

  const cabecalhoListaProdutos = (
    <View>
      <CabecalhoGlobal />

      <View style={estilos.cabecalhoProdutosConteudo}>
        {/* CABEÇALHO: TÍTULO + VALORAÇÃO + BADGE DE STOCK BAIXO + BOTÃO (+) */}
        <View style={estilos.linhaCabecalho}>
          <View style={estilos.blocoCabecalhoEsquerda}>
            <Text style={estilos.tituloProdutos}>Produtos</Text>

            <View style={estilos.linhaSubtitulo}>
              <Text style={estilos.textoSubtitulo}>
                {listaProdutos.length} itens · {formatarKwanzaSemDecimais(totalValuation)}
              </Text>

              {lowStockCount > 0 && (
                <View style={estilos.badgeStockBaixoAviso}>
                  <Text style={estilos.textoBadgeStockBaixo}>
                    ⚠️ {lowStockCount} baixo
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Botão Adicionar Produto (+) */}
          <TouchableOpacity
            style={estilos.botaoAdicionarProduto}
            onPress={abrirModalNovoProduto}
            activeOpacity={0.85}
          >
            <IconeApp nome="mais" tamanho={26} cor="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* BARRA DE PESQUISA & SCANNER DE CÓDIGO DE BARRAS */}
        <View style={estilos.linhaPesquisaEScanner}>
          <View style={estilos.caixaPesquisa}>
            <IconeApp nome="lupa" tamanho={18} cor="#666666" />
            <TextInput
              style={estilos.inputPesquisa}
              placeholder="Pesquisar nome ou categoria..."
              placeholderTextColor="#666666"
              value={pesquisa}
              onChangeText={setPesquisa}
            />
            {pesquisa.length > 0 && (
              <TouchableOpacity onPress={() => setPesquisa('')} style={estilos.botaoLimparPesquisa}>
                <IconeApp nome="fechar" tamanho={16} cor="#666666" />
              </TouchableOpacity>
            )}
          </View>

          {/* Botão Scanner */}
          <TouchableOpacity
            style={estilos.botaoScanner}
            onPress={() =>
              Alert.alert('Scanner de Código de Barras', 'Câmara pronta para leitura de etiquetas e códigos de barras.')
            }
            activeOpacity={0.8}
          >
            <IconeApp nome="codigo-barras" tamanho={22} cor="#006C49" />
          </TouchableOpacity>
        </View>

        {/* STATUS GERAL DO STOCK */}
        <Text style={estilos.textoStatusGeral}>
          {listaProdutos.length} produto(s) · {totalStockUnits} unidades em stock
        </Text>

        {/* CHIPS DE CATEGORIAS (Scroll Horizontal) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={estilos.scrollCategorias}
          contentContainerStyle={estilos.conteudoCategorias}
        >
          {categorias.map((cat) => {
            const isSelected = categoriaSelecionada === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[estilos.chipCategoria, isSelected && estilos.chipCategoriaAtivo]}
                onPress={() => setCategoriaSelecionada(cat)}
                activeOpacity={0.8}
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
    </View>
  );

  return (
    <View style={estilos.contentor}>
      {/* LISTA DE PRODUTOS — com CabecalhoGlobal acompanhando o scroll */}
      <FlatList
        data={produtosFiltrados}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={cabecalhoListaProdutos}
        renderItem={({ item: produto }) => {
            const esgotado = produto.quantidadeStock <= 0;
            const coresCat = obterCoresCategoria(produto.categoria);

            return (
              <View style={estilos.itemProdutoWrapper}>
                <TouchableOpacity
                  style={estilos.cardProduto}
                  onPress={() => setProdutoDetalhe(produto)}
                  activeOpacity={0.85}
                >
                  <View style={estilos.linhaCardConteudo}>
                    {/* Ícone da Categoria */}
                    <View
                      style={[
                        estilos.caixaIconeCategoria,
                        { backgroundColor: coresCat.fundo },
                      ]}
                    >
                      <IconeApp nome="caixa" tamanho={28} cor={coresCat.icone} />
                    </View>

                    {/* Detalhes Centrais */}
                    <View style={estilos.blocoCentroProduto}>
                      <Text style={estilos.nomeProduto} numberOfLines={1}>
                        {produto.nome}
                      </Text>
                      <Text style={estilos.detalheCategoriaUnidade}>
                        {produto.categoria} · {produto.unidade || 'UN'}
                      </Text>

                      {esgotado ? (
                        <Text style={estilos.textoSemStock}>Sem Stock</Text>
                      ) : (
                        <Text style={estilos.textoEmStock}>
                          {produto.quantidadeStock} em stock
                        </Text>
                      )}
                    </View>

                    {/* Coluna Direita: Preço, Custo e Ações */}
                    <View style={estilos.blocoDireitaProduto}>
                      <Text style={estilos.precoVenda}>
                        {formatarKwanzaNoDecimals(produto.precoVenda)}
                      </Text>
                      <Text style={estilos.precoCusto}>
                        Custo: {formatarKwanzaNoDecimals(produto.precoCusto)}
                      </Text>

                      <View style={estilos.linhaAcoesCard}>
                        {/* Botão Editar */}
                        <TouchableOpacity
                          style={estilos.botaoAcaoEditar}
                          onPress={() => setProdutoDetalhe(produto)}
                          activeOpacity={0.7}
                        >
                          <IconeApp nome="editar" tamanho={16} cor="#006C49" />
                        </TouchableOpacity>

                        {/* Botão Eliminar */}
                        <TouchableOpacity
                          style={estilos.botaoAcaoEliminar}
                          onPress={() => setProdutoParaEliminar(produto)}
                          activeOpacity={0.7}
                        >
                          <IconeApp nome="lixo" tamanho={16} cor="#E53E3E" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            );
        }}
        ListEmptyComponent={
          <View style={estilos.itemProdutoWrapper}>
            <View style={estilos.cardVazio}>
              <IconeApp nome="caixa" tamanho={56} cor="#94A3B8" />
              <Text style={estilos.tituloVazio}>Nenhum produto encontrado</Text>
            </View>
          </View>
        }
        contentContainerStyle={estilos.listaProdutosConteudo}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews={false}
        keyboardShouldPersistTaps="handled"
      />

      {/* MODAL DETALHES DO PRODUTO (Edição e Visualização) */}
      <ModalDetalhesProduto
        produto={produtoDetalhe}
        aoFechar={() => setProdutoDetalhe(null)}
        aoGuardar={(produtoAtualizado) => {
          atualizarProduto(produtoAtualizado);
          setProdutoDetalhe(null);
        }}
      />

      {/* DIÁLOGO CONFIRMAÇÃO DE ELIMINAR PRODUTO */}
      <Modal
        visible={produtoParaEliminar !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setProdutoParaEliminar(null)}
      >
        <View style={estilos.fundoMascaraDialogo}>
          <View style={estilos.janelaConfirmarEliminar}>
            <Text style={estilos.tituloConfirmarEliminar}>Eliminar Produto?</Text>
            <Text style={estilos.textoDescricaoEliminar}>
              Tem a certeza que deseja eliminar o produto "{produtoParaEliminar?.nome}"? Esta ação
              não pode ser desfeita.
            </Text>

            <View style={estilos.linhaBotoesConfirmarEliminar}>
              <TouchableOpacity
                style={estilos.botaoCancelarEliminar}
                onPress={() => setProdutoParaEliminar(null)}
                activeOpacity={0.8}
              >
                <Text style={estilos.textoBotaoCancelarEliminar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={estilos.botaoSimEliminar}
                onPress={confirmarEliminacao}
                activeOpacity={0.8}
              >
                <Text style={estilos.textoBotaoSimEliminar}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Formatação compacta sem decimais auxiliar
function formatarKwanzaNoDecimals(valor: number): string {
  return `${valor.toLocaleString('pt-AO')} Kz`;
}

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  cabecalhoProdutosConteudo: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 14,
  },
  itemProdutoWrapper: {
    paddingHorizontal: 16,
  },
  // O FlatList é o único filho que rola; precisa de poder crescer
  listaProdutosConteudo: {
    paddingBottom: 100,
    gap: 8,
  },

  // Cabeçalho da Tela
  linhaCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  blocoCabecalhoEsquerda: {
    gap: 4,
  },
  tituloProdutos: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  linhaSubtitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  textoSubtitulo: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  badgeStockBaixoAviso: {
    backgroundColor: '#FFFFECEC',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  textoBadgeStockBaixo: {
    color: '#E53E3E',
    fontSize: 12,
    fontWeight: 'bold',
  },
  botaoAdicionarProduto: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006C49',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  // Barra de Pesquisa e Scanner
  linhaPesquisaEScanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  caixaPesquisa: {
    flex: 1,
    height: 54,
    backgroundColor: '#F2F3FF',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputPesquisa: {
    flex: 1,
    fontSize: 14,
    color: '#1A1A1A',
    ...SEM_CONTORNO_FOCO,
  },
  botaoLimparPesquisa: {
    padding: 6,
  },
  botaoScanner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#E6F4EA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 108, 73, 0.2)',
  },

  // Status Geral do Stock
  textoStatusGeral: {
    fontSize: 13,
    color: '#666666',
    fontWeight: '500',
  },

  // Categorias
  scrollCategorias: {
    marginHorizontal: -16,
    flexGrow: 0,
    flexShrink: 0,
    minHeight: 48,
  },
  conteudoCategorias: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    alignItems: 'center',
  },
  chipCategoria: {
    minHeight: 36,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  chipCategoriaAtivo: {
    backgroundColor: '#006C49',
    borderColor: '#006C49',
  },
  textoChipCategoria: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: '#515F74',
    textAlign: 'center',
  },
  textoChipCategoriaAtivo: {
    color: Cores.branco,
    fontWeight: 'bold',
  },

  // Lista de Produtos
  seccaoListaProdutos: {
    flex: 1,
    gap: 8,
  },
  cardVazio: {
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  tituloVazio: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  cardProduto: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  linhaCardConteudo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caixaIconeCategoria: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  blocoCentroProduto: {
    flex: 1,
    marginLeft: 16,
    gap: 2,
  },
  nomeProduto: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  detalheCategoriaUnidade: {
    fontSize: 13,
    color: '#666666',
  },
  textoSemStock: {
    fontSize: 13,
    color: '#E53E3E',
    fontWeight: 'bold',
    marginTop: 4,
  },
  textoEmStock: {
    fontSize: 13,
    color: '#006C49',
    fontWeight: 'bold',
    marginTop: 4,
  },
  blocoDireitaProduto: {
    alignItems: 'flex-end',
    gap: 2,
    marginLeft: 12,
  },
  precoVenda: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  precoCusto: {
    fontSize: 12,
    color: '#666666',
  },
  linhaAcoesCard: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  botaoAcaoEditar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E6F4EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoAcaoEliminar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Modal Diálogo Eliminar
  fundoMascaraDialogo: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  janelaConfirmarEliminar: {
    backgroundColor: Cores.branco,
    borderRadius: 20,
    padding: 24,
    gap: 12,
  },
  tituloConfirmarEliminar: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  textoDescricaoEliminar: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  linhaBotoesConfirmarEliminar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingTop: 8,
  },
  botaoCancelarEliminar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
    backgroundColor: '#F1F5F9',
  },
  textoBotaoCancelarEliminar: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666666',
  },
  botaoSimEliminar: {
    backgroundColor: '#E53E3E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 100,
  },
  textoBotaoSimEliminar: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Cores.branco,
  },
});
