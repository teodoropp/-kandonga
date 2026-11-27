import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Cores } from '../constantes/Cores';
import { useDados, useUI } from '../contexto/ContextoAplicacao';
import { CartaoMetrica } from '../componentes/CartaoMetrica';
import { CartaoVenda } from '../componentes/CartaoVenda';
import { CabecalhoGlobal } from '../componentes/CabecalhoGlobal';
import { IconeApp } from '../componentes/IconeApp';
import { ModalExportarVendas } from '../dialogos/ModalExportarVendas';
import { formatarCompactoKwanza, formatarKwanza } from '../utilitarios/Formatadores';


export const EcraVendas: React.FC = () => {
  const { listaVendas, listaProdutos, listaFiados } = useDados();
  const { abrirModalNovaVenda, abrirDetalhesVenda } = useUI();

  const [filtroPeriodo, setFiltroPeriodo] = useState<'TODOS' | 'HOJE' | 'SEMANA' | 'MES'>('TODOS');
  const [painelNotificacoesExpandido, setPainelNotificacoesExpandido] = useState<boolean>(false);
  const [notificacoesDispensadas, setNotificacoesDispensadas] = useState<boolean>(false);
  const [modalExportarVisivel, setModalExportarVisivel] = useState<boolean>(false);

  // Filtragem de vendas idêntica ao Kotlin
  const vendasFiltradas = useMemo(() => {
    const agora = Date.now();
    return listaVendas.filter((venda) => {
      switch (filtroPeriodo) {
        case 'HOJE': {
          const hoje = new Date();
          const dataVenda = new Date(venda.dataHora);
          return (
            dataVenda.getDate() === hoje.getDate() &&
            dataVenda.getMonth() === hoje.getMonth() &&
            dataVenda.getFullYear() === hoje.getFullYear()
          );
        }
        case 'SEMANA':
          return agora - venda.dataHora < 7 * 86400000;
        case 'MES':
          return agora - venda.dataHora < 30 * 86400000;
        default:
          return true;
      }
    });
  }, [listaVendas, filtroPeriodo]);

  // Métricas calculadas
  const totalReceita = useMemo(() => vendasFiltradas.reduce((acc, v) => acc + v.valorTotal, 0), [vendasFiltradas]);
  const totalLucro = useMemo(() => vendasFiltradas.reduce((acc, v) => acc + v.lucroTotal, 0), [vendasFiltradas]);
  const totalDinheiro = useMemo(
    () =>
      vendasFiltradas
        .filter((v) => v.metodoPagamento === 'DINHEIRO' || v.metodoPagamento === 'MULTICAIXA')
        .reduce((acc, v) => acc + v.valorTotal, 0),
    [vendasFiltradas]
  );
  const totalFiado = useMemo(
    () =>
      vendasFiltradas
        .filter((v) => v.metodoPagamento === 'FIADO')
        .reduce((acc, v) => acc + v.valorTotal, 0),
    [vendasFiltradas]
  );

  // Notificações Inteligentes
  const avisos = useMemo(() => {
    if (notificacoesDispensadas) return [];

    const lista: Array<{ titulo: string; descricao: string; cor: string }> = [];

    // 1. Stock Crítico (Vermelho)
    const produtosStockBaixo = listaProdutos.filter((p) => p.quantidadeStock <= p.limiteMinimoStock);
    if (produtosStockBaixo.length > 0) {
      const p = produtosStockBaixo[0];
      lista.push({
        titulo: 'Stock Crítico',
        descricao: `${p.nome} tem apenas ${p.quantidadeStock} ${p.unidade || 'un'} restantes.`,
        cor: '#FF453A',
      });
    }

    // 2. Fatura Pendente (Laranja)
    const fiadosPendentes = listaFiados.filter((f) => !f.estaLiquidado);
    if (fiadosPendentes.length > 0) {
      const f = fiadosPendentes[0];
      const restante = f.valorPendente;
      lista.push({
        titulo: 'Fatura Pendente',
        descricao: `Cliente ${f.nomeCliente} tem cobrança ativa de ${formatarKwanza(restante)}.`,
        cor: '#FF9F0A',
      });
    }

    // 3. Fiado Atrasado (Roxo)
    const fiadosAtrasados = listaFiados.filter(
      (f) => !f.estaLiquidado && new Date(f.dataVencimento).getTime() < Date.now()
    );
    if (fiadosAtrasados.length > 0) {
      const f = fiadosAtrasados[0];
      const restante = f.valorPendente;
      lista.push({
        titulo: 'Fiado Atrasado',
        descricao: `Vencimento ultrapassado para ${f.nomeCliente} (${formatarKwanza(restante)}).`,
        cor: '#BF5AF2',
      });
    }

    return lista;
  }, [listaProdutos, listaFiados, notificacoesDispensadas]);

  const cabecalhoListaVendas = (
    <View>
      <CabecalhoGlobal />

      <View style={estilos.cabecalhoVendasConteudo}>
        {/* CABEÇALHO DA TELA: TÍTULO + BADGE DE CONTAGEM + BOTÃO (+) */}
        <View style={estilos.linhaCabecalho}>
          <View style={estilos.blocoTitulo}>
            <Text style={estilos.tituloVendas}>Vendas</Text>
            <View style={estilos.badgeContagem}>
              <Text style={estilos.textoContagem}>{vendasFiltradas.length}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={estilos.botaoAdicionarVenda}
            onPress={abrirModalNovaVenda}
            activeOpacity={0.85}
          >
            <IconeApp nome="mais" tamanho={22} cor="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* PAINEL DE NOTIFICAÇÕES INTELIGENTES (Card 100% Branco com indicador neon) */}
        {avisos.length > 0 && (
          <View style={estilos.cardNotificacoes}>
            <View style={estilos.linhaTopoNotificacoes}>
              <View style={estilos.blocoEsquerdaNotificacoes}>
                <View style={estilos.circuloIconeSino}>
                  <IconeApp nome="sino" tamanho={18} cor="#006C49" />
                </View>
                <Text style={estilos.tituloNotificacoes}>Notificações Inteligentes</Text>
                <View style={estilos.badgeNumeroAvisos}>
                  <Text style={estilos.textoBadgeNumero}>{avisos.length}</Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => setPainelNotificacoesExpandido((prev) => !prev)}
                activeOpacity={0.7}
                style={estilos.botaoExpandir}
              >
                <Text style={estilos.textoBotaoExpandir}>
                  {painelNotificacoesExpandido ? 'Recolher' : 'Expandir'}
                </Text>
              </TouchableOpacity>
            </View>

            {painelNotificacoesExpandido && (
              <View style={estilos.corpoNotificacoesExpandido}>
                {avisos.map((aviso, idx) => (
                  <View key={idx} style={estilos.itemAviso}>
                    {/* Linha vertical neon */}
                    <View style={[estilos.indicadorNeon, { backgroundColor: aviso.cor }]} />

                    <View style={estilos.blocoTextosAviso}>
                      <Text style={estilos.tituloAviso}>{aviso.titulo}</Text>
                      <Text style={estilos.descricaoAviso} numberOfLines={2}>
                        {aviso.descricao}
                      </Text>
                    </View>
                  </View>
                ))}

                <TouchableOpacity
                  onPress={() => {
                    setNotificacoesDispensadas(true);
                    setPainelNotificacoesExpandido(false);
                    Alert.alert('Notificações', 'Notificações dispensadas temporariamente.');
                  }}
                  style={estilos.botaoDispensar}
                  activeOpacity={0.7}
                >
                  <Text style={estilos.textoDispensar}>Dispensar tudo</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* FILTROS DE PERÍODO (cápsulas) + EXPORTAR */}
        <View style={estilos.linhaFiltros}>
          <View style={estilos.contentorCapsulasFiltro}>
            {(['TODOS', 'HOJE', 'SEMANA', 'MES'] as const).map((periodo) => {
              const ativo = filtroPeriodo === periodo;
              const rotulo =
                periodo === 'TODOS'
                  ? 'Todos'
                  : periodo === 'HOJE'
                  ? 'Hoje'
                  : periodo === 'SEMANA'
                  ? 'Semana'
                  : 'Mês';

              return (
                <TouchableOpacity
                  key={periodo}
                  style={[estilos.capsulaFiltro, ativo && estilos.capsulaAtiva]}
                  onPress={() => setFiltroPeriodo(periodo)}
                  activeOpacity={0.75}>
                  <Text style={[estilos.textoFiltro, ativo && estilos.textoFiltroAtivo]}>
                    {rotulo}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Exportar: só ícone, para não roubar espaço aos filtros */}
          <TouchableOpacity
            style={estilos.botaoExportar}
            onPress={() => setModalExportarVisivel(true)}
            activeOpacity={0.75}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <IconeApp nome="partilhar" tamanho={16} cor={Cores.primaria} />
          </TouchableOpacity>
        </View>

        {/* RESUMO FINANCEIRO — grade 2x2 (Receita | Lucro | Dinheiro | Fiado). */}
        <View style={estilos.gradeMetricas}>
          <View style={estilos.linhaGradeMetricas}>
            <CartaoMetrica
              legenda="Receita"
              valorFormatado={formatarCompactoKwanza(totalReceita)}
              icone="grafico"
              corIcone="#006C49"
              style={estilos.cartaoMetrica}
            />

            <CartaoMetrica
              legenda="Lucro"
              valorFormatado={formatarCompactoKwanza(totalLucro)}
              icone="moeda"
              corIcone="#BF5AF2"
              style={estilos.cartaoMetrica}
            />
          </View>

          <View style={estilos.linhaGradeMetricas}>
            <CartaoMetrica
              legenda="Dinheiro"
              valorFormatado={formatarCompactoKwanza(totalDinheiro)}
              icone="carteira"
              corIcone="#FF9F0A"
              style={estilos.cartaoMetrica}
            />

            <CartaoMetrica
              legenda="Fiado"
              valorFormatado={formatarCompactoKwanza(totalFiado)}
              icone="documento"
              corIcone="#FF453A"
              style={estilos.cartaoMetrica}
            />
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={estilos.contentor}>
      {/* LISTA DE VENDAS — com CabecalhoGlobal dentro do scroll */}
      <FlatList
        data={vendasFiltradas}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={cabecalhoListaVendas}
        renderItem={({ item: venda }) => (
          <View style={estilos.itemVendaWrapper}>
            <CartaoVenda venda={venda} aoClicar={() => abrirDetalhesVenda(venda)} />
          </View>
        )}
        ListEmptyComponent={
          <View style={estilos.itemVendaWrapper}>
            <View style={estilos.cardVazio}>
              <View style={estilos.contentorIconeVazio}>
                <IconeApp nome="sacola" tamanho={46} cor="#94A3B8" />
              </View>
              <Text style={estilos.tituloVazio}>Sem vendas neste período</Text>
              <TouchableOpacity
                style={estilos.botaoRegistarVendaVazio}
                onPress={abrirModalNovaVenda}
                activeOpacity={0.8}
              >
                <Text style={estilos.textoRegistarVendaVazio}>Registar venda</Text>
                <IconeApp nome="seta-longa-direita" tamanho={18} cor="#006C49" />
              </TouchableOpacity>
            </View>
          </View>
        }
        contentContainerStyle={estilos.scrollConteudo}
        ItemSeparatorComponent={() => <View style={{ height: 6 }} />}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={11}
        removeClippedSubviews={false}
      />

      {/* Modal de Exportação */}
      <ModalExportarVendas
        visivel={modalExportarVisivel}
        aoFechar={() => setModalExportarVisivel(false)}
        quantidadeVendas={vendasFiltradas.length}
        vendasEspecificas={vendasFiltradas}
        filtro={filtroPeriodo}
      />
    </View>
  );
};

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  cabecalhoVendasConteudo: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    gap: 16,
  },
  itemVendaWrapper: {
    paddingHorizontal: 16,
  },
  scrollConteudo: {
    paddingBottom: 150,
  },

  // Cabeçalho da Tela
  linhaCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  blocoTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tituloVendas: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1E293B',
    letterSpacing: -0.5,
  },
  badgeContagem: {
    backgroundColor: '#EEF2F6',
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoContagem: {
    fontSize: 14,
    fontWeight: '700',
    color: '#515F74',
  },
  botaoAdicionarVenda: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006C49',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  // Painel de Notificações Inteligentes
  cardNotificacoes: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  linhaTopoNotificacoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  blocoEsquerdaNotificacoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circuloIconeSino: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E6F4EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tituloNotificacoes: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  badgeNumeroAvisos: {
    backgroundColor: '#FF453A',
    borderRadius: 100,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  textoBadgeNumero: {
    fontSize: 10,
    fontWeight: '700',
    color: Cores.branco,
  },
  botaoExpandir: {
    padding: 4,
  },
  textoBotaoExpandir: {
    fontSize: 13,
    fontWeight: '700',
    color: '#006C49',
  },
  corpoNotificacoesExpandido: {
    gap: 10,
    paddingTop: 4,
  },
  itemAviso: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: 14,
    padding: 12,
    gap: 12,
  },
  indicadorNeon: {
    width: 4,
    height: 36,
    borderRadius: 100,
  },
  blocoTextosAviso: {
    flex: 1,
  },
  tituloAviso: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  descricaoAviso: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  botaoDispensar: {
    alignSelf: 'flex-end',
    padding: 8,
  },
  textoDispensar: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(0, 200, 150, 0.85)',
  },

  // Linha de Filtros & Ações
  linhaFiltros: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contentorCapsulasFiltro: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    padding: 3,
    gap: 2,
    alignItems: 'center',
  },
  capsulaFiltro: {
    // Divide o espaço igualmente: os 4 filtros cabem sempre em qualquer ecrã
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 100,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  capsulaAtiva: {
    backgroundColor: Cores.primaria,
  },
  textoFiltro: {
    fontSize: 12,
    fontWeight: '700',
    color: Cores.textoSecundario,
  },
  textoFiltroAtivo: {
    color: Cores.branco,
    fontWeight: '800',
  },
  // Só ícone — antes tinha o texto "Exportar" e cortava os filtros no ecrã
  botaoExportar: {
    width: 40,
    height: 40,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Cores.primariaClara,
    borderWidth: 1,
    borderColor: Cores.primariaClara,
  },

  // Grade 2x2 de métricas financeiras (Receita, Lucro, Dinheiro, Fiado)
  gradeMetricas: {
    gap: 10,
  },
  linhaGradeMetricas: {
    flexDirection: 'row',
    gap: 10,
  },
  cartaoMetrica: {
    flex: 1,
  },

  // Secção Lista / Estado Vazio
  seccaoLista: {
    gap: 12,
  },
  cardVazio: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentorIconeVazio: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  tituloVazio: {
    fontSize: 20,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
  },
  botaoRegistarVendaVazio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: '#E6F4EA',
  },
  textoRegistarVendaVazio: {
    fontSize: 15,
    fontWeight: '700',
    color: '#006C49',
  },
});
