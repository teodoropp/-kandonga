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
import { useStock } from '../contexto/ContextoAplicacao';
import { IconeApp } from '../componentes/IconeApp';
import { Produto } from '../tipos/Modelos';
import { formatarKwanza } from '../utilitarios/Formatadores';

export const ModalRegistarFiado: React.FC = () => {
  const {
    modalNovoFiadoAberto,
    fecharModalNovoFiado,
    registarNovoFiado,
    listaProdutos,
    listaFiados,
  } = useStock();

  // Abas de Cliente: 0 = Cliente Existente, 1 = Novo Cliente (Padrão 1, idêntico ao Kotlin)
  const [abaCliente, setAbaCliente] = useState<number>(1);

  // Campos do Novo Cliente
  const [nomeCliente, setNomeCliente] = useState('');
  const [telefoneCliente, setTelefoneCliente] = useState('');
  const [limiteCredito, setLimiteCredito] = useState('');

  // Cliente Existente
  const [pesquisaClienteExistente, setPesquisaClienteExistente] = useState('');
  const [clienteExistenteSelecionado, setClienteExistenteSelecionado] = useState<{
    nome: string;
    telefone?: string;
    divida: number;
  } | null>(null);
  const [dropdownClienteAberto, setDropdownClienteAberto] = useState(false);

  // Produtos e Valor
  const [produtosSelecionados, setProdutosSelecionados] = useState<
    Array<{ produto: Produto; quantidade: number }>
  >([]);
  const [valorManual, setValorManual] = useState('');
  const [vencimento, setVencimento] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
  );
  const [nota, setNota] = useState('');
  const [teveErro, setTeveErro] = useState(false);

  // Sub-diálogo do Selecionador de Produtos
  const [modalEscolherProdutoAberto, setModalEscolherProdutoAberto] = useState(false);
  const [pesquisaProduto, setPesquisaProduto] = useState('');
  const [produtoEscolhidoTemp, setProdutoEscolhidoTemp] = useState<Produto | null>(null);
  const [quantidadeTemp, setQuantidadeTemp] = useState('1');

  // Clientes únicos agrupados dos fiados existentes
  const clientesExistentes = useMemo(() => {
    const mapa = new Map<
      string,
      { nome: string; telefone?: string; divida: number }
    >();

    listaFiados.forEach((f) => {
      const reg = mapa.get(f.nomeCliente) || {
        nome: f.nomeCliente,
        telefone: f.telefoneCliente,
        divida: 0,
      };
      if (!f.estaLiquidado) {
        reg.divida += f.valorPendente;
      }
      if (f.telefoneCliente && !reg.telefone) {
        reg.telefone = f.telefoneCliente;
      }
      mapa.set(f.nomeCliente, reg);
    });

    return Array.from(mapa.values());
  }, [listaFiados]);

  // Clientes existentes filtrados pela pesquisa
  const clientesFiltrados = useMemo(() => {
    if (!pesquisaClienteExistente.trim()) return clientesExistentes;
    return clientesExistentes.filter((c) =>
      c.nome.toLowerCase().includes(pesquisaClienteExistente.toLowerCase())
    );
  }, [clientesExistentes, pesquisaClienteExistente]);

  // Produtos filtrados na busca do sub-dialog
  const produtosFiltradosDialog = useMemo(() => {
    if (!pesquisaProduto.trim()) return listaProdutos;
    return listaProdutos.filter((p) =>
      p.nome.toLowerCase().includes(pesquisaProduto.toLowerCase()) ||
      p.categoria.toLowerCase().includes(pesquisaProduto.toLowerCase())
    );
  }, [listaProdutos, pesquisaProduto]);

  // Cálculo do total
  const totalProdutos = useMemo(() => {
    return produtosSelecionados.reduce(
      (acc, item) => acc + item.produto.precoVenda * item.quantidade,
      0
    );
  }, [produtosSelecionados]);

  const totalGeral = useMemo(() => {
    const manual = parseFloat(valorManual) || 0;
    return manual + totalProdutos;
  }, [valorManual, totalProdutos]);

  // Atualizar quantidade de um produto na lista
  const atualizarQuantidadeProduto = (produtoId: string, delta: number) => {
    setProdutosSelecionados((antigos) => {
      return antigos
        .map((item) => {
          if (item.produto.id === produtoId) {
            const novaQtd = item.quantidade + delta;
            return { ...item, quantidade: novaQtd };
          }
          return item;
        })
        .filter((item) => item.quantidade > 0);
    });
  };

  // Adicionar produto selecionado no sub-dialog
  const confirmarAdicionarProduto = () => {
    if (!produtoEscolhidoTemp) return;
    const qtdNum = parseFloat(quantidadeTemp) || 1;

    setProdutosSelecionados((antigos) => {
      const existente = antigos.find(
        (it) => it.produto.id === produtoEscolhidoTemp.id
      );
      if (existente) {
        return antigos.map((it) =>
          it.produto.id === produtoEscolhidoTemp.id
            ? { ...it, quantidade: it.quantidade + qtdNum }
            : it
        );
      }
      return [...antigos, { produto: produtoEscolhidoTemp, quantidade: qtdNum }];
    });

    setProdutoEscolhidoTemp(null);
    setQuantidadeTemp('1');
    setPesquisaProduto('');
    setModalEscolherProdutoAberto(false);
  };

  // Submeter Fiado
  const submeterFiado = () => {
    const nomeFinal =
      abaCliente === 0
        ? clienteExistenteSelecionado?.nome
        : nomeCliente.trim();

    const telefoneFinal =
      abaCliente === 0
        ? clienteExistenteSelecionado?.telefone
        : telefoneCliente.trim() || undefined;

    if (!nomeFinal || totalGeral <= 0) {
      setTeveErro(true);
      Alert.alert(
        'Aviso',
        'Por favor, selecione ou insira o cliente e um valor válido!'
      );
      return;
    }

    // Criar descrição das observações caso haja produtos
    let observacoesCompletas = nota.trim();
    if (produtosSelecionados.length > 0) {
      const itensTexto = produtosSelecionados
        .map((it) => `${it.quantidade}x ${it.produto.nome}`)
        .join(', ');
      observacoesCompletas = observacoesCompletas
        ? `${observacoesCompletas} (${itensTexto})`
        : itensTexto;
    }

    registarNovoFiado({
      nomeCliente: nomeFinal,
      telefoneCliente: telefoneFinal,
      valor: totalGeral,
      dataVencimento: vencimento.trim() || '2026-09-30',
      observacoes: observacoesCompletas || undefined,
    });

    Alert.alert('Sucesso', `Fiado de ${formatarKwanza(totalGeral)} registado com sucesso!`);

    // Resetar formulário
    setNomeCliente('');
    setTelefoneCliente('');
    setLimiteCredito('');
    setClienteExistenteSelecionado(null);
    setPesquisaClienteExistente('');
    setProdutosSelecionados([]);
    setValorManual('');
    setNota('');
    setTeveErro(false);
    fecharModalNovoFiado();
  };

  return (
    <Modal
      visible={modalNovoFiadoAberto}
      animationType="slide"
      transparent={false}
      onRequestClose={fecharModalNovoFiado}
    >
      <SafeAreaView style={estilos.ecraCompleto}>
        <View style={estilos.contentor}>
          {/* HEADER: Botão Voltar + Título Centralizado + Badge Verde com Valor Total */}
          <View style={estilos.cabecalhoLinha}>
            <TouchableOpacity
              onPress={fecharModalNovoFiado}
              style={estilos.botaoVoltar}
              activeOpacity={0.7}
            >
              <IconeApp nome="seta-esquerda" tamanho={22} cor="#1A1A1A" />
            </TouchableOpacity>

            <Text style={estilos.tituloPrincipal}>Registar Fiado</Text>

            <View style={estilos.badgeTotalTopo}>
              <Text style={estilos.textoBadgeTotal}>
                {formatarKwanza(totalGeral)}
              </Text>
            </View>
          </View>

          {/* FORMULÁRIO SCROLLÁVEL */}
          <ScrollView
            style={estilos.scrollArea}
            contentContainerStyle={estilos.scrollConteudo}
            showsVerticalScrollIndicator={false}
          >
            {/* CARTÃO 1: CLIENTE */}
            <View style={estilos.cartaoBranco}>
              {/* Título do Cartão */}
              <View style={estilos.linhaTituloCartao}>
                <IconeApp nome="pessoas" tamanho={20} cor="#666666" />
                <Text style={estilos.tituloCartao}>Cliente</Text>
              </View>

              {/* Botões Simétricos de Abas Lado a Lado (52dp de altura cada) */}
              <View style={estilos.linhaAbasCliente}>
                <TouchableOpacity
                  style={[
                    estilos.botaoAbaCliente,
                    abaCliente === 0
                      ? estilos.botaoAbaClienteAtivo
                      : estilos.botaoAbaClienteInativo,
                  ]}
                  onPress={() => setAbaCliente(0)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      estilos.textoAbaCliente,
                      abaCliente === 0
                        ? estilos.textoAbaClienteAtivo
                        : estilos.textoAbaClienteInativo,
                    ]}
                  >
                    Cliente Existente
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    estilos.botaoAbaCliente,
                    abaCliente === 1
                      ? estilos.botaoAbaClienteAtivo
                      : estilos.botaoAbaClienteInativo,
                  ]}
                  onPress={() => setAbaCliente(1)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      estilos.textoAbaCliente,
                      abaCliente === 1
                        ? estilos.textoAbaClienteAtivo
                        : estilos.textoAbaClienteInativo,
                    ]}
                  >
                    Novo Cliente
                  </Text>
                </TouchableOpacity>
              </View>

              {/* CONTEÚDO DA ABA 0: CLIENTE EXISTENTE */}
              {abaCliente === 0 ? (
                <View style={estilos.blocoConteudoAba}>
                  {/* Caixa de Pesquisa do Cliente Existente */}
                  <View style={estilos.caixaInputComIcone}>
                    <IconeApp nome="pessoas" tamanho={18} cor="#666666" />
                    <TextInput
                      style={estilos.inputTexto}
                      placeholder={
                        clienteExistenteSelecionado?.nome ||
                        'Selecionar cliente...'
                      }
                      placeholderTextColor={
                        clienteExistenteSelecionado ? '#1A1A1A' : '#666666'
                      }
                      value={pesquisaClienteExistente}
                      onChangeText={(txt) => {
                        setPesquisaClienteExistente(txt);
                        setDropdownClienteAberto(true);
                      }}
                      onFocus={() => setDropdownClienteAberto(true)}
                    />
                  </View>

                  {/* Dropdown com a lista de clientes existentes */}
                  {dropdownClienteAberto && (
                    <View style={estilos.caixaDropdownClientes}>
                      <ScrollView
                        style={{ maxHeight: 180 }}
                        nestedScrollEnabled={true}
                      >
                        {clientesFiltrados.length === 0 ? (
                          <Text style={estilos.textoNenhumCliente}>
                            Nenhum cliente encontrado
                          </Text>
                        ) : (
                          clientesFiltrados.map((cust) => (
                            <TouchableOpacity
                              key={cust.nome}
                              style={estilos.itemClienteDropdown}
                              onPress={() => {
                                setClienteExistenteSelecionado(cust);
                                setPesquisaClienteExistente('');
                                setDropdownClienteAberto(false);
                              }}
                              activeOpacity={0.7}
                            >
                              <View style={estilos.linhaItemClienteEsquerda}>
                                <View style={estilos.avatarLetraCliente}>
                                  <Text style={estilos.letraAvatar}>
                                    {cust.nome.trim()[0]?.toUpperCase() || 'C'}
                                  </Text>
                                </View>
                                <Text style={estilos.nomeClienteItem}>
                                  {cust.nome}
                                </Text>
                              </View>

                              <Text
                                style={[
                                  estilos.dividaClienteItem,
                                  {
                                    color:
                                      cust.divida > 0 ? '#E53E3E' : '#006C49',
                                  },
                                ]}
                              >
                                {formatarKwanza(cust.divida)}
                              </Text>
                            </TouchableOpacity>
                          ))
                        )}
                      </ScrollView>
                    </View>
                  )}

                  {/* Card Verde do Cliente Selecionado */}
                  {clienteExistenteSelecionado && (
                    <View style={estilos.cardClienteSelecionado}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <IconeApp nome="check" tamanho={18} cor="#006C49" />
                        <Text style={estilos.textoClienteSelecionado}>
                          Selecionado: {clienteExistenteSelecionado.nome}
                        </Text>
                      </View>

                      <TouchableOpacity
                        onPress={() => setClienteExistenteSelecionado(null)}
                        activeOpacity={0.7}
                      >
                        <IconeApp nome="fechar" tamanho={18} cor="#E53E3E" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ) : (
                /* CONTEÚDO DA ABA 1: NOVO CLIENTE */
                <View style={estilos.blocoConteudoAba}>
                  {/* Nome Completo */}
                  <View
                    style={[
                      estilos.caixaInputComIcone,
                      teveErro && !nomeCliente.trim() && estilos.inputComErro,
                    ]}
                  >
                    <IconeApp nome="pessoas" tamanho={18} cor="#666666" />
                    <TextInput
                      style={estilos.inputTexto}
                      placeholder="Nome completo do cliente"
                      placeholderTextColor="#666666"
                      value={nomeCliente}
                      onChangeText={setNomeCliente}
                    />
                  </View>

                  {/* Contacto Telefónico */}
                  <View style={estilos.caixaInputComIcone}>
                    <IconeApp nome="telefone" tamanho={18} cor="#666666" />
                    <TextInput
                      style={estilos.inputTexto}
                      placeholder="+244 9XX XXX XXX"
                      placeholderTextColor="#666666"
                      keyboardType="phone-pad"
                      value={telefoneCliente}
                      onChangeText={setTelefoneCliente}
                    />
                  </View>

                  {/* Limite de Crédito Opcional */}
                  <View style={estilos.caixaInputComIcone}>
                    <IconeApp nome="carteira" tamanho={18} cor="#666666" />
                    <TextInput
                      style={estilos.inputTexto}
                      placeholder="Limite de Crédito opcional"
                      placeholderTextColor="#666666"
                      keyboardType="numeric"
                      value={limiteCredito}
                      onChangeText={setLimiteCredito}
                    />
                  </View>
                </View>
              )}
            </View>

            {/* CARTÃO 2: PRODUTOS */}
            <View style={estilos.cartaoBranco}>
              {/* Título do Cartão */}
              <View style={estilos.linhaTituloCartao}>
                <IconeApp nome="carrinho" tamanho={20} cor="#666666" />
                <Text style={estilos.tituloCartao}>Produtos</Text>
              </View>

              {/* Botão largo para "Adicionar Produto da Lista" com altura 52dp */}
              <TouchableOpacity
                style={estilos.botaoAdicionarProdutoLista}
                onPress={() => setModalEscolherProdutoAberto(true)}
                activeOpacity={0.8}
              >
                <IconeApp nome="mais" tamanho={20} cor="#006C49" />
                <Text style={estilos.textoAdicionarProdutoLista}>
                  Adicionar Produto da Lista
                </Text>
              </TouchableOpacity>

              {/* Lista dos Produtos Selecionados */}
              {produtosSelecionados.length > 0 && (
                <View style={estilos.listaProdutosSelecionados}>
                  {produtosSelecionados.map((item) => {
                    const prod = item.produto;
                    const qty = item.quantidade;
                    return (
                      <View key={prod.id} style={estilos.itemProdutoSelecionado}>
                        <View style={{ flex: 1 }}>
                          <Text style={estilos.nomeProdutoItem} numberOfLines={1}>
                            {prod.nome}
                          </Text>
                          <Text style={estilos.precoUnitarioItem}>
                            {formatarKwanza(prod.precoVenda)}
                          </Text>
                        </View>

                        {/* Controles de Quantidade (- / +) com fundo roxo claro */}
                        <View style={estilos.blocoStepper}>
                          <TouchableOpacity
                            style={estilos.botaoStepper}
                            onPress={() => atualizarQuantidadeProduto(prod.id, -1)}
                            activeOpacity={0.7}
                          >
                            <IconeApp nome="menos" tamanho={16} cor="#7C3AED" />
                          </TouchableOpacity>

                          <Text style={estilos.textoQuantidadeStepper}>
                            {qty}
                          </Text>

                          <TouchableOpacity
                            style={estilos.botaoStepper}
                            onPress={() => atualizarQuantidadeProduto(prod.id, 1)}
                            activeOpacity={0.7}
                          >
                            <IconeApp nome="mais" tamanho={16} cor="#7C3AED" />
                          </TouchableOpacity>
                        </View>

                        <Text style={estilos.subtotalItem}>
                          {formatarKwanza(prod.precoVenda * qty)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Divisor "ou insira o valor manualmente" */}
              <Text style={estilos.divisorManual}>
                — ou insira o valor manualmente —
              </Text>

              {/* Input de Valor Manual com sufixo Kz */}
              <View style={estilos.caixaInputComSufixo}>
                <TextInput
                  style={estilos.inputTexto}
                  placeholder="Valor total em dívida"
                  placeholderTextColor="#666666"
                  keyboardType="numeric"
                  value={valorManual}
                  onChangeText={setValorManual}
                />
                <Text style={estilos.sufixoKz}>Kz</Text>
              </View>
            </View>

            {/* CAMPOS: VENCIMENTO & NOTAS */}
            {/* Data de Vencimento */}
            <View style={estilos.caixaCampoComRotulo}>
              <Text style={estilos.rotuloCampoFlutuante}>Data de Vencimento</Text>
              <View style={estilos.caixaInputComIcone}>
                <TextInput
                  style={estilos.inputTexto}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#666666"
                  value={vencimento}
                  onChangeText={setVencimento}
                />
                <IconeApp nome="calendario" tamanho={18} cor="#666666" />
              </View>
            </View>

            {/* Nota / Descrição */}
            <View style={estilos.caixaCampoComRotulo}>
              <Text style={estilos.rotuloCampoFlutuante}>Nota / Descrição</Text>
              <TextInput
                style={[estilos.inputTextoMultiline]}
                placeholder="Observações sobre o fiado"
                placeholderTextColor="#666666"
                multiline
                numberOfLines={3}
                value={nota}
                onChangeText={setNota}
              />
            </View>
          </ScrollView>

          {/* FOOTER: Linha de Total + Botões Cancelar e Confirmar (52dp de altura cada) */}
          <View style={estilos.rodapeFixo}>
            <View style={estilos.linhaTotalRodape}>
              <Text style={estilos.rotuloTotalRodape}>Total</Text>
              <Text style={estilos.valorTotalRodape}>
                {formatarKwanza(totalGeral)}
              </Text>
            </View>

            <View style={estilos.linhaBotoesRodape}>
              {/* Botão Cancelar (Outlined Vermelho) */}
              <TouchableOpacity
                style={estilos.botaoCancelar}
                onPress={fecharModalNovoFiado}
                activeOpacity={0.8}
              >
                <Text style={estilos.textoBotaoCancelar}>Cancelar</Text>
              </TouchableOpacity>

              {/* Botão Confirmar (Sólido Verde) */}
              <TouchableOpacity
                style={estilos.botaoConfirmar}
                onPress={submeterFiado}
                activeOpacity={0.85}
              >
                <Text style={estilos.textoBotaoConfirmar}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* SUB-DIALOG: SELECIONADOR DE PRODUTO DA LISTA */}
        <Modal
          visible={modalEscolherProdutoAberto}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setModalEscolherProdutoAberto(false)}
        >
          <View style={estilos.fundoMascaraDialog}>
            <View style={estilos.janelaDialogProduto}>
              <Text style={estilos.tituloDialogProduto}>
                Adicionar Produto
              </Text>

              {/* Campo de Busca */}
              <View style={estilos.caixaBuscaProdutoDialog}>
                <IconeApp nome="lupa" tamanho={18} cor="#666666" />
                <TextInput
                  style={estilos.inputTexto}
                  placeholder="Pesquisar produto..."
                  placeholderTextColor="#666666"
                  value={pesquisaProduto}
                  onChangeText={setPesquisaProduto}
                />
              </View>

              {/* Lista com scroll dos produtos */}
              <ScrollView
                style={{ maxHeight: 200, marginVertical: 8 }}
                nestedScrollEnabled={true}
              >
                {produtosFiltradosDialog.map((prod) => {
                  const isSelected = produtoEscolhidoTemp?.id === prod.id;
                  return (
                    <TouchableOpacity
                      key={prod.id}
                      style={[
                        estilos.itemProdutoDialog,
                        isSelected && estilos.itemProdutoDialogSelecionado,
                      ]}
                      onPress={() => setProdutoEscolhidoTemp(prod)}
                      activeOpacity={0.7}
                    >
                      <View>
                        <Text style={estilos.nomeProdutoDialog}>
                          {prod.nome}
                        </Text>
                        <Text style={estilos.precoProdutoDialog}>
                          Preço: {formatarKwanza(prod.precoVenda)}
                        </Text>
                      </View>

                      {isSelected && (
                        <IconeApp nome="check" tamanho={18} cor="#006C49" />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Quantidade se houver produto selecionado */}
              {produtoEscolhidoTemp && (
                <View style={{ marginBottom: 12 }}>
                  <Text style={estilos.rotuloQtdDialog}>Quantidade</Text>
                  <TextInput
                    style={estilos.inputQtdDialog}
                    keyboardType="numeric"
                    value={quantidadeTemp}
                    onChangeText={setQuantidadeTemp}
                  />
                </View>
              )}

              {/* Ações do Dialog */}
              <View style={estilos.linhaAcoesDialog}>
                <TouchableOpacity
                  style={estilos.botaoCancelarDialog}
                  onPress={() => {
                    setProdutoEscolhidoTemp(null);
                    setModalEscolherProdutoAberto(false);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={estilos.textoCancelarDialog}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    estilos.botaoAdicionarDialog,
                    !produtoEscolhidoTemp && { opacity: 0.5 },
                  ]}
                  onPress={confirmarAdicionarProduto}
                  disabled={!produtoEscolhidoTemp}
                  activeOpacity={0.85}
                >
                  <Text style={estilos.textoAdicionarDialog}>Adicionar</Text>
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
  ecraCompleto: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  contentor: {
    flex: 1,
    padding: 16,
  },
  cabecalhoLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  botaoVoltar: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tituloPrincipal: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  badgeTotalTopo: {
    backgroundColor: '#E6F4EA',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  textoBadgeTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#006C49',
  },
  scrollArea: {
    flex: 1,
  },
  scrollConteudo: {
    paddingVertical: 12,
    gap: 16,
  },
  cartaoBranco: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 16,
  },
  linhaTituloCartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tituloCartao: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  linhaAbasCliente: {
    flexDirection: 'row',
    gap: 12,
  },
  botaoAbaCliente: {
    flex: 1,
    height: 50,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoAbaClienteAtivo: {
    backgroundColor: '#006C49',
  },
  botaoAbaClienteInativo: {
    backgroundColor: '#F1F5F9',
  },
  textoAbaCliente: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  textoAbaClienteAtivo: {
    color: '#FFFFFF',
  },
  textoAbaClienteInativo: {
    color: '#64748B',
  },
  blocoConteudoAba: {
    gap: 12,
  },
  caixaInputComIcone: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    gap: 10,
  },
  caixaInputComSufixo: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
  },
  inputTexto: {
    flex: 1,
    fontSize: 14,
    color: '#1A1A1A',
  },
  sufixoKz: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666666',
    marginLeft: 8,
  },
  inputComErro: {
    borderColor: '#E53E3E',
  },
  caixaDropdownClientes: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 6,
  },
  textoNenhumCliente: {
    padding: 12,
    color: '#666666',
    fontSize: 13,
    textAlign: 'center',
  },
  itemClienteDropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
  },
  linhaItemClienteEsquerda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarLetraCliente: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0, 150, 101, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letraAvatar: {
    color: '#006C49',
    fontWeight: 'bold',
    fontSize: 14,
  },
  nomeClienteItem: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  dividaClienteItem: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  cardClienteSelecionado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E6F4EA',
    borderRadius: 16,
    padding: 12,
  },
  textoClienteSelecionado: {
    fontWeight: 'bold',
    color: '#006C49',
    fontSize: 14,
  },
  botaoAdicionarProdutoLista: {
    height: 52,
    borderRadius: 100,
    backgroundColor: '#E6F4EA',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  textoAdicionarProdutoLista: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#006C49',
  },
  listaProdutosSelecionados: {
    gap: 8,
  },
  itemProdutoSelecionado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  nomeProdutoItem: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  precoUnitarioItem: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  blocoStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 8,
  },
  botaoStepper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F0FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoQuantidadeStepper: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1A1A1A',
    minWidth: 16,
    textAlign: 'center',
  },
  subtotalItem: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  divisorManual: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  caixaCampoComRotulo: {
    gap: 6,
  },
  rotuloCampoFlutuante: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
  },
  inputTextoMultiline: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    padding: 12,
    fontSize: 14,
    color: '#1A1A1A',
    height: 80,
    textAlignVertical: 'top',
  },
  rodapeFixo: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#F8F9FE',
  },
  linhaTotalRodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  rotuloTotalRodape: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  valorTotalRodape: {
    fontSize: 22,
    fontWeight: '900',
    color: '#006C49',
  },
  linhaBotoesRodape: {
    flexDirection: 'row',
    gap: 12,
  },
  botaoCancelar: {
    flex: 1,
    height: 52,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: '#E53E3E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotaoCancelar: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E53E3E',
  },
  botaoConfirmar: {
    flex: 1,
    height: 52,
    borderRadius: 100,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotaoConfirmar: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  // Estilos do Sub-Dialog
  fundoMascaraDialog: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  janelaDialogProduto: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  tituloDialogProduto: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  caixaBuscaProdutoDialog: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    gap: 8,
  },
  itemProdutoDialog: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
  },
  itemProdutoDialogSelecionado: {
    backgroundColor: 'rgba(0, 150, 101, 0.1)',
  },
  nomeProdutoDialog: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  precoProdutoDialog: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  rotuloQtdDialog: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
    marginBottom: 4,
  },
  inputQtdDialog: {
    height: 46,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#1A1A1A',
  },
  linhaAcoesDialog: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  botaoCancelarDialog: {
    flex: 1,
    height: 48,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: '#E53E3E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoCancelarDialog: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#E53E3E',
  },
  botaoAdicionarDialog: {
    flex: 1,
    height: 48,
    borderRadius: 100,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoAdicionarDialog: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
