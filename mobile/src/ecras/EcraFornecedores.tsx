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
  Linking,
  Platform
} from 'react-native';
import { Cores } from '../constantes/Cores';
import { SEM_CONTORNO_FOCO } from '../utilitarios/Estilos';
import { useDados, useUI } from '../contexto/ContextoAplicacao';
import { Fornecedor } from '../tipos/Modelos';
import { IconeApp } from '../componentes/IconeApp';

export const EcraFornecedores: React.FC = () => {
  const { listaFornecedores, adicionarFornecedor, removerFornecedor } = useDados();
  const { mudarAba } = useUI();

  const [pesquisa, setPesquisa] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todos');
  const [modalNovoAberto, setModalNovoAberto] = useState(false);

  // Campos do formulário de novo fornecedor
  const [novoNome, setNovoNome] = useState('');
  const [novaCategoria, setNovaCategoria] = useState('Alimentos');
  const [novoContacto, setNovoContacto] = useState('');
  const [novaDescricao, setNovaDescricao] = useState('');
  const [novoEndereco, setNovoEndereco] = useState('');
  const [novoHorario, setNovoHorario] = useState('');

  const categorias = [
    'Todos',
    'Bebidas',
    'Armazéns',
    'Alimentos',
    'Supermercados',
    'Lojas de Conveniência',
    'Outros'
  ];

  // Filtro idêntico ao Kotlin FornecedoresScreen.kt
  const fornecedoresFiltrados = useMemo(() => {
    return (listaFornecedores || []).filter((f) => {
      const matchCat =
        categoriaFiltro === 'Todos' ||
        f.categoriaFornecida.toLowerCase() === categoriaFiltro.toLowerCase() ||
        (categoriaFiltro === 'Alimentos' &&
          (f.categoriaFornecida.toLowerCase().includes('aliment') ||
            f.categoriaFornecida.toLowerCase().includes('comida') ||
            f.categoriaFornecida.toLowerCase().includes('fruta'))) ||
        (categoriaFiltro === 'Outros' &&
          !['bebidas', 'armazéns', 'alimentos', 'supermercados', 'lojas de conveniência'].includes(
            f.categoriaFornecida.toLowerCase()
          ));

      const q = pesquisa.toLowerCase().trim();
      const matchSearch =
        !q ||
        f.nomeEmpresa.toLowerCase().includes(q) ||
        (f.descricao && f.descricao.toLowerCase().includes(q)) ||
        f.categoriaFornecida.toLowerCase().includes(q) ||
        f.contacto.toLowerCase().includes(q) ||
        f.localizacao.toLowerCase().includes(q);

      return matchCat && matchSearch;
    });
  }, [listaFornecedores, categoriaFiltro, pesquisa]);

  // Estilo e ícones de categoria idênticos ao Kotlin StockComponents.kt
  const obterEstiloCategoria = (cat: string) => {
    const c = cat.toLowerCase();
    if (c.includes('aliment')) {
      return { bg: '#E6F4EA', text: '#137333', icon: '🌾' };
    }
    if (c.includes('bebida')) {
      return { bg: '#E8F0FE', text: '#1A73E8', icon: '🥤' };
    }
    if (c.includes('armazém') || c.includes('armazem')) {
      return { bg: '#FEF3C7', text: '#B45309', icon: '🏭' };
    }
    if (c.includes('supermercado')) {
      return { bg: '#F0FDF4', text: '#15803D', icon: '🛒' };
    }
    if (c.includes('conveniência') || c.includes('conveniencia')) {
      return { bg: '#FFF7ED', text: '#C2410C', icon: '🏪' };
    }
    return { bg: '#F3E8FF', text: '#7C3AED', icon: '📦' };
  };

  const handleEntrarContacto = (fornecedor: Fornecedor) => {
    const numLimpo = fornecedor.contacto.replace(/\s+/g, '');
    Alert.alert(
      fornecedor.nomeEmpresa,
      `Como deseja entrar em contacto?\n${fornecedor.contacto}`,
      [
        {
          text: 'Fazer Chamada',
          onPress: () => {
            Linking.openURL(`tel:${numLimpo}`).catch(() => {
              Alert.alert('Chamada', `Número: ${fornecedor.contacto}`);
            });
          }
        },
        {
          text: 'WhatsApp',
          onPress: () => {
            const waNum = numLimpo.replace('+', '');
            Linking.openURL(`https://wa.me/${waNum}?text=Olá%20${encodeURIComponent(fornecedor.nomeEmpresa)},%20gostaria%20de%20fazer%20um%20pedido.`).catch(() => {
              Alert.alert('WhatsApp', `Número WhatsApp: ${fornecedor.contacto}`);
            });
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const confirmarEliminacao = (fornecedor: Fornecedor) => {
    Alert.alert(
      'Remover Fornecedor',
      `Tem a certeza de que deseja remover "${fornecedor.nomeEmpresa}" da lista de parceiros?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => removerFornecedor(fornecedor.id)
        }
      ]
    );
  };

  const salvarNovoFornecedor = () => {
    if (!novoNome.trim()) {
      Alert.alert('Atenção', 'Por favor, insira o nome da empresa ou distribuidor.');
      return;
    }
    if (!novoContacto.trim()) {
      Alert.alert('Atenção', 'Por favor, insira um contacto telefónico.');
      return;
    }

    adicionarFornecedor({
      nomeEmpresa: novoNome.trim(),
      categoriaFornecida: novaCategoria,
      contacto: novoContacto.trim(),
      descricao: novaDescricao.trim() || 'Sem descrição.',
      localizacao: novoEndereco.trim() || 'Luanda, Angola',
      horarioFuncionamento: novoHorario.trim() || 'Seg–Sáb · 08h00–17h00'
    });

    // Reset formulário
    setNovoNome('');
    setNovoContacto('');
    setNovaDescricao('');
    setNovoEndereco('');
    setNovoHorario('');
    setModalNovoAberto(false);
  };

  return (
    <View style={estilos.contentor}>
      {/* 1. TOP APP BAR (EXATAMENTE COMO NO KOTLIN) */}
      <View style={estilos.topAppBar}>
        <TouchableOpacity
          style={estilos.botaoVoltar}
          onPress={() => mudarAba('INICIO')}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <IconeApp nome="seta-esquerda" tamanho={24} cor="#1E2134" />
        </TouchableOpacity>

        <View style={estilos.blocoTitulo}>
          <Text style={estilos.tituloTopo}>Fornecedores</Text>
          <Text style={estilos.subtituloTopo}>
            {fornecedoresFiltrados.length} registados
          </Text>
        </View>

        {/* Botão de Adição Circular Verde (#006C49) */}
        <TouchableOpacity
          style={estilos.botaoCircularAdicionar}
          onPress={() => setModalNovoAberto(true)}
          activeOpacity={0.85}
        >
          <IconeApp nome="mais" tamanho={22} cor="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* 2. BARRA DE PESQUISA (HEIGHT 56, ROUNDED 12, OUTLINE) */}
      <View style={estilos.contentorPesquisaWrapper}>
        <View style={estilos.caixaPesquisa}>
          <IconeApp nome="lupa" tamanho={20} cor="#64748B" />
          <TextInput
            style={estilos.inputPesquisa}
            placeholder="Pesquisar fornecedores..."
            placeholderTextColor="#64748B"
            value={pesquisa}
            onChangeText={setPesquisa}
          />
          {pesquisa.length > 0 && (
            <TouchableOpacity onPress={() => setPesquisa('')}>
              <IconeApp nome="fechar" tamanho={16} cor="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 3. CARROSSEL HORIZONTAL DE CATEGORIAS (PILLS) */}
      <View style={estilos.contentorFiltros}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilos.linhaFiltros}
        >
          {categorias.map((cat) => {
            const selecionado = categoriaFiltro === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  estilos.pillFiltro,
                  selecionado ? estilos.pillFiltroAtivo : estilos.pillFiltroInativo
                ]}
                onPress={() => setCategoriaFiltro(cat)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    estilos.textoPillFiltro,
                    selecionado ? estilos.textoPillAtivo : estilos.textoPillInativo
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 4. LISTA DE FORNECEDORES (SUPPLIER CARDS IDÊNTICOS AO KOTLIN) */}
      {/* 4. LISTA DE FORNECEDORES - FlatList: so desenha os cartoes visiveis */}
      <FlatList
        data={fornecedoresFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={({ item: fornecedor }) => {
          const estilo = obterEstiloCategoria(fornecedor.categoriaFornecida);

          return (
              <View key={fornecedor.id} style={estilos.cardFornecedor}>
                {/* Header Row: Logo + Info + Delete button */}
                <View style={estilos.topoCardFornecedor}>
                  <View style={estilos.linhaLogoEInfo}>
                    {/* Logo Box 56x56 */}
                    <View style={[estilos.logoBox, { backgroundColor: estilo.bg }]}>
                      <Text style={estilos.logoEmoji}>{estilo.icon}</Text>
                    </View>

                    <View style={estilos.colunaInfoFornecedor}>
                      <Text style={estilos.nomeFornecedor} numberOfLines={1}>
                        {fornecedor.nomeEmpresa}
                      </Text>

                      {/* Category Badge */}
                      <View style={[estilos.badgeCategoria, { backgroundColor: estilo.bg }]}>
                        <Text style={[estilos.textoBadgeCategoria, { color: estilo.text }]}>
                          {fornecedor.categoriaFornecida}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Botão de Excluir Vermelho */}
                  <TouchableOpacity
                    style={estilos.botaoRemover}
                    onPress={() => confirmarEliminacao(fornecedor)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <IconeApp nome="lixo" tamanho={18} cor="#FF453A" />
                  </TouchableOpacity>
                </View>

                {/* Description */}
                {fornecedor.descricao ? (
                  <Text style={estilos.descricaoFornecedor}>
                    {fornecedor.descricao}
                  </Text>
                ) : null}

                {/* Info Details Section (Address, Phone, Hours) */}
                <View style={estilos.seccaoDetalhes}>
                  {/* Address Row */}
                  <View style={estilos.linhaDetalhe}>
                    <IconeApp nome="pin" tamanho={16} cor="#64748B" />
                    <Text style={estilos.textoDetalhe} numberOfLines={1}>
                      {fornecedor.localizacao}
                    </Text>
                  </View>

                  {/* Phone Row */}
                  <View style={estilos.linhaDetalhe}>
                    <IconeApp nome="telefone" tamanho={16} cor="#64748B" />
                    <Text style={estilos.textoDetalhe}>
                      {fornecedor.contacto}
                    </Text>
                  </View>

                  {/* Hours Row */}
                  {fornecedor.horarioFuncionamento ? (
                    <View style={estilos.linhaDetalhe}>
                      <IconeApp nome="relogio" tamanho={16} cor="#64748B" />
                      <Text style={estilos.textoDetalhe}>
                        {fornecedor.horarioFuncionamento}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Call to Action Button: "Entrar em Contacto" (Height 48, Pill 9999, #006C49) */}
                <TouchableOpacity
                  style={estilos.botaoEntrarContacto}
                  onPress={() => handleEntrarContacto(fornecedor)}
                  activeOpacity={0.85}
                >
                  <IconeApp nome="mensagem" tamanho={18} cor="#FFFFFF" />
                  <Text style={estilos.textoEntrarContacto}>
                    Entrar em Contacto
                  </Text>
                </TouchableOpacity>
              </View>
            );
        }}
        ListEmptyComponent={
          <View style={estilos.estadoVazio}>
            <IconeApp nome="camiao" tamanho={64} cor="rgba(100, 116, 139, 0.3)" />
            <Text style={estilos.textoEstadoVazio}>
              Nenhum fornecedor encontrado
            </Text>
          </View>
        }
        contentContainerStyle={estilos.scrollConteudo}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews
      />

      {/* 5. MODAL ADICIONAR FORNECEDOR (IDÊNTICO AO KOTLIN) */}
      <Modal
        visible={modalNovoAberto}
        transparent
        animationType="fade"
        onRequestClose={() => setModalNovoAberto(false)}
      >
        <View style={estilos.mascaraModal}>
          <View style={estilos.janelaModal}>
            <View style={estilos.topoModal}>
              <Text style={estilos.tituloModal}>Registar Fornecedor</Text>
              <Text style={estilos.subtituloModal}>
                Insira as informações do novo parceiro comercial:
              </Text>
            </View>

            <ScrollView
              style={{ maxHeight: 420 }}
              contentContainerStyle={{ gap: 12, paddingBottom: 10 }}
              showsVerticalScrollIndicator={false}
            >
              {/* Nome */}
              <View>
                <Text style={estilos.rotuloCampoModal}>Nome da Empresa *</Text>
                <TextInput
                  style={estilos.inputModal}
                  placeholder="ex: Distribuidora Central"
                  placeholderTextColor="#94A3B8"
                  value={novoNome}
                  onChangeText={setNovoNome}
                />
              </View>

              {/* Selector de Categoria */}
              <View>
                <Text style={estilos.rotuloCampoModal}>Categoria *</Text>
                <View style={estilos.gradeCategoriasModal}>
                  {['Alimentos', 'Bebidas', 'Armazéns', 'Supermercados', 'Outros'].map((catOpcao) => {
                    const sel = novaCategoria === catOpcao;
                    return (
                      <TouchableOpacity
                        key={catOpcao}
                        style={[
                          estilos.opcaoCategoriaModal,
                          sel && { backgroundColor: '#006C49', borderColor: '#006C49' }
                        ]}
                        onPress={() => setNovaCategoria(catOpcao)}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            estilos.textoOpcaoCategoriaModal,
                            sel && { color: '#FFFFFF', fontWeight: 'bold' }
                          ]}
                        >
                          {catOpcao}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Contacto */}
              <View>
                <Text style={estilos.rotuloCampoModal}>Contacto Telefónico *</Text>
                <TextInput
                  style={estilos.inputModal}
                  placeholder="+244 9XX XXX XXX"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  value={novoContacto}
                  onChangeText={setNovoContacto}
                />
              </View>

              {/* Observações / Descrição */}
              <View>
                <Text style={estilos.rotuloCampoModal}>Observações / Produtos</Text>
                <TextInput
                  style={[estilos.inputModal, { height: 65, textAlignVertical: 'top' }]}
                  placeholder="Itens fornecidos, marcas, condições de entrega..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  value={novaDescricao}
                  onChangeText={setNovaDescricao}
                />
              </View>

              {/* Endereço */}
              <View>
                <Text style={estilos.rotuloCampoModal}>Endereço / Localização</Text>
                <TextInput
                  style={estilos.inputModal}
                  placeholder="ex: Viana Park, Luanda"
                  placeholderTextColor="#94A3B8"
                  value={novoEndereco}
                  onChangeText={setNovoEndereco}
                />
              </View>

              {/* Horário */}
              <View>
                <Text style={estilos.rotuloCampoModal}>Horário de Funcionamento</Text>
                <TextInput
                  style={estilos.inputModal}
                  placeholder="ex: Seg–Sáb · 08h00–17h00"
                  placeholderTextColor="#94A3B8"
                  value={novoHorario}
                  onChangeText={setNovoHorario}
                />
              </View>
            </ScrollView>

            {/* HarmonyActionButtons: Cancelar + Confirmar */}
            <View style={estilos.linhaBotoesAcaoModal}>
              <TouchableOpacity
                style={estilos.botaoCancelarModal}
                onPress={() => setModalNovoAberto(false)}
                activeOpacity={0.7}
              >
                <Text style={estilos.textoCancelarModal}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={estilos.botaoConfirmarModal}
                onPress={salvarNovoFornecedor}
                activeOpacity={0.85}
              >
                <Text style={estilos.textoConfirmarModal}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // 1. Top App Bar
  topAppBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 8 : 12,
    paddingBottom: 12,
    backgroundColor: '#F8FAFC',
  },
  botaoVoltar: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  blocoTitulo: {
    flex: 1,
    marginLeft: 4,
  },
  tituloTopo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  subtituloTopo: {
    fontSize: 12,
    color: '#515F74',
    marginTop: 1,
  },
  botaoCircularAdicionar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },

  // 2. Caixa de Pesquisa
  contentorPesquisaWrapper: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  caixaPesquisa: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    gap: 12,
  },
  inputPesquisa: {
    flex: 1,
    fontSize: 15,
    color: '#1E2134',
    height: '100%',
    ...SEM_CONTORNO_FOCO,
  },

  // 3. Filtros
  contentorFiltros: {
    marginBottom: 12,
  },
  linhaFiltros: {
    paddingHorizontal: 16,
    gap: 8,
    paddingVertical: 4,
  },
  pillFiltro: {
    height: 38,
    borderRadius: 100,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillFiltroAtivo: {
    backgroundColor: '#006C49',
  },
  pillFiltroInativo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  textoPillFiltro: {
    fontSize: 13,
  },
  textoPillAtivo: {
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  textoPillInativo: {
    fontWeight: '500',
    color: '#515F74',
  },

  // 4. Lista e SupplierCard
  scrollArea: {
    flex: 1,
  },
  scrollConteudo: {
    paddingHorizontal: 16,
    paddingBottom: 95,
  },
  estadoVazio: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  textoEstadoVazio: {
    fontSize: 15,
    fontWeight: '500',
    color: '#64748B',
  },

  cardFornecedor: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    padding: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  topoCardFornecedor: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  linhaLogoEInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoEmoji: {
    fontSize: 28,
  },
  colunaInfoFornecedor: {
    flex: 1,
    gap: 4,
  },
  nomeFornecedor: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  badgeCategoria: {
    alignSelf: 'flex-start',
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  textoBadgeCategoria: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  botaoRemover: {
    padding: 4,
  },
  descricaoFornecedor: {
    fontSize: 14,
    color: '#515F74',
    lineHeight: 20,
  },

  seccaoDetalhes: {
    gap: 8,
  },
  linhaDetalhe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  textoDetalhe: {
    fontSize: 14,
    color: '#1C1C1E',
    flex: 1,
  },

  botaoEntrarContacto: {
    height: 48,
    borderRadius: 9999,
    backgroundColor: '#006C49',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  textoEntrarContacto: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  // 5. Modal Adicionar Fornecedor
  mascaraModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  janelaModal: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    gap: 16,
  },
  topoModal: {
    gap: 4,
  },
  tituloModal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  subtituloModal: {
    fontSize: 12,
    color: '#64748B',
  },
  rotuloCampoModal: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1E2134',
    marginBottom: 6,
  },
  inputModal: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#1E2134',
  },
  gradeCategoriasModal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  opcaoCategoriaModal: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textoOpcaoCategoriaModal: {
    fontSize: 12,
    color: '#515F74',
    fontWeight: '600',
  },
  linhaBotoesAcaoModal: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    paddingTop: 8,
  },
  botaoCancelarModal: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  textoCancelarModal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#515F74',
  },
  botaoConfirmarModal: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 100,
    backgroundColor: '#006C49',
  },
  textoConfirmarModal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
