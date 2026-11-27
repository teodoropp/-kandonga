/** @format */

import React, { useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Cores } from "../constantes/Cores";
import { useDados, useUI } from "../contexto/ContextoAplicacao";
import { useIdioma } from "../contexto/ContextoIdioma";
import { CabecalhoGlobal } from "../componentes/CabecalhoGlobal";
import { CarrosselBanners } from "../componentes/CarrosselBanners";
import { CabecalhoSeccao } from "../componentes/CabecalhoSeccao";
import { AcoesRapidas, AccaoRapidaDef } from "../componentes/AcoesRapidas";
import { formatarKwanza, formatarData } from "../utilitarios/Formatadores";
import { IconeApp } from "../componentes/IconeApp";
/** Acções rápidas do ecrã inicial. */
const ACOES_RAPIDAS: AccaoRapidaDef[] = [
  {
    id: 'venda',
    rotulo: 'Adicionar\nVenda',
    icone: 'carrinho',
    cor: '#094936',
  },
  {
    id: 'produto',
    rotulo: 'Adicionar\nProduto',
    icone: 'adicionar-produto',
    cor: '#00875A',
  },
  {
    id: 'fiado',
    rotulo: 'Adicionar\nFiado',
    icone: 'adicionar-fiado',
    cor: '#334155',
  },
];

export const EcraInicio: React.FC = () => {
  const { listaProdutos, listaVendas, listaFiados, listaFornecedores, metaDiaria } = useDados();
  const { t } = useIdioma();
  const {
    mudarAba,
    abrirModalNovaVenda,
    abrirModalNovoProduto,
    abrirModalNovoFiado,
    abrirDetalhesVenda,
    abrirModalDefinirMeta,
  } = useUI();

  const hoje = new Date();
  const hojeStr = hoje.toISOString().split("T")[0];

  // Alertas Globais transmitidos pelo Administrador
  const [alertasAdmin, setAlertasAdmin] = React.useState<any[]>([]);
  const { modoOnline } = useDados();

  React.useEffect(() => {
    let ativo = true;
    import("../services/api.client").then(({ ApiClient }) => {
      ApiClient.get<any[]>("/alertas")
        .then((lista) => {
          if (ativo && Array.isArray(lista)) {
            setAlertasAdmin(lista.filter((a) => a.ativo));
          }
        })
        .catch(() => {});
    });
    return () => {
      ativo = false;
    };
  }, [modoOnline]);

  // 1. Alertas Críticos: Fiados com data de vencimento ultrapassada
  const fiadosVencidos = useMemo(() => {
    return listaFiados.filter(
      (f) => !f.estaLiquidado && f.dataVencimento < hojeStr,
    );
  }, [listaFiados, hojeStr]);

  // 2. Vendas de Hoje
  const vendasHoje = useMemo(() => {
    return listaVendas.filter((v) => {
      const dataVenda = new Date(v.dataHora);
      return (
        dataVenda.getDate() === hoje.getDate() &&
        dataVenda.getMonth() === hoje.getMonth() &&
        dataVenda.getFullYear() === hoje.getFullYear()
      );
    });
  }, [listaVendas, hoje]);

  const receitaHoje = useMemo(() => {
    return vendasHoje.reduce((acc, v) => acc + v.valorTotal, 0);
  }, [vendasHoje]);

  const lucroHoje = useMemo(() => {
    return vendasHoje.reduce((acc, v) => acc + v.lucroTotal, 0);
  }, [vendasHoje]);

  const temMetaDefinida = metaDiaria > 0;
  const percentagemMeta = temMetaDefinida
    ? Math.min(100, Math.round((receitaHoje / metaDiaria) * 100))
    : 0;

  // Nível de desempenho do card Resultados de Hoje:
  // - Sem meta definida (meta === 0): Neutro com link "Definir meta"
  // - Verde (>= 70%): Positivo / Meta Atingida
  // - Amarelo (30% - 69%): Médio
  // - Vermelho (< 30%): Baixo
  const temaResultados = useMemo(() => {
    if (!temMetaDefinida) {
      return {
        rotuloBadge: t("inicio.semMeta"),
        fundo: "#F8FAFC",
        borda: "#E2E8F0",
        destaque: "#475569",
        badgeFundo: "#64748B",
        trilho: "#E2E8F0",
        divisor: "rgba(100, 116, 139, 0.14)",
      };
    }
    if (percentagemMeta >= 70) {
      return {
        rotuloBadge:
          percentagemMeta >= 100
            ? t("inicio.nivelMetaAtingida")
            : t("inicio.nivelPositivo"),
        fundo: "#E6F4EA",
        borda: "#C3EAD0",
        destaque: "#006C49",
        badgeFundo: "#006C49",
        trilho: "#D1E7D8",
        divisor: "rgba(0, 108, 73, 0.12)",
      };
    }
    if (percentagemMeta >= 30) {
      return {
        rotuloBadge: t("inicio.nivelMedio"),
        fundo: "#FEF9C3",
        borda: "#FDE047",
        destaque: "#B45309",
        badgeFundo: "#D97706",
        trilho: "#FEF08A",
        divisor: "rgba(217, 119, 6, 0.16)",
      };
    }
    return {
      rotuloBadge: t("inicio.nivelBaixo"),
      fundo: "#FEF2F2",
      borda: "#FECACA",
      destaque: "#DC2626",
      badgeFundo: "#DC2626",
      trilho: "#FEE2E2",
      divisor: "rgba(220, 38, 38, 0.12)",
    };
  }, [temMetaDefinida, percentagemMeta, t]);

  // 3. Inventário
  const totalProdutos = listaProdutos.length;
  const totalUnidades = useMemo(
    () => listaProdutos.reduce((acc, p) => acc + (p.quantidadeStock || 0), 0),
    [listaProdutos]
  );
  const produtosStockBaixo = useMemo(() => {
    return listaProdutos.filter(
      (p) => p.quantidadeStock <= p.limiteMinimoStock && p.quantidadeStock > 0,
    );
  }, [listaProdutos]);

  const produtosSemStock = useMemo(() => {
    return listaProdutos.filter((p) => p.quantidadeStock === 0);
  }, [listaProdutos]);

  // 4. Fiados Pendentes
  const fiadosPendentes = useMemo(() => {
    return listaFiados.filter((f) => !f.estaLiquidado);
  }, [listaFiados]);

  const totalFiadosValor = useMemo(() => {
    return fiadosPendentes.reduce((acc, f) => acc + f.valorPendente, 0);
  }, [fiadosPendentes]);

  const totalClientesDevedores = useMemo(() => {
    return new Set(fiadosPendentes.map((f) => f.nomeCliente)).size;
  }, [fiadosPendentes]);

  // 5. Duas últimas vendas para a lista recente
  const duasUltimasVendas = useMemo(() => {
    return [...listaVendas].sort((a, b) => b.dataHora - a.dataHora).slice(0, 2);
  }, [listaVendas]);

  return (
    <View style={estilos.contentor}>
      <ScrollView
        style={estilos.scrollArea}
        contentContainerStyle={estilos.scrollConteudo}
        showsVerticalScrollIndicator={false}>
        {/* Cabeçalho acompanha o scroll da página */}
        <CabecalhoGlobal />

        {/* 1. CARROSSEL DE BANNERS PROMOCIONAIS */}
        <CarrosselBanners />

        {/* 2. RECEITA DE HOJE & RESULTADOS (Daily KPIs Card — Verde / Amarelo / Vermelho) */}
        <View style={estilos.seccao}>
          <View
            style={[
              estilos.cardResultadosHoje,
              {
                backgroundColor: temaResultados.fundo,
                borderColor: temaResultados.borda,
              },
            ]}>
            <View style={estilos.topoResultadosHoje}>
              <Text
                style={[
                  estilos.tituloResultadosHoje,
                  { color: temaResultados.destaque },
                ]}>
                {t("inicio.resultadosHoje")}
              </Text>

              <View
                style={[
                  estilos.badgeStatusHoje,
                  { backgroundColor: temaResultados.badgeFundo },
                ]}>
                <Text style={estilos.textoBadgeStatusHoje}>
                  {temaResultados.rotuloBadge}
                </Text>
              </View>
            </View>

            {/* Grade com 3 Colunas de KPIs */}
            <View style={estilos.gradeKpisHoje}>
              {/* Coluna 1: Receita */}
              <View style={{ flex: 1 }}>
                <Text style={estilos.rotuloKpi}>{t("inicio.receita")}</Text>
                <Text
                  style={[
                    estilos.valorKpiReceita,
                    { color: temaResultados.destaque },
                  ]}>
                  {formatarKwanza(receitaHoje)}
                </Text>
              </View>

              {/* Coluna 2: Lucro Est. */}
              <View style={{ flex: 1.2, alignItems: "center" }}>
                <Text style={estilos.rotuloKpi}>{t("inicio.lucroEst")}</Text>
                <Text style={estilos.valorKpiPreto}>
                  {formatarKwanza(lucroHoje)}
                </Text>
              </View>

              {/* Coluna 3: Vendas */}
              <View style={{ flex: 0.8, alignItems: "flex-end" }}>
                <Text style={estilos.rotuloKpi}>{t("inicio.vendas")}</Text>
                <Text style={estilos.valorKpiPreto}>{vendasHoje.length}</Text>
              </View>
            </View>

            <View
              style={[
                estilos.linhaDivisoriaResultados,
                { backgroundColor: temaResultados.divisor },
              ]}
            />

            {/* Progresso da Meta Diária */}
            <View style={estilos.linhaMetaDiaria}>
              <View>
                <Text style={estilos.rotuloMetaDiaria}>{t("inicio.metaDiaria")}</Text>
                {temMetaDefinida ? (
                  <TouchableOpacity
                    onPress={abrirModalDefinirMeta}
                    activeOpacity={0.7}>
                    <Text style={estilos.valorMetaDiaria}>
                      {formatarKwanza(metaDiaria)}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={estilos.linhaMetaNaoDefinida}>
                    <Text style={estilos.valorMetaDiaria}>00</Text>
                    <TouchableOpacity
                      onPress={abrirModalDefinirMeta}
                      activeOpacity={0.7}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                      <Text style={estilos.linkDefinirMeta}>
                        {t("inicio.definirMeta")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <Text
                style={[
                  estilos.textoPercentagemMeta,
                  { color: temaResultados.destaque },
                ]}>
                {percentagemMeta}%
              </Text>
            </View>

            {/* Barra de Progresso da Meta */}
            <View
              style={[
                estilos.trilhoProgressoMeta,
                { backgroundColor: temaResultados.trilho },
              ]}>
              <View
                style={[
                  estilos.preenchimentoProgressoMeta,
                  {
                    width: `${percentagemMeta}%`,
                    backgroundColor: temaResultados.badgeFundo,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* 3. ACÇÕES RÁPIDAS */}
        <View style={estilos.seccao}>
          <CabecalhoSeccao titulo={t("inicio.acoesRapidas")} />

          <AcoesRapidas
            accoes={[
              {
                id: 'venda',
                rotulo: t('inicio.addVenda'),
                icone: 'carrinho',
                cor: '#094936',
              },
              {
                id: 'produto',
                rotulo: t('inicio.addProduto'),
                icone: 'adicionar-produto',
                cor: '#00875A',
              },
              {
                id: 'fiado',
                rotulo: t('inicio.addFiado'),
                icone: 'adicionar-fiado',
                cor: '#334155',
              },
            ]}
            aoTocar={(id) => {
              if (id === 'venda') abrirModalNovaVenda();
              if (id === 'produto') abrirModalNovoProduto();
              if (id === 'fiado') abrirModalNovoFiado();
            }}
          />
        </View>

        {/* 0. ALERTAS TRANSMITIDOS PELO ADMINISTRADOR (+KANDONGA ADMIN) */}
        {alertasAdmin.length > 0 && (
          <View style={estilos.seccao}>
            {alertasAdmin.slice(0, 1).map((alerta) => (
              <View
                key={alerta.id}
                style={[
                  estilos.cardAlertaCritico,
                  {
                    borderColor:
                      alerta.tipo === "URGENTE"
                        ? "#EF4444"
                        : alerta.tipo === "MANUTENCAO"
                          ? "#F59E0B"
                          : "#3B82F6",
                    backgroundColor:
                      alerta.tipo === "URGENTE"
                        ? "#FEF2F2"
                        : alerta.tipo === "MANUTENCAO"
                          ? "#FFFBEB"
                          : "#EFF6FF",
                  },
                ]}>
                <View
                  style={[
                    estilos.circuloIconeAlerta,
                    {
                      backgroundColor:
                        alerta.tipo === "URGENTE"
                          ? "#FEE2E2"
                          : alerta.tipo === "MANUTENCAO"
                            ? "#FEF3C7"
                            : "#DBEAFE",
                    },
                  ]}>
                  <IconeApp
                    nome="alerta"
                    tamanho={18}
                    cor={
                      alerta.tipo === "URGENTE"
                        ? "#DC2626"
                        : alerta.tipo === "MANUTENCAO"
                          ? "#D97706"
                          : "#2563EB"
                    }
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}>
                    <Text
                      style={[
                        estilos.tituloAlertaCritico,
                        {
                          color:
                            alerta.tipo === "URGENTE"
                              ? "#B91C1C"
                              : alerta.tipo === "MANUTENCAO"
                                ? "#B45309"
                                : "#1D4ED8",
                        },
                      ]}>
                      {alerta.titulo}
                    </Text>
                  </View>
                  <Text style={estilos.subtituloAlertaCritico}>
                    {alerta.mensagem}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ALERTA: Fiados Vencidos */}
        {fiadosVencidos.length > 0 && (
          <View style={estilos.seccao}>
            <TouchableOpacity
              style={estilos.cardAlertaCritico}
              onPress={() => mudarAba("RELATORIOS")}
              activeOpacity={0.8}>
              <View style={estilos.circuloIconeAlerta}>
                <IconeApp nome="alerta" tamanho={18} cor="#DC2626" />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloAlertaCritico}>
                  Créditos/Fiados Vencidos
                </Text>
                <Text style={estilos.subtituloAlertaCritico}>
                  {fiadosVencidos.length} fiado(s) com data de vencimento
                  ultrapassada.
                </Text>
              </View>

              <Text style={estilos.setaChevronAlerta}>›</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 4. INVENTÁRIO */}
        <View style={estilos.seccao}>
          <CabecalhoSeccao
            titulo="Inventário"
            legenda={`${totalProdutos} produto(s) · ${totalUnidades} unidades`}
            aoVerTudo={() => mudarAba('PRODUTOS')}
          />

          <View style={estilos.cardInventario}>
            <View style={estilos.linhaCaixasInventario}>
              {/* Caixa 1: Total Produtos */}
              <TouchableOpacity
                style={[
                  estilos.caixaInventarioItem,
                  { backgroundColor: "#F0F4FF" },
                ]}
                onPress={() => mudarAba("PRODUTOS")}
                activeOpacity={0.8}>
                <Text style={[estilos.numeroInventario, { color: "#1E293B" }]}>
                  {totalProdutos}
                </Text>
                <Text style={[estilos.legendaInventario, { color: "#64748B" }]}>
                  Produtos
                </Text>
              </TouchableOpacity>

              {/* Caixa 2: Stock Baixo */}
              <TouchableOpacity
                style={[
                  estilos.caixaInventarioItem,
                  { backgroundColor: "#FFF1F2" },
                ]}
                onPress={() => mudarAba("PRODUTOS")}
                activeOpacity={0.8}>
                <Text style={[estilos.numeroInventario, { color: "#DC2626" }]}>
                  {produtosStockBaixo.length}
                </Text>
                <Text style={[estilos.legendaInventario, { color: "#DC2626" }]}>
                  Stock Baixo
                </Text>
              </TouchableOpacity>

              {/* Caixa 3: Sem Stock */}
              <TouchableOpacity
                style={[
                  estilos.caixaInventarioItem,
                  { backgroundColor: "#FFF1F2" },
                ]}
                onPress={() => mudarAba("PRODUTOS")}
                activeOpacity={0.8}>
                <Text style={[estilos.numeroInventario, { color: "#DC2626" }]}>
                  {produtosSemStock.length}
                </Text>
                <Text style={[estilos.legendaInventario, { color: "#DC2626" }]}>
                  Sem Stock
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* 5. VENDAS RECENTES */}
        <View style={estilos.seccao}>
          <CabecalhoSeccao
            titulo="Vendas Recentes"
            aoVerTudo={() => mudarAba('VENDAS')}
          />

          <View style={estilos.cardUnicoVendasRecentes}>
            {/* Item 1: Venda 1 */}
            {duasUltimasVendas[0] ? (
              <TouchableOpacity
                style={estilos.linhaVendaItem}
                onPress={() => abrirDetalhesVenda(duasUltimasVendas[0])}
                activeOpacity={0.75}>
                <View
                  style={[
                    estilos.circuloIconeVenda,
                    { backgroundColor: "#E6F9F3" },
                  ]}>
                  <IconeApp nome="sacola" tamanho={20} cor="#006C49" />
                </View>

                <View style={estilos.infoCentroVenda}>
                  <Text style={estilos.tituloVenda}>Venda efectuada</Text>
                  <Text style={estilos.subtituloVenda}>
                    Dinheiro · {formatarData(duasUltimasVendas[0].dataHora)}
                  </Text>
                </View>

                <View style={estilos.blocoValoresVenda}>
                  <Text style={estilos.valorPrincipalVenda}>
                    {formatarKwanza(duasUltimasVendas[0].valorTotal)}
                  </Text>
                  <Text style={estilos.lucroVenda}>
                    +{formatarKwanza(duasUltimasVendas[0].lucroTotal)}
                  </Text>
                </View>
              </TouchableOpacity>
            ) : (
              <View style={{ padding: 16, alignItems: "center" }}>
                <Text style={{ fontSize: 13, color: "#64748B" }}>
                  Nenhuma venda recente registada.
                </Text>
              </View>
            )}

            {duasUltimasVendas[1] && (
              <>
                <View style={estilos.linhaDivisoria} />

                {/* Item 2: Venda 2 */}
                <TouchableOpacity
                  style={estilos.linhaVendaItem}
                  onPress={() => abrirDetalhesVenda(duasUltimasVendas[1])}
                  activeOpacity={0.75}>
                  <View
                    style={[
                      estilos.circuloIconeVenda,
                      { backgroundColor: "#F3E8FF" },
                    ]}>
                    <IconeApp nome="contactless" tamanho={22} cor="#7C3AED" />
                  </View>

                  <View style={estilos.infoCentroVenda}>
                    <Text style={estilos.tituloVenda}>Venda efectuada</Text>
                    <Text style={estilos.subtituloVenda}>
                      Multicaixa · {formatarData(duasUltimasVendas[1].dataHora)}
                    </Text>
                  </View>

                  <View style={estilos.blocoValoresVenda}>
                    <Text style={estilos.valorPrincipalVenda}>
                      {formatarKwanza(duasUltimasVendas[1].valorTotal)}
                    </Text>
                    <Text style={estilos.lucroVenda}>
                      +{formatarKwanza(duasUltimasVendas[1].lucroTotal)}
                    </Text>
                  </View>
                </TouchableOpacity>
              </>
            )}

            <View style={estilos.linhaDivisoria} />

            {/* Item 3: Fiados Pendentes */}
            <TouchableOpacity
              style={estilos.linhaVendaItem}
              onPress={() => mudarAba("RELATORIOS")}
              activeOpacity={0.75}>
              <View
                style={[
                  estilos.circuloIconeVenda,
                  { backgroundColor: "#FFE4E6" },
                ]}>
                <IconeApp nome="pessoas" tamanho={20} cor="#E11D48" />
              </View>

              <View style={estilos.infoCentroVenda}>
                <Text style={estilos.tituloVenda}>Fiados Pendentes</Text>
                <Text style={estilos.subtituloVenda}>
                  {totalClientesDevedores} clientes ·{" "}
                  {formatarKwanza(totalFiadosValor)} a receber
                </Text>
              </View>

              <Text style={estilos.setaChevron}>›</Text>
            </TouchableOpacity>

            <View style={estilos.linhaDivisoria} />

            {/* Item 4: Fornecedores Cadastrados */}
            <TouchableOpacity
              style={estilos.linhaVendaItem}
              onPress={() => mudarAba("FORNECEDORES")}
              activeOpacity={0.75}>
              <View
                style={[
                  estilos.circuloIconeVenda,
                  { backgroundColor: "#EDE7F6" },
                ]}>
                <IconeApp nome="camiao" tamanho={20} cor="#5E35B1" />
              </View>

              <View style={estilos.infoCentroVenda}>
                <Text style={estilos.tituloVenda}>
                  Fornecedores Cadastrados
                </Text>
                <Text style={estilos.subtituloVenda}>
                  {listaFornecedores ? listaFornecedores.length : 0}{" "}
                  fornecedores registados
                </Text>
              </View>

              <Text style={estilos.setaChevron}>›</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const estilos = StyleSheet.create({
  contentor: {
    flex: 1,
    backgroundColor: Cores.fundoEcra,
  },
  scrollArea: {
    flex: 1,
  },
  scrollConteudo: {
    paddingBottom: 90,
  },
  seccao: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  // NOTA: tituloSeccao, cabecalhoComLink, botaoVerTudo e textoVerTodo foram
  // removidos — os cabeçalhos usam agora o componente <CabecalhoSeccao />.

  // Alerta Crítico de Fiados Vencidos
  cardAlertaCritico: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF1F2",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 12,
    gap: 12,
  },
  circuloIconeAlerta: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(220, 38, 38, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  tituloAlertaCritico: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#1E293B",
  },
  subtituloAlertaCritico: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },
  setaChevronAlerta: {
    fontSize: 20,
    color: "#64748B",
    fontWeight: "bold",
  },

  // Card Resultados de Hoje
  cardResultadosHoje: {
    backgroundColor: "#E6F4EA",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#C3EAD0",
    padding: 18,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  topoResultadosHoje: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tituloResultadosHoje: {
    fontSize: 16,
    fontWeight: "900",
    color: "#006C49",
    letterSpacing: -0.3,
  },
  badgeStatusHoje: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 100,
    backgroundColor: "#006C49",
  },
  textoBadgeStatusHoje: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  gradeKpisHoje: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rotuloKpi: {
    fontSize: 12,
    color: "#515F74",
    fontWeight: "600",
  },
  valorKpiReceita: {
    fontSize: 16,
    fontWeight: "900",
    color: "#006C49",
    marginTop: 2,
  },
  valorKpiPreto: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1E293B",
    marginTop: 2,
  },
  linhaDivisoriaResultados: {
    height: 1,
    backgroundColor: "rgba(0, 108, 73, 0.12)",
  },
  linhaMetaDiaria: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rotuloMetaDiaria: {
    fontSize: 12,
    color: "#515F74",
    fontWeight: "600",
  },
  valorMetaDiaria: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1E293B",
    marginTop: 1,
  },
  linhaMetaNaoDefinida: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 2,
  },
  linkDefinirMeta: {
    fontSize: 13,
    fontWeight: "800",
    color: "#006C49",
    textDecorationLine: "underline",
  },
  textoPercentagemMeta: {
    fontSize: 18,
    fontWeight: "900",
    color: "#006C49",
  },
  trilhoProgressoMeta: {
    height: 8,
    borderRadius: 100,
    backgroundColor: "#D1E7D8",
    overflow: "hidden",
  },
  preenchimentoProgressoMeta: {
    height: "100%",
    borderRadius: 100,
    backgroundColor: "#006C49",
  },

  // Inventário
  cardInventario: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  linhaCaixasInventario: {
    flexDirection: "row",
    gap: 8,
  },
  caixaInventarioItem: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  numeroInventario: {
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 2,
  },
  legendaInventario: {
    fontSize: 11,
    fontWeight: "600",
  },

  // Vendas Recentes (Card Único)
  cardUnicoVendasRecentes: {
    backgroundColor: Cores.branco,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  linhaVendaItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  circuloIconeVenda: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  infoCentroVenda: {
    flex: 1,
  },
  tituloVenda: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1E293B",
  },
  subtituloVenda: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  blocoValoresVenda: {
    alignItems: "flex-end",
  },
  valorPrincipalVenda: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1E293B",
  },
  lucroVenda: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#006C49",
    marginTop: 2,
  },
  linhaDivisoria: {
    height: 0.5,
    backgroundColor: "#F1F5F9",
    marginHorizontal: 16,
  },
  setaChevron: {
    fontSize: 20,
    color: "#94A3B8",
    fontWeight: "bold",
  },
});
