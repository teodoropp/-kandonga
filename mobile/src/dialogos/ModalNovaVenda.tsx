import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cores } from '../constantes/Cores';
import { Produto, MetodoPagamento } from '../tipos/Modelos';
import { useStock } from '../contexto/ContextoAplicacao';
import { IconeApp } from '../componentes/IconeApp';
import { formatarKwanza } from '../utilitarios/Formatadores';

export const ModalNovaVenda: React.FC = () => {
  const {
    modalNovaVendaAberto,
    fecharModalNovaVenda,
    listaProdutos,
    listaFiados,
    finalizarVendaCarrinho,
  } = useStock();

  // Estados principais do fluxo (idênticos ao Kotlin)
  const [ecraAtual, setEcraAtual] = useState<'SELECAO' | 'PAGAMENTO'>('SELECAO');
  const [termoPesquisa, setTermoPesquisa] = useState<string>('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>('Todas');
  const [carrinho, setCarrinho] = useState<Record<string, number>>({});
  const [metodoPagamento, setMetodoPagamento] = useState<MetodoPagamento>('DINHEIRO');
  const [valorPagoStr, setValorPagoStr] = useState<string>('');
  const [nomeCliente, setNomeCliente] = useState<string>('');
  const [telefoneCliente, setTelefoneCliente] = useState<string>('');

  // Modais secundários internos
  const [modalSelecaoCliente, setModalSelecaoCliente] = useState<boolean>(false);
  const [pesquisaCliente, setPesquisaCliente] = useState<string>('');
  const [dialogoConfirmarCancelar, setDialogoConfirmarCancelar] = useState<boolean>(false);

  // Lista de Categorias
  const categorias = useMemo(() => {
    const cats = Array.from(new Set(listaProdutos.map((p) => p.categoria))).filter(Boolean).sort();
    return ['Todas', ...cats];
  }, [listaProdutos]);

  // Lista de Produtos Filtrados
  const produtosFiltrados = useMemo(() => {
    return listaProdutos.filter((p) => {
      const correspondePesquisa = p.nome.toLowerCase().includes(termoPesquisa.toLowerCase());
      const correspondeCategoria =
        categoriaSelecionada === 'Todas' ||
        p.categoria.toLowerCase() === categoriaSelecionada.toLowerCase();
      return correspondePesquisa && correspondeCategoria;
    });
  }, [listaProdutos, termoPesquisa, categoriaSelecionada]);

  // Total de itens e valor total do carrinho
  const { quantidadeTotalItens, valorTotalCarrinho, itensParaVenda } = useMemo(() => {
    let qtd = 0;
    let total = 0;
    const itens: Array<{ produto: Produto; quantidade: number }> = [];

    Object.entries(carrinho).forEach(([produtoId, quantidade]) => {
      if (quantidade > 0) {
        const prod = listaProdutos.find((p) => p.id === produtoId);
        if (prod) {
          qtd += quantidade;
          total += prod.precoVenda * quantidade;
          itens.push({ produto: prod, quantidade });
        }
      }
    });

    return { quantidadeTotalItens: qtd, valorTotalCarrinho: total, itensParaVenda: itens };
  }, [carrinho, listaProdutos]);

  // Gestão de Quantidade no Carrinho
  const adicionarAoCarrinho = (produto: Produto) => {
    if (produto.quantidadeStock <= 0) return;
    const atual = carrinho[produto.id] || 0;
    if (atual < produto.quantidadeStock) {
      setCarrinho((prev) => ({ ...prev, [produto.id]: atual + 1 }));
    }
  };

  const decrementarDoCarrinho = (produtoId: string) => {
    const atual = carrinho[produtoId] || 0;
    if (atual <= 1) {
      const copia = { ...carrinho };
      delete copia[produtoId];
      setCarrinho(copia);
    } else {
      setCarrinho((prev) => ({ ...prev, [produtoId]: atual - 1 }));
    }
  };

  // Fechar o modal com confirmação se houver artigos no carrinho
  const tratarFecharModal = () => {
    if (quantidadeTotalItens > 0) {
      setDialogoConfirmarCancelar(true);
    } else {
      fecharEDescartar();
    }
  };

  const fecharEDescartar = () => {
    setCarrinho({});
    setEcraAtual('SELECAO');
    setTermoPesquisa('');
    setValorPagoStr('');
    setNomeCliente('');
    setTelefoneCliente('');
    setMetodoPagamento('DINHEIRO');
    setDialogoConfirmarCancelar(false);
    fecharModalNovaVenda();
  };

  // Clientes disponíveis para o Fiado (idêntico ao Kotlin)
  const listaClientesFiado = useMemo(() => {
    const clientesBase = [
      { nome: 'Joana Fernandes', telefone: '+244 912 345 678' },
      { nome: 'Carlos Manuel', telefone: '+244 923 456 789' },
      { nome: 'Maria da Silva', telefone: '+244 934 567 890' },
      { nome: 'Pedro Ndungo', telefone: '+244 945 678 901' },
    ];

    const clientesDb = listaFiados
      .filter((f) => f.nomeCliente && f.nomeCliente.trim().length > 0)
      .map((f) => ({ nome: f.nomeCliente, telefone: f.telefoneCliente || '' }));

    const combinados = [...clientesBase, ...clientesDb];
    const mapaUnico = new Map<string, { nome: string; telefone: string }>();
    combinados.forEach((c) => {
      mapaUnico.set(c.nome.toLowerCase().trim(), c);
    });

    const lista = Array.from(mapaUnico.values());
    if (!pesquisaCliente.trim()) return lista;

    return lista.filter(
      (c) =>
        c.nome.toLowerCase().includes(pesquisaCliente.toLowerCase()) ||
        c.telefone.includes(pesquisaCliente)
    );
  }, [listaFiados, pesquisaCliente]);

  // Validação do Botão Confirmar Venda
  const valorPagoNum = parseFloat(valorPagoStr) || 0;
  const podeConfirmarVenda =
    quantidadeTotalItens > 0 &&
    (metodoPagamento !== 'FIADO' || nomeCliente.trim().length > 0) &&
    (metodoPagamento !== 'DINHEIRO' || valorPagoStr.trim() === '' || valorPagoNum >= valorTotalCarrinho);

  const executarCheckout = async () => {
    if (!podeConfirmarVenda) return;

    const sucesso = await finalizarVendaCarrinho({
      itens: itensParaVenda,
      metodoPagamento,
      nomeCliente: nomeCliente.trim() || 'Consumidor Geral',
      telefoneCliente: telefoneCliente.trim() || undefined,
    });

    if (sucesso) {
      fecharEDescartar();
      Alert.alert('Sucesso', 'Venda realizada com sucesso!');
    } else {
      Alert.alert('Erro', 'Não foi possível concluir a venda. Verifique o stock dos produtos.');
    }
  };

  return (
    <Modal
      visible={modalNovaVendaAberto}
      animationType="slide"
      transparent={false}
      onRequestClose={tratarFecharModal}
    >
      <SafeAreaView style={estilos.ecraPrincipal}>
        {ecraAtual === 'SELECAO' ? (
          <View style={estilos.contentor}>
            {/* Cabeçalho */}
            <View style={estilos.cabecalhoBarra}>
              <TouchableOpacity
                onPress={tratarFecharModal}
                style={estilos.botaoVoltar}
                activeOpacity={0.7}
              >
                <IconeApp nome="seta-esquerda" tamanho={22} cor="#1A1A1A" />
              </TouchableOpacity>

              <Text style={estilos.tituloTopo}>Nova Venda</Text>

              {/* Badge Circular Verde no canto superior direito */}
              <View style={estilos.badgeQuantidadeCirculo}>
                <Text style={estilos.textoBadgeQuantidade}>{quantidadeTotalItens}</Text>
              </View>
            </View>

            {/* Barra de Pesquisa */}
            <View style={estilos.contentorPesquisa}>
              <View style={estilos.caixaPesquisa}>
                <IconeApp nome="lupa" tamanho={18} cor="#666666" />
                <TextInput
                  style={estilos.inputPesquisa}
                  placeholder="Pesquisar produtos..."
                  placeholderTextColor="#666666"
                  value={termoPesquisa}
                  onChangeText={setTermoPesquisa}
                />
              </View>
            </View>

            {/* Chips de Categorias */}
            <View style={estilos.contentorCategorias}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={estilos.scrollCategorias}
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

            {/* Lista de Produtos */}
            <ScrollView
              style={estilos.scrollProdutos}
              contentContainerStyle={estilos.scrollProdutosConteudo}
              showsVerticalScrollIndicator={false}
            >
              {produtosFiltrados.length === 0 ? (
                <View style={estilos.blocoVazio}>
                  <Text style={estilos.textoVazio}>Nenhum produto encontrado.</Text>
                </View>
              ) : (
                produtosFiltrados.map((produto) => {
                  const qtdNoCarrinho = carrinho[produto.id] || 0;
                  const esgotado = produto.quantidadeStock <= 0;
                  const podeIncrementar = qtdNoCarrinho < produto.quantidadeStock;

                  return (
                    <View key={produto.id} style={estilos.cartaoProduto}>
                      <View style={estilos.infoEsquerdaProduto}>
                        <Text style={estilos.nomeProduto}>{produto.nome}</Text>
                        <Text style={estilos.precoProduto}>
                          {formatarKwanza(produto.precoVenda)}
                        </Text>
                        <Text
                          style={[
                            estilos.stockProduto,
                            esgotado && estilos.stockProdutoEsgotado,
                          ]}
                        >
                          {esgotado
                            ? `Stock: 0 ${produto.unidade || 'un'}`
                            : `Stock: ${produto.quantidadeStock} ${produto.unidade || 'un'}`}
                        </Text>
                      </View>

                      {/* Controlos de Adição / Quantidade */}
                      <View style={estilos.controlosCarrinho}>
                        {qtdNoCarrinho === 0 ? (
                          <TouchableOpacity
                            style={[
                              estilos.botaoMaisUnico,
                              esgotado && estilos.botaoMaisDesativado,
                            ]}
                            disabled={esgotado}
                            onPress={() => adicionarAoCarrinho(produto)}
                            activeOpacity={0.8}
                          >
                            <IconeApp
                              nome="mais"
                              tamanho={20}
                              cor={esgotado ? '#999999' : '#FFFFFF'}
                            />
                          </TouchableOpacity>
                        ) : (
                          <View style={estilos.linhaBotoesQtd}>
                            <TouchableOpacity
                              style={estilos.botaoMenosQtd}
                              onPress={() => decrementarDoCarrinho(produto.id)}
                              activeOpacity={0.8}
                            >
                              <IconeApp nome="menos" tamanho={18} cor="#006C49" />
                            </TouchableOpacity>

                            <Text style={estilos.textoQtdCarrinho}>{qtdNoCarrinho}</Text>

                            <TouchableOpacity
                              style={[
                                estilos.botaoMaisQtd,
                                !podeIncrementar && estilos.botaoMaisDesativado,
                              ]}
                              disabled={!podeIncrementar}
                              onPress={() => adicionarAoCarrinho(produto)}
                              activeOpacity={0.8}
                            >
                              <IconeApp
                                nome="mais"
                                tamanho={18}
                                cor={podeIncrementar ? '#FFFFFF' : '#999999'}
                              />
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>

            {/* Barra Fixa Inferior */}
            <View style={estilos.barraFixaInferior}>
              <View>
                <Text style={estilos.valorTotalBarra}>
                  {formatarKwanza(valorTotalCarrinho)}
                </Text>
                <Text style={estilos.subtituloTotalBarra}>
                  {quantidadeTotalItens} produto(s) no carrinho
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  estilos.botaoIrPagamento,
                  quantidadeTotalItens === 0 && estilos.botaoIrPagamentoDesativado,
                ]}
                disabled={quantidadeTotalItens === 0}
                onPress={() => setEcraAtual('PAGAMENTO')}
                activeOpacity={0.85}
              >
                <Text style={estilos.textoBotaoIrPagamento}>Pagamento</Text>
                <IconeApp nome="seta-longa-direita" tamanho={16} cor="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={estilos.contentor}>
            {/* Cabeçalho */}
            <View style={estilos.cabecalhoBarra}>
              <TouchableOpacity
                onPress={() => setEcraAtual('SELECAO')}
                style={estilos.botaoVoltar}
                activeOpacity={0.7}
              >
                <IconeApp nome="seta-esquerda" tamanho={22} cor="#1A1A1A" />
              </TouchableOpacity>

              <Text style={estilos.tituloTopo}>Nova Venda</Text>

              <View style={estilos.badgeQuantidadeCirculo}>
                <Text style={estilos.textoBadgeQuantidade}>{quantidadeTotalItens}</Text>
              </View>
            </View>

            <ScrollView
              style={estilos.scrollPagamento}
              contentContainerStyle={estilos.scrollPagamentoConteudo}
              showsVerticalScrollIndicator={false}
            >
              {/* Card Resumo do Pedido */}
              <View style={estilos.cartaoResumo}>
                <Text style={estilos.tituloCartaoResumo}>Resumo do Pedido</Text>

                <View style={estilos.listaItensResumo}>
                  {itensParaVenda.map(({ produto, quantidade }) => (
                    <View key={produto.id} style={estilos.linhaItemResumo}>
                      <Text style={estilos.textoNomeQtdResumo}>
                        {quantidade}x {produto.nome}
                      </Text>
                      <Text style={estilos.textoSubtotalResumo}>
                        {formatarKwanza(produto.precoVenda * quantidade)}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={estilos.divisorResumo} />

                <View style={estilos.linhaTotalResumo}>
                  <Text style={estilos.rotuloTotalResumo}>Total</Text>
                  <Text style={estilos.valorTotalResumo}>
                    {formatarKwanza(valorTotalCarrinho)}
                  </Text>
                </View>
              </View>

              {/* Secção Forma de Pagamento */}
              <Text style={estilos.tituloSecaoPagamento}>Forma de Pagamento</Text>

              <View style={estilos.linhaOpcoesPagamento}>
                {(['DINHEIRO', 'MULTICAIXA', 'FIADO'] as const).map((metodo) => {
                  const isSelected = metodoPagamento === metodo;
                  const rotulo =
                    metodo === 'DINHEIRO'
                      ? 'Dinheiro'
                      : metodo === 'MULTICAIXA'
                      ? 'Transferência'
                      : 'Fiado';

                  return (
                    <TouchableOpacity
                      key={metodo}
                      style={[
                        estilos.cardOpcaoPagamento,
                        isSelected && estilos.cardOpcaoPagamentoAtivo,
                      ]}
                      onPress={() => {
                        setMetodoPagamento(metodo);
                        if (metodo === 'FIADO' && !nomeCliente) {
                          setModalSelecaoCliente(true);
                        }
                      }}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          estilos.textoOpcaoPagamento,
                          isSelected && estilos.textoOpcaoPagamentoAtivo,
                        ]}
                      >
                        {rotulo}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Calculadora de Troco (Se Dinheiro) */}
              {metodoPagamento === 'DINHEIRO' && (
                <View style={estilos.cartaoTroco}>
                  <Text style={estilos.tituloCartaoTroco}>Calculadora de Troco</Text>
                  <View style={estilos.contentorInputTroco}>
                    <TextInput
                      style={estilos.inputValorPago}
                      placeholder="Valor pago pelo cliente"
                      placeholderTextColor="#999999"
                      keyboardType="numeric"
                      value={valorPagoStr}
                      onChangeText={setValorPagoStr}
                    />
                    <Text style={estilos.sufixoKz}>Kz</Text>
                  </View>

                  {valorPagoStr.trim().length > 0 && (
                    <View style={estilos.blocoResultadoTroco}>
                      {valorPagoNum < valorTotalCarrinho ? (
                        <Text style={estilos.textoTrocoFaltando}>
                          Restante a pagar:{' '}
                          {formatarKwanza(valorTotalCarrinho - valorPagoNum)}
                        </Text>
                      ) : (
                        <Text style={estilos.textoTrocoReceber}>
                          Troco a Receber:{' '}
                          {formatarKwanza(valorPagoNum - valorTotalCarrinho)}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              )}

              {/* Dados do Fiado (Se Fiado) */}
              {metodoPagamento === 'FIADO' && (
                <View style={estilos.cartaoFiado}>
                  <Text style={estilos.tituloCartaoFiado}>Dados do Fiado</Text>

                  {!nomeCliente ? (
                    <TouchableOpacity
                      style={estilos.botaoSelecionarCliente}
                      onPress={() => setModalSelecaoCliente(true)}
                      activeOpacity={0.8}
                    >
                      <IconeApp nome="pessoas" tamanho={20} cor="#006C49" />
                      <Text style={estilos.textoBotaoSelecionarCliente}>
                        Selecionar Cliente Fiado *
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={estilos.cartaoClienteSelecionado}>
                      <View style={estilos.avatarCliente}>
                        <Text style={estilos.letraAvatarCliente}>
                          {nomeCliente.charAt(0).toUpperCase()}
                        </Text>
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={estilos.nomeClienteSelecionado}>{nomeCliente}</Text>
                        {telefoneCliente ? (
                          <Text style={estilos.telefoneClienteSelecionado}>
                            {telefoneCliente}
                          </Text>
                        ) : null}
                      </View>

                      <TouchableOpacity
                        onPress={() => setModalSelecaoCliente(true)}
                        style={estilos.botaoEditarCliente}
                        activeOpacity={0.7}
                      >
                        <IconeApp nome="editar" tamanho={18} cor="#006C49" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>

            {/* Barra Inferior com Botões Voltar & Confirmar Venda */}
            <View style={estilos.barraBotoesFinalizacao}>
              <TouchableOpacity
                style={estilos.botaoVoltarPagamento}
                onPress={() => setEcraAtual('SELECAO')}
                activeOpacity={0.8}
              >
                <IconeApp nome="seta-esquerda" tamanho={16} cor="#FF453A" />
                <Text style={estilos.textoBotaoVoltarPagamento}>Voltar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  estilos.botaoConfirmarVenda,
                  !podeConfirmarVenda && estilos.botaoConfirmarVendaDesativado,
                ]}
                disabled={!podeConfirmarVenda}
                onPress={executarCheckout}
                activeOpacity={0.85}
              >
                <IconeApp nome="check" tamanho={18} cor="#FFFFFF" />
                <Text style={estilos.textoBotaoConfirmarVenda}>Confirmar Venda</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Modal de Seleção de Cliente */}
        <Modal
          visible={modalSelecaoCliente}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setModalSelecaoCliente(false)}
        >
          <View style={estilos.fundoMascaraDialogo}>
            <View style={estilos.janelaSelecaoCliente}>
              <Text style={estilos.tituloSelecaoCliente}>Selecionar Cliente</Text>

              {/* Campo de Pesquisa de Cliente */}
              <View style={estilos.contentorPesquisaCliente}>
                <IconeApp nome="lupa" tamanho={18} cor="#666666" />
                <TextInput
                  style={estilos.inputPesquisaCliente}
                  placeholder="Pesquisar por nome ou telefone..."
                  placeholderTextColor="#666666"
                  value={pesquisaCliente}
                  onChangeText={setPesquisaCliente}
                />
              </View>

              {/* Lista de Clientes */}
              <ScrollView style={estilos.scrollListaClientes} showsVerticalScrollIndicator={false}>
                {listaClientesFiado.length === 0 ? (
                  <View style={{ padding: 24, alignItems: 'center' }}>
                    <Text style={{ color: '#666666' }}>Nenhum cliente encontrado.</Text>
                  </View>
                ) : (
                  listaClientesFiado.map((cli, idx) => {
                    const isSelected = cli.nome.toLowerCase() === nomeCliente.toLowerCase();
                    return (
                      <TouchableOpacity
                        key={idx}
                        style={[
                          estilos.itemClienteDialogo,
                          isSelected && estilos.itemClienteDialogoSelecionado,
                        ]}
                        onPress={() => {
                          setNomeCliente(cli.nome);
                          setTelefoneCliente(cli.telefone);
                          setModalSelecaoCliente(false);
                        }}
                        activeOpacity={0.8}
                      >
                        <View style={estilos.avatarItemCliente}>
                          <Text style={estilos.letraAvatarItem}>
                            {cli.nome.charAt(0).toUpperCase()}
                          </Text>
                        </View>

                        <View style={{ flex: 1 }}>
                          <Text style={estilos.nomeItemCliente}>{cli.nome}</Text>
                          <Text style={estilos.telefoneItemCliente}>{cli.telefone}</Text>
                        </View>

                        {isSelected && (
                          <View style={estilos.circuloCheckCliente}>
                            <IconeApp nome="check" tamanho={14} cor="#FFFFFF" />
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>

              <TouchableOpacity
                style={estilos.botaoFecharSelecaoCliente}
                onPress={() => setModalSelecaoCliente(false)}
                activeOpacity={0.8}
              >
                <Text style={estilos.textoBotaoFecharSelecaoCliente}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Diálogo Confirmar Cancelar Venda */}
        <Modal
          visible={dialogoConfirmarCancelar}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setDialogoConfirmarCancelar(false)}
        >
          <View style={estilos.fundoMascaraDialogo}>
            <View style={estilos.janelaConfirmarCancelar}>
              <Text style={estilos.tituloConfirmarCancelar}>Cancelar Venda?</Text>
              <Text style={estilos.textoDescricaoCancelar}>
                Tem a certeza que deseja cancelar esta venda? Todos os produtos adicionados ao
                carrinho serão removidos.
              </Text>

              <View style={estilos.linhaBotoesConfirmarCancelar}>
                <TouchableOpacity
                  style={estilos.botaoContinuarVenda}
                  onPress={() => setDialogoConfirmarCancelar(false)}
                  activeOpacity={0.8}
                >
                  <Text style={estilos.textoBotaoContinuarVenda}>Continuar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={estilos.botaoSimCancelar}
                  onPress={fecharEDescartar}
                  activeOpacity={0.8}
                >
                  <Text style={estilos.textoBotaoSimCancelar}>Sim, Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  ecraPrincipal: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  contentor: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },

  // Cabeçalho Barra
  cabecalhoBarra: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.branco,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EAEBFF',
  },
  botaoVoltar: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tituloTopo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginLeft: 8,
    flex: 1,
  },
  badgeQuantidadeCirculo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBadgeQuantidade: {
    color: Cores.branco,
    fontWeight: 'bold',
    fontSize: 13,
  },

  // Barra de Pesquisa
  contentorPesquisa: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  caixaPesquisa: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F3FF',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    paddingHorizontal: 16,
    height: 48,
    gap: 10,
  },
  inputPesquisa: {
    flex: 1,
    fontSize: 15,
    color: '#1A1A1A',
  },

  // Categorias
  contentorCategorias: {
    paddingVertical: 12,
    flexShrink: 0,
  },
  scrollCategorias: {
    paddingHorizontal: 16,
    paddingVertical: 2,
    gap: 8,
    alignItems: 'center',
  },
  chipCategoria: {
    minHeight: 36,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: Cores.branco,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#EAEBFF',
  },
  chipCategoriaAtivo: {
    backgroundColor: '#006C49',
    borderColor: '#006C49',
  },
  textoChipCategoria: {
    fontSize: 13,
    fontWeight: '600',
    color: '#515F74',
  },
  textoChipCategoriaAtivo: {
    color: Cores.branco,
    fontWeight: '700',
  },

  // Lista de Produtos
  scrollProdutos: {
    flex: 1,
  },
  scrollProdutosConteudo: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  blocoVazio: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoVazio: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  cartaoProduto: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  infoEsquerdaProduto: {
    flex: 1,
    gap: 3,
  },
  nomeProduto: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  precoProduto: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#006C49',
  },
  stockProduto: {
    fontSize: 12,
    color: '#666666',
  },
  stockProdutoEsgotado: {
    color: '#E53E3E',
    fontWeight: 'bold',
  },
  controlosCarrinho: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  botaoMaisUnico: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoMaisDesativado: {
    backgroundColor: '#EAEBFF',
  },
  linhaBotoesQtd: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  botaoMenosQtd: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoQtdCarrinho: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    paddingHorizontal: 12,
  },
  botaoMaisQtd: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Barra Fixa Inferior
  barraFixaInferior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Cores.branco,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EAEBFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 4,
  },
  valorTotalBarra: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1A1A1A',
  },
  subtituloTotalBarra: {
    fontSize: 13,
    color: '#666666',
    marginTop: 2,
  },
  botaoIrPagamento: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#006C49',
    height: 50,
    paddingHorizontal: 20,
    borderRadius: 9999,
  },
  botaoIrPagamentoDesativado: {
    backgroundColor: '#A0D8C4',
  },
  textoBotaoIrPagamento: {
    color: Cores.branco,
    fontSize: 16,
    fontWeight: 'bold',
  },

  // ECRA 2: Pagamento
  scrollPagamento: {
    flex: 1,
  },
  scrollPagamentoConteudo: {
    padding: 16,
    gap: 16,
    paddingBottom: 24,
  },
  cartaoResumo: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    padding: 16,
    gap: 12,
  },
  tituloCartaoResumo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  listaItensResumo: {
    gap: 8,
  },
  linhaItemResumo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textoNomeQtdResumo: {
    fontSize: 14,
    color: '#1A1A1A',
    flex: 1,
  },
  textoSubtotalResumo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  divisorResumo: {
    height: 1,
    backgroundColor: '#EAEBFF',
  },
  linhaTotalResumo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rotuloTotalResumo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  valorTotalResumo: {
    fontSize: 20,
    fontWeight: '900',
    color: '#006C49',
  },
  tituloSecaoPagamento: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  linhaOpcoesPagamento: {
    flexDirection: 'row',
    gap: 8,
  },
  cardOpcaoPagamento: {
    flex: 1,
    height: 48,
    borderRadius: 100,
    backgroundColor: Cores.branco,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardOpcaoPagamentoAtivo: {
    backgroundColor: '#E6F4EA',
    borderWidth: 1.5,
    borderColor: '#006C49',
  },
  textoOpcaoPagamento: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
  },
  textoOpcaoPagamentoAtivo: {
    color: '#00422B',
    fontWeight: 'bold',
  },

  // Calculadora de Troco
  cartaoTroco: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    padding: 16,
    gap: 12,
  },
  tituloCartaoTroco: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  contentorInputTroco: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAEBFF',
    borderRadius: 100,
    paddingHorizontal: 16,
    height: 48,
  },
  inputValorPago: {
    flex: 1,
    fontSize: 15,
    color: '#1A1A1A',
  },
  sufixoKz: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666666',
  },
  blocoResultadoTroco: {
    paddingTop: 4,
  },
  textoTrocoFaltando: {
    color: '#E53E3E',
    fontWeight: 'bold',
    fontSize: 14,
  },
  textoTrocoReceber: {
    color: '#006C49',
    fontWeight: 'bold',
    fontSize: 16,
  },

  // Dados do Fiado
  cartaoFiado: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    padding: 16,
    gap: 12,
  },
  tituloCartaoFiado: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  botaoSelecionarCliente: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#006C49',
  },
  textoBotaoSelecionarCliente: {
    color: '#006C49',
    fontWeight: 'bold',
    fontSize: 15,
  },
  cartaoClienteSelecionado: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F4EA',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#006C49',
    padding: 12,
    gap: 12,
  },
  avatarCliente: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Cores.branco,
    justifyContent: 'center',
    alignItems: 'center',
  },
  letraAvatarCliente: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#006C49',
  },
  nomeClienteSelecionado: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  telefoneClienteSelecionado: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  botaoEditarCliente: {
    padding: 6,
  },

  // Barra de Finalização
  barraBotoesFinalizacao: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Cores.branco,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EAEBFF',
  },
  botaoVoltarPagamento: {
    flex: 1,
    height: 52,
    borderRadius: 9999,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 69, 58, 0.6)',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  textoBotaoVoltarPagamento: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FF453A',
  },
  botaoConfirmarVenda: {
    flex: 1.5,
    height: 52,
    borderRadius: 9999,
    backgroundColor: '#006C49',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#006C49',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  botaoConfirmarVendaDesativado: {
    backgroundColor: '#A0D8C4',
    shadowOpacity: 0,
    elevation: 0,
  },
  textoBotaoConfirmarVenda: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Cores.branco,
  },

  // Modal de Seleção de Cliente
  fundoMascaraDialogo: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  janelaSelecaoCliente: {
    backgroundColor: Cores.branco,
    borderRadius: 20,
    padding: 20,
    maxHeight: '80%',
    gap: 14,
  },
  tituloSelecaoCliente: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  contentorPesquisaCliente: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F3FF',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    paddingHorizontal: 16,
    height: 48,
    gap: 8,
  },
  inputPesquisaCliente: {
    flex: 1,
    fontSize: 14,
    color: '#1A1A1A',
  },
  scrollListaClientes: {
    maxHeight: 280,
  },
  itemClienteDialogo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Cores.branco,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAEBFF',
    padding: 12,
    marginVertical: 4,
    gap: 12,
  },
  itemClienteDialogoSelecionado: {
    backgroundColor: '#E6F4EA',
    borderColor: '#006C49',
    borderWidth: 1.5,
  },
  avatarItemCliente: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EAEAFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letraAvatarItem: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#006C49',
  },
  nomeItemCliente: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  telefoneItemCliente: {
    fontSize: 13,
    color: '#666666',
    marginTop: 2,
  },
  circuloCheckCliente: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoFecharSelecaoCliente: {
    height: 50,
    borderRadius: 9999,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  textoBotaoFecharSelecaoCliente: {
    color: Cores.branco,
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Diálogo Cancelar Venda
  janelaConfirmarCancelar: {
    backgroundColor: Cores.branco,
    borderRadius: 20,
    padding: 24,
    gap: 12,
  },
  tituloConfirmarCancelar: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  textoDescricaoCancelar: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  linhaBotoesConfirmarCancelar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingTop: 8,
  },
  botaoContinuarVenda: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 100,
    backgroundColor: '#F1F5F9',
  },
  textoBotaoContinuarVenda: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#006C49',
  },
  botaoSimCancelar: {
    backgroundColor: '#E53E3E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 100,
  },
  textoBotaoSimCancelar: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Cores.branco,
  },
});
