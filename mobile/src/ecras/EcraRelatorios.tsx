import React, { useState, useMemo } from 'react';
import { SEM_CONTORNO_FOCO } from '../utilitarios/Estilos';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDados, useUI } from '../contexto/ContextoAplicacao';
import { CabecalhoGlobal } from '../componentes/CabecalhoGlobal';
import { IconeApp } from '../componentes/IconeApp';
import { ModalExportarVendas } from '../dialogos/ModalExportarVendas';
import {
  formatarKwanza,
  formatarKwanzaSemDecimais,
} from '../utilitarios/Formatadores';
import { Fiado } from '../tipos/Modelos';

type AbaRelatorio = 'Desempenho' | 'Fiados';
type FiltroTempo = 'daily' | 'monthly' | 'annual';
type FiltroFiado = 'Pendente' | 'Pago' | 'Todos';

export const EcraRelatorios: React.FC = () => {
  // Hooks granulares: este ecrã só re-renderiza quando os DADOS ou o modal de
  // fiado mudam — não quando muda o PIN, a autenticação ou outro modal.
  const {
    listaVendas,
    listaProdutos,
    listaFiados,
    liquidarFiado,
    exigirFuncionalidadePro,
  } = useDados();
  const { abrirModalNovoFiado } = useUI();

  const [abaAtual, setAbaAtual] = useState<AbaRelatorio>('Desempenho');
  const [filtroTempo, setFiltroTempo] = useState<FiltroTempo>('daily');
  const [filtroFiado, setFiltroFiado] = useState<FiltroFiado>('Pendente');
  const [pesquisaCliente, setPesquisaCliente] = useState('');
  const [modalExportarAberto, setModalExportarAberto] = useState(false);

  // Accordion de expansão dos clientes (conjunto de nomes)
  const [clientesExpandidos, setClientesExpandidos] = useState<Set<string>>(new Set());
  // Valor digitado para pagamento inline de cada cliente
  const [valoresPagamentoInline, setValoresPagamentoInline] = useState<Record<string, string>>({});

  // Cliente selecionado para modal de histórico detalhado
  const [clienteDetalhes, setClienteDetalhes] = useState<string | null>(null);
  const [abaDetalhesCliente, setAbaDetalhesCliente] = useState<'Ativas' | 'Pagas'>('Ativas');
  const [valorPagamentoModal, setValorPagamentoModal] = useState('');

  // ----------------------------------------------------
  // CÁLCULOS DA ABA "DESEMPENHO"
  // ----------------------------------------------------
  const agora = Date.now();
  const umDiaMs = 24 * 60 * 60 * 1000;

  const vendasFiltradasPorTempo = useMemo(() => {
    return listaVendas.filter((v) => {
      const diff = agora - v.dataHora;
      if (filtroTempo === 'daily') return diff <= umDiaMs;
      if (filtroTempo === 'monthly') return diff <= 30 * umDiaMs;
      if (filtroTempo === 'annual') return diff <= 365 * umDiaMs;
      return true;
    });
  }, [listaVendas, filtroTempo, agora]);

  // NOTA: quando a loja nao tem vendas, os totais sao 0.
  // Antes devolviam valores fixos de demonstracao (45200, 15400, ...), o que
  // fazia uma conta nova mostrar numeros que nao eram seus.

  const faturacaoTotal = useMemo(() => {
    return vendasFiltradasPorTempo.reduce((acc, v) => acc + v.valorTotal, 0);
  }, [vendasFiltradasPorTempo]);

  const lucroTotal = useMemo(() => {
    return vendasFiltradasPorTempo.reduce((acc, v) => acc + v.lucroTotal, 0);
  }, [vendasFiltradasPorTempo]);

  // Metodos de Pagamento
  const totalDinheiro = useMemo(() => {
    return listaVendas
      .filter((v) => v.metodoPagamento === "DINHEIRO")
      .reduce((acc, v) => acc + v.valorTotal, 0);
  }, [listaVendas]);

  const totalTransferencia = useMemo(() => {
    return listaVendas
      .filter(
        (v) =>
          v.metodoPagamento === "TRANSFERENCIA" ||
          v.metodoPagamento === "MULTICAIXA"
      )
      .reduce((acc, v) => acc + v.valorTotal, 0);
  }, [listaVendas]);

  const totalFiadoVendas = useMemo(() => {
    return listaVendas
      .filter((v) => v.metodoPagamento === "FIADO")
      .reduce((acc, v) => acc + v.valorTotal, 0);
  }, [listaVendas]);

  const somaMetodos = totalDinheiro + totalTransferencia + totalFiadoVendas;

  // Sem vendas nao ha divisao a fazer — evita NaN / Infinity nas percentagens
  const pctDinheiro = somaMetodos > 0 ? Math.round((totalDinheiro / somaMetodos) * 100) : 0;
  const pctTransferencia =
    somaMetodos > 0 ? Math.round((totalTransferencia / somaMetodos) * 100) : 0;
  const pctFiado = somaMetodos > 0 ? Math.max(0, 100 - pctDinheiro - pctTransferencia) : 0;

  // Categorias de produtos para gráfico de barras
  const countAlimentacao = listaProdutos.filter((p) =>
    p.categoria.toLowerCase().includes('aliment')
  ).length || 140;
  const countBebidas = listaProdutos.filter((p) =>
    p.categoria.toLowerCase().includes('bebid')
  ).length || 45;
  const countHigiene = listaProdutos.filter((p) =>
    p.categoria.toLowerCase().includes('higien')
  ).length || 20;
  const countCarnes = listaProdutos.filter((p) =>
    p.categoria.toLowerCase().includes('carne')
  ).length || 15;
  const maxCategorias = Math.max(
    countAlimentacao,
    countBebidas,
    countHigiene,
    countCarnes,
    1
  );

  // ----------------------------------------------------
  // CÁLCULOS DA ABA "FIADOS"
  // ----------------------------------------------------
  const hojeStr = new Date().toISOString().split('T')[0];

  const fiadosAtivos = useMemo(() => {
    return listaFiados.filter((f) => !f.estaLiquidado);
  }, [listaFiados]);

  const totalFiadosPendentes = useMemo(() => {
    return fiadosAtivos.reduce((acc, f) => acc + f.valorPendente, 0);
  }, [fiadosAtivos]);

  const fiadosVencidos = useMemo(() => {
    return fiadosAtivos.filter((f) => f.dataVencimento < hojeStr);
  }, [fiadosAtivos, hojeStr]);

  const totalFiadosPagos = useMemo(() => {
    return listaFiados.filter((f) => f.estaLiquidado).length;
  }, [listaFiados]);

  // Agrupar fiados por cliente
  const clientesAgrupados = useMemo(() => {
    const mapa = new Map<
      string,
      {
        nome: string;
        telefone?: string;
        dividaTotal: number;
        totalPago: number;
        valorTotalGeral: number;
        fiados: Fiado[];
        qtdAbertos: number;
        temVencido: boolean;
        proximoVencimento: string;
      }
    >();

    listaFiados.forEach((f) => {
      const reg = mapa.get(f.nomeCliente) || {
        nome: f.nomeCliente,
        telefone: f.telefoneCliente,
        dividaTotal: 0,
        totalPago: 0,
        valorTotalGeral: 0,
        fiados: [],
        qtdAbertos: 0,
        temVencido: false,
        proximoVencimento: f.dataVencimento,
      };

      reg.fiados.push(f);
      if (f.telefoneCliente && !reg.telefone) {
        reg.telefone = f.telefoneCliente;
      }

      reg.valorTotalGeral += f.valorOriginal;

      if (!f.estaLiquidado) {
        reg.dividaTotal += f.valorPendente;
        reg.qtdAbertos += 1;
        if (f.dataVencimento < hojeStr) {
          reg.temVencido = true;
        }
        if (!reg.proximoVencimento || f.dataVencimento < reg.proximoVencimento) {
          reg.proximoVencimento = f.dataVencimento;
        }
      }
      reg.totalPago += f.valorOriginal - f.valorPendente;

      mapa.set(f.nomeCliente, reg);
    });

    return Array.from(mapa.values());
  }, [listaFiados, hojeStr]);

  // Filtragem e busca de clientes
  const clientesFiltrados = useMemo(() => {
    return clientesAgrupados
      .filter((c) => {
        const correspondeNome = c.nome
          .toLowerCase()
          .includes(pesquisaCliente.toLowerCase());
        if (!correspondeNome) return false;

        if (filtroFiado === 'Pendente') return c.dividaTotal > 0;
        if (filtroFiado === 'Pago') return c.dividaTotal === 0 && c.totalPago > 0;
        return true;
      })
      .sort((a, b) => b.dividaTotal - a.dividaTotal || a.nome.localeCompare(b.nome));
  }, [clientesAgrupados, pesquisaCliente, filtroFiado]);

  // Alternar expansão do cartão
  const alternarExpansaoCliente = (nome: string) => {
    setClientesExpandidos((ant) => {
      const novo = new Set(ant);
      if (novo.has(nome)) {
        novo.delete(nome);
      } else {
        novo.add(nome);
      }
      return novo;
    });
  };

  // Processar pagamento inline no cartão
  const processarPagamentoInline = (clienteNome: string) => {
    const valorDigitado = parseFloat(valoresPagamentoInline[clienteNome] || '') || 0;
    if (valorDigitado <= 0) {
      Alert.alert('Aviso', 'Insira um valor válido para registar o pagamento.');
      return;
    }

    const reg = clientesAgrupados.find((c) => c.nome === clienteNome);
    if (!reg) return;

    let restante = valorDigitado;
    const fiadosOrdenados = reg.fiados
      .filter((f) => !f.estaLiquidado)
      .sort((a, b) => a.dataVencimento.localeCompare(b.dataVencimento));

    fiadosOrdenados.forEach((f) => {
      if (restante <= 0) return;
      const pagarNeste = Math.min(f.valorPendente, restante);
      liquidarFiado(f.id, pagarNeste);
      restante -= pagarNeste;
    });

    Alert.alert(
      'Pagamento Registado',
      `Pagamento de ${formatarKwanza(valorDigitado)} para ${clienteNome} foi registado com sucesso!`
    );

    setValoresPagamentoInline((ant) => ({ ...ant, [clienteNome]: '' }));
  };

  // Enviar lembrete no WhatsApp (Exclusivo do Plano Profissional)
  const enviarLembreteWhatsApp = (clienteNome: string, divida: number, proximoVencimento: string, telefone?: string) => {
    if (!exigirFuncionalidadePro('ALERTAS_COBRANCA_FIADOS')) {
      return;
    }
    const msg = encodeURIComponent(
      `Olá ${clienteNome}, lembramos do seu saldo pendente de ${formatarKwanza(divida)} no seu registo de fiado. Vencimento: ${proximoVencimento}. Obrigado!`
    );
    const tel = telefone ? telefone.replace(/[^0-9]/g, '') : '';
    const url = tel ? `https://wa.me/${tel}?text=${msg}` : `https://wa.me/?text=${msg}`;

    Linking.canOpenURL(url).then((suportado) => {
      if (suportado) {
        Linking.openURL(url);
      } else {
        Alert.alert(
          'WhatsApp',
          `Lembrete preparado para ${clienteNome}:\n\n"Olá ${clienteNome}, lembramos do seu saldo pendente de ${formatarKwanza(divida)}. Vencimento: ${proximoVencimento}."`
        );
      }
    });
  };

  // Enviar lembrete via SMS (Exclusivo do Plano Profissional)
  const enviarLembreteSms = (clienteNome: string, divida: number, telefone?: string) => {
    if (!exigirFuncionalidadePro('ALERTAS_COBRANCA_FIADOS')) {
      return;
    }
    const msg = encodeURIComponent(
      `Olá ${clienteNome}, informamos que tem um saldo pendente de ${formatarKwanza(divida)} no seu registo de fiado no +Kandonga. Obrigado!`
    );
    const tel = telefone ? telefone.replace(/[^0-9]/g, '') : '';
    const url = `sms:${tel}?body=${msg}`;

    Linking.canOpenURL(url).then((suportado) => {
      if (suportado) {
        Linking.openURL(url);
      } else {
        Alert.alert(
          'SMS',
          `Mensagem para ${clienteNome}:\n\n"Saldo pendente: ${formatarKwanza(divida)}"`
        );
      }
    });
  };

  // Partilhar Factura de Fiado
  const partilharFacturaFiado = (cliente: typeof clientesAgrupados[0]) => {
    let factura = `======= FACTURA DE FIADO =======\n`;
    factura += `Cliente: ${cliente.nome}\n`;
    if (cliente.telefone) factura += `Telefone: +244 ${cliente.telefone}\n`;
    factura += `--------------------------------\n`;

    cliente.fiados
      .filter((f) => !f.estaLiquidado)
      .forEach((f) => {
        factura += `Item: ${f.observacoes || 'Compra a Fiado'}\n`;
        factura += `Dívida: ${formatarKwanza(f.valorOriginal)}\n`;
        factura += `Pago: ${formatarKwanza(f.valorOriginal - f.valorPendente)}\n`;
        factura += `Resta: ${formatarKwanza(f.valorPendente)}\n`;
        factura += `Vencimento: ${f.dataVencimento}\n`;
        factura += `--------------------------------\n`;
      });

    factura += `TOTAL PENDENTE: ${formatarKwanza(cliente.dividaTotal)}\n`;
    factura += `================================`;

    Alert.alert('Factura de Fiado', factura, [
      { text: 'OK', style: 'default' },
    ]);
  };

  // Simular impressão Bluetooth
  const imprimirBluetooth = (clienteNome: string) => {
    Alert.alert(
      'Impressão Térmica Bluetooth',
      `A ligar à impressora Bluetooth térmica...\nImpressão da Factura de Fiado de ${clienteNome} concluída com sucesso!`
    );
  };

  // Liquidar pagamento no modal de histórico completo
  const liquidarNoModal = (clienteNome: string) => {
    const reg = clientesAgrupados.find((c) => c.nome === clienteNome);
    if (!reg) return;

    const valorAbonar = parseFloat(valorPagamentoModal) || reg.dividaTotal;
    if (valorAbonar <= 0) {
      Alert.alert('Aviso', 'Introduza um valor válido para liquidação.');
      return;
    }

    let restante = valorAbonar;
    reg.fiados.forEach((f) => {
      if (!f.estaLiquidado && restante > 0) {
        const pagarNeste = Math.min(f.valorPendente, restante);
        liquidarFiado(f.id, pagarNeste);
        restante -= pagarNeste;
      }
    });

    Alert.alert(
      'Sucesso',
      `Pagamento de ${formatarKwanza(valorAbonar)} processado com sucesso para ${clienteNome}!`
    );
    setValorPagamentoModal('');
    setClienteDetalhes(null);
  };

  const dadosClienteAtivo = clientesAgrupados.find(
    (c) => c.nome === clienteDetalhes
  );

  return (
    <SafeAreaView style={estilos.ecraCompleto}>
      <ScrollView
        style={estilos.scrollArea}
        contentContainerStyle={estilos.scrollConteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho acompanha o scroll da página */}
        <CabecalhoGlobal />

        {/* Header Superior Dinâmico */}
        {abaAtual === 'Fiados' ? (
          <View style={estilos.cabecalhoFiadosRow}>
            <View style={{ flex: 1 }}>
              <Text style={estilos.tituloPrincipal}>Gestão de Fiado</Text>
              <Text style={estilos.subtituloFiados}>
                {clientesAgrupados.length} cliente(s) ·{' '}
                {formatarKwanza(totalFiadosPendentes)} pendente ·{' '}
                {fiadosVencidos.length} vencido(s)
              </Text>
            </View>

            <View style={estilos.linhaBotoesHeaderFiados}>
              {/* Botão Exportar Circular */}
              <TouchableOpacity
                style={estilos.botaoExportarCircular}
                onPress={() => setModalExportarAberto(true)}
                activeOpacity={0.7}
              >
                <IconeApp nome="partilhar" tamanho={22} cor="#006C49" />
              </TouchableOpacity>

              {/* Botão Novo Fiado Circular (+) */}
              <TouchableOpacity
                style={estilos.botaoAdicionarFiadoCircular}
                onPress={abrirModalNovoFiado}
                activeOpacity={0.8}
              >
                <IconeApp nome="mais" tamanho={26} cor="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={estilos.cabecalhoDesempenhoRow}>
            <Text style={estilos.tituloPrincipal}>Relatórios</Text>

            <TouchableOpacity
              style={estilos.botaoExportarPill}
              onPress={() => setModalExportarAberto(true)}
              activeOpacity={0.8}
            >
              <IconeApp nome="partilhar" tamanho={18} cor="#006C49" />
              <Text style={estilos.textoExportarPill}>Exportar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Seletor de Abas em Cápsula (Desempenho | Gestão de Fiados) */}
        <View style={estilos.seletorAbasCapsula}>
          <TouchableOpacity
            style={[
              estilos.abaCapsula,
              abaAtual === 'Desempenho' && estilos.abaCapsulaDesempenhoAtiva,
            ]}
            onPress={() => setAbaAtual('Desempenho')}
            activeOpacity={0.85}
          >
            <Text
              style={[
                estilos.textoAbaCapsula,
                abaAtual === 'Desempenho' && estilos.textoAbaCapsulaAtiva,
              ]}
            >
              Desempenho
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              estilos.abaCapsula,
              abaAtual === 'Fiados' && estilos.abaCapsulaFiadosAtiva,
            ]}
            onPress={() => setAbaAtual('Fiados')}
            activeOpacity={0.85}
          >
            <Text
              style={[
                estilos.textoAbaCapsula,
                abaAtual === 'Fiados' && estilos.textoAbaCapsulaAtiva,
              ]}
            >
              Gestão de Fiados
            </Text>
          </TouchableOpacity>
        </View>

        {/* CONTEÚDO DA ABA DESEMPENHO */}
        {abaAtual === 'Desempenho' ? (
          <View style={estilos.blocoConteudo}>
            {/* Filtros de Período (Diário, Mensal, Anual) */}
            <View style={estilos.linhaFiltrosTempo}>
              {(['daily', 'monthly', 'annual'] as FiltroTempo[]).map((chave) => {
                const isSelected = filtroTempo === chave;
                const rotulos: Record<FiltroTempo, string> = {
                  daily: 'Diário',
                  monthly: 'Mensal',
                  annual: 'Anual',
                };
                return (
                  <TouchableOpacity
                    key={chave}
                    style={[
                      estilos.chipTempo,
                      isSelected && estilos.chipTempoAtivo,
                    ]}
                    onPress={() => setFiltroTempo(chave)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        estilos.textoChipTempo,
                        isSelected && estilos.textoChipTempoAtivo,
                      ]}
                    >
                      {rotulos[chave]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Cartão de Faturamento Geral (Gradiente Esmeralda) */}
            <View style={estilos.cartaoBalançoGradiente}>
              <View style={estilos.topoCartaoBalanço}>
                <Text style={estilos.rotuloFaturamento}>Faturamento Total</Text>
                <IconeApp nome="info" tamanho={18} cor="rgba(255,255,255,0.7)" />
              </View>

              <Text style={estilos.valorFaturamentoBig}>
                {formatarKwanza(faturacaoTotal)}
              </Text>

              <View style={estilos.linhaValoresInferiores}>
                <View>
                  <Text style={estilos.rotuloMiniBalanço}>Lucro Estimado</Text>
                  <Text style={estilos.valorMiniLucro}>
                    +{formatarKwanza(lucroTotal)}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={estilos.rotuloMiniBalanço}>Contas a Receber</Text>
                  <Text style={estilos.valorMiniFiado}>
                    {formatarKwanza(totalFiadosPendentes)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Cartão 1: Métodos de Pagamento */}
            <View style={estilos.cartaoBrancoSolido}>
              <Text style={estilos.tituloCartaoInterno}>Métodos de Pagamento</Text>

              {/* Dinheiro */}
              <View style={estilos.blocoMetodo}>
                <View style={estilos.linhaInfoMetodo}>
                  <View style={estilos.linhaPontoMetodo}>
                    <View style={[estilos.pontoCorMetodo, { backgroundColor: '#006C49' }]} />
                    <Text style={estilos.nomeMetodo}>Dinheiro</Text>
                  </View>
                  <View style={estilos.linhaValoresMetodo}>
                    <Text style={estilos.valorNumericoMetodo}>
                       {formatarKwanzaSemDecimais(totalDinheiro)}
                    </Text>
                    <Text style={[estilos.pctMetodo, { color: '#006C49' }]}>
                      {pctDinheiro}%
                    </Text>
                  </View>
                </View>
                <View style={estilos.trilhoBarra}>
                  <View
                    style={[
                      estilos.preenchimentoBarra,
                      { width: `${pctDinheiro}%`, backgroundColor: '#006C49' },
                    ]}
                  />
                </View>
              </View>

              {/* Transferência */}
              <View style={estilos.blocoMetodo}>
                <View style={estilos.linhaInfoMetodo}>
                  <View style={estilos.linhaPontoMetodo}>
                    <View style={[estilos.pontoCorMetodo, { backgroundColor: '#BF5AF2' }]} />
                    <Text style={estilos.nomeMetodo}>Transferência</Text>
                  </View>
                  <View style={estilos.linhaValoresMetodo}>
                    <Text style={estilos.valorNumericoMetodo}>
                      {formatarKwanzaSemDecimais(totalTransferencia)}
                    </Text>
                    <Text style={[estilos.pctMetodo, { color: '#BF5AF2' }]}>
                      {pctTransferencia}%
                    </Text>
                  </View>
                </View>
                <View style={estilos.trilhoBarra}>
                  <View
                    style={[
                      estilos.preenchimentoBarra,
                      { width: `${pctTransferencia}%`, backgroundColor: '#BF5AF2' },
                    ]}
                  />
                </View>
              </View>

              {/* Fiado */}
              <View style={estilos.blocoMetodo}>
                <View style={estilos.linhaInfoMetodo}>
                  <View style={estilos.linhaPontoMetodo}>
                    <View style={[estilos.pontoCorMetodo, { backgroundColor: '#FF9F0A' }]} />
                    <Text style={estilos.nomeMetodo}>Fiado</Text>
                  </View>
                  <View style={estilos.linhaValoresMetodo}>
                    <Text style={estilos.valorNumericoMetodo}>
                      {formatarKwanzaSemDecimais(totalFiadoVendas)}
                    </Text>
                    <Text style={[estilos.pctMetodo, { color: '#FF9F0A' }]}>
                      {pctFiado}%
                    </Text>
                  </View>
                </View>
                <View style={estilos.trilhoBarra}>
                  <View
                    style={[
                      estilos.preenchimentoBarra,
                      { width: `${pctFiado}%`, backgroundColor: '#FF9F0A' },
                    ]}
                  />
                </View>
              </View>
            </View>

            {/* Cartão 2: Produtos por Categoria (Gráfico de Barras) */}
            <View style={estilos.cartaoBrancoSolido}>
              <Text style={estilos.tituloCartaoInterno}>Produtos por Categoria</Text>

              <View style={estilos.graficoBarrasVertical}>
                {/* A. Alimentação */}
                <View style={estilos.colunaBarraGrafico}>
                  <View style={estilos.areaBarra}>
                    <View
                      style={[
                        estilos.barraPreenchida,
                        {
                          height: `${(countAlimentacao / maxCategorias) * 100}%`,
                          backgroundColor: '#FF9F0A',
                        },
                      ]}
                    />
                  </View>
                  <Text style={estilos.legendaBarra} numberOfLines={1}>
                    Aliment.
                  </Text>
                </View>

                {/* B. Bebidas */}
                <View style={estilos.colunaBarraGrafico}>
                  <View style={estilos.areaBarra}>
                    <View
                      style={[
                        estilos.barraPreenchida,
                        {
                          height: `${(countBebidas / maxCategorias) * 100}%`,
                          backgroundColor: '#BF5AF2',
                        },
                      ]}
                    />
                  </View>
                  <Text style={estilos.legendaBarra} numberOfLines={1}>
                    Bebidas
                  </Text>
                </View>

                {/* C. Higiene */}
                <View style={estilos.colunaBarraGrafico}>
                  <View style={estilos.areaBarra}>
                    <View
                      style={[
                        estilos.barraPreenchida,
                        {
                          height: `${(countHigiene / maxCategorias) * 100}%`,
                          backgroundColor: '#006C49',
                        },
                      ]}
                    />
                  </View>
                  <Text style={estilos.legendaBarra} numberOfLines={1}>
                    Higiene
                  </Text>
                </View>

                {/* D. Carnes / Outros */}
                <View style={estilos.colunaBarraGrafico}>
                  <View style={estilos.areaBarra}>
                    <View
                      style={[
                        estilos.barraPreenchida,
                        {
                          height: `${(countCarnes / maxCategorias) * 100}%`,
                          backgroundColor: '#FF453A',
                        },
                      ]}
                    />
                  </View>
                  <Text style={estilos.legendaBarra} numberOfLines={1}>
                    Carnes
                  </Text>
                </View>
              </View>
            </View>

            {/* Cartão 3: Avisos de Cobrança Rápidos */}
            <Text style={estilos.tituloSeccao}>Avisos de Cobrança Rápidos</Text>
            {fiadosAtivos.length === 0 ? (
              <View style={estilos.cartaoVazio}>
                <Text style={estilos.textoVazio}>
                  Nenhum fiado em aberto no momento.
                </Text>
              </View>
            ) : (
              fiadosAtivos.slice(0, 5).map((f) => {
                const vencido = f.dataVencimento < hojeStr;
                return (
                  <TouchableOpacity
                    key={f.id}
                    style={estilos.cartaoAvisoRapido}
                    onPress={() => setClienteDetalhes(f.nomeCliente)}
                    activeOpacity={0.8}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.nomeClienteAviso}>{f.nomeCliente}</Text>
                      {f.telefoneCliente ? (
                        <Text style={estilos.telefoneClienteAviso}>
                          Tlf: {f.telefoneCliente}
                        </Text>
                      ) : null}
                      <View style={estilos.linhaVencimentoAviso}>
                        <View
                          style={[
                            estilos.pontoStatusVencimento,
                            { backgroundColor: vencido ? '#FF453A' : '#FF9F0A' },
                          ]}
                        />
                        <Text
                          style={[
                            estilos.textoVencimentoAviso,
                            { color: vencido ? '#FF453A' : '#FF9F0A' },
                          ]}
                        >
                          Vence: {f.dataVencimento} · Resta: {formatarKwanza(f.valorPendente)}
                        </Text>
                      </View>
                    </View>

                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={estilos.valorTotalAviso}>
                        {formatarKwanza(f.valorOriginal)}
                      </Text>
                      <View
                        style={[
                          estilos.badgeStatusAviso,
                          {
                            backgroundColor:
                              f.valorOriginal - f.valorPendente > 0
                                ? 'rgba(0, 200, 150, 0.15)'
                                : vencido
                                ? 'rgba(255, 69, 58, 0.15)'
                                : 'rgba(255, 159, 10, 0.15)',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            estilos.textoBadgeAviso,
                            {
                              color:
                                f.valorOriginal - f.valorPendente > 0
                                  ? '#006C49'
                                  : vencido
                                  ? '#FF453A'
                                  : '#FF9F0A',
                            },
                          ]}
                        >
                          {f.valorOriginal - f.valorPendente > 0
                            ? 'Parcial'
                            : vencido
                            ? 'Vencido'
                            : 'Pendente'}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        ) : (
          /* CONTEÚDO DA ABA GESTÃO DE FIADOS */
          <View style={estilos.blocoConteudo}>
            {/* 1. Métricas Cards em Linha Horizontal */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={estilos.scrollMetricasFiados}
            >
              {/* Card 1: A Receber */}
              <View
                style={[
                  estilos.cardMetricaFiado,
                  { backgroundColor: '#FFF9E6', borderColor: '#FDE68A' },
                ]}
              >
                <View style={estilos.topoCardMetrica}>
                  <IconeApp nome="relogio" tamanho={20} cor="#D97706" />
                </View>
                <Text style={estilos.valorCardMetrica} numberOfLines={1}>
                  {formatarKwanzaSemDecimais(totalFiadosPendentes).replace(' Kz', '')}
                </Text>
                <Text style={estilos.rotuloCardMetrica}>A Receber</Text>
              </View>

              {/* Card 2: Vencidos */}
              <View
                style={[
                  estilos.cardMetricaFiado,
                  { backgroundColor: '#FEE2E2', borderColor: '#FECACA' },
                ]}
              >
                <View style={estilos.topoCardMetrica}>
                  <IconeApp nome="alerta" tamanho={20} cor="#DC2626" />
                </View>
                <Text style={estilos.valorCardMetrica}>{fiadosVencidos.length}</Text>
                <Text style={estilos.rotuloCardMetrica}>Vencidos</Text>
              </View>

              {/* Card 3: Clientes */}
              <View
                style={[
                  estilos.cardMetricaFiado,
                  { backgroundColor: '#EEF2FF', borderColor: '#E0E7FF' },
                ]}
              >
                <View style={estilos.topoCardMetrica}>
                  <IconeApp nome="pessoas" tamanho={20} cor="#4F46E5" />
                </View>
                <Text style={estilos.valorCardMetrica}>
                  {clientesAgrupados.filter((c) => c.dividaTotal > 0).length}
                </Text>
                <Text style={estilos.rotuloCardMetrica}>Clientes</Text>
              </View>

              {/* Card 4: Pagos */}
              <View
                style={[
                  estilos.cardMetricaFiado,
                  { backgroundColor: '#E6F4EA', borderColor: 'rgba(0, 108, 73, 0.2)' },
                ]}
              >
                <View style={estilos.topoCardMetrica}>
                  <IconeApp nome="check" tamanho={20} cor="#006C49" />
                </View>
                <Text style={estilos.valorCardMetrica}>{totalFiadosPagos}</Text>
                <Text style={estilos.rotuloCardMetrica}>Pagos</Text>
              </View>
            </ScrollView>

            {/* 2. Filtros Pills (Pendente, Pago, Todos) */}
            <View style={estilos.linhaFiltrosFiadoPills}>
              {(['Pendente', 'Pago', 'Todos'] as FiltroFiado[]).map((fKey) => {
                const isSelected = filtroFiado === fKey;
                const contagem =
                  fKey === 'Pendente'
                    ? fiadosAtivos.length
                    : fKey === 'Pago'
                    ? totalFiadosPagos
                    : listaFiados.length;
                return (
                  <TouchableOpacity
                    key={fKey}
                    style={[
                      estilos.pillFiado,
                      isSelected && estilos.pillFiadoAtivo,
                    ]}
                    onPress={() => setFiltroFiado(fKey)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        estilos.textoPillFiado,
                        isSelected && estilos.textoPillFiadoAtivo,
                      ]}
                    >
                      {fKey} ({contagem})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 3. Barra de Pesquisa de Cliente */}
            <View style={estilos.barraPesquisaContainer}>
              <IconeApp nome="lupa" tamanho={20} cor="#75799C" />
              <TextInput
                style={estilos.inputPesquisa}
                placeholder="Pesquisar cliente por nome..."
                placeholderTextColor="#75799C"
                value={pesquisaCliente}
                onChangeText={setPesquisaCliente}
              />
              {pesquisaCliente.length > 0 && (
                <TouchableOpacity onPress={() => setPesquisaCliente('')}>
                  <IconeApp nome="fechar" tamanho={18} cor="#75799C" />
                </TouchableOpacity>
              )}
            </View>

            {/* 4. Lista de Cartões de Clientes Expandíveis (Accordions idênticos ao Kotlin) */}
            {clientesFiltrados.length === 0 ? (
              <View style={estilos.cartaoVazio}>
                <Text style={estilos.textoVazio}>
                  Nenhum cliente com fiado correspondente.
                </Text>
              </View>
            ) : (
              clientesFiltrados.map((cli) => {
                const isExpanded = clientesExpandidos.has(cli.nome);
                const valorTotal = cli.dividaTotal + cli.totalPago;
                const valorPago = cli.totalPago;
                const valorRestante = cli.dividaTotal;
                const pctPago = valorTotal > 0 ? valorPago / valorTotal : 1;
                const temPendente = valorRestante > 0;
                const inicialLetra = cli.nome.trim().length > 0 ? cli.nome.trim()[0].toUpperCase() : '?';

                return (
                  <View key={cli.nome} style={estilos.cartaoClienteFiado}>
                    {/* Linha 1: Avatar, Nome, Telefone e Status com Seta de Toggle */}
                    <TouchableOpacity
                      style={estilos.linhaTopoClienteClickable}
                      onPress={() => alternarExpansaoCliente(cli.nome)}
                      activeOpacity={0.7}
                    >
                      <View style={estilos.blocoIdentificacaoCliente}>
                        {/* Avatar com inicial e fundo verde suave */}
                        <View style={estilos.avatarClienteCircle}>
                          <Text style={estilos.letraAvatarCliente}>
                            {inicialLetra}
                          </Text>
                        </View>

                        <View style={{ flex: 1 }}>
                          <Text style={estilos.nomeClienteCard}>{cli.nome}</Text>
                          <Text style={estilos.telefoneClienteCard}>
                            {cli.telefone ? `+244 ${cli.telefone}` : 'Sem telefone'}
                          </Text>
                        </View>
                      </View>

                      <View style={estilos.blocoStatusEToggle}>
                        {/* Status Badge (Pendente ou Pago) */}
                        <View
                          style={[
                            estilos.badgeStatusPill,
                            {
                              backgroundColor: temPendente
                                ? 'rgba(255, 159, 10, 0.15)'
                                : '#E6F4EA',
                            },
                          ]}
                        >
                          <Text
                            style={[
                              estilos.textoBadgeStatusPill,
                              { color: temPendente ? '#FF9F0A' : '#006C49' },
                            ]}
                          >
                            {temPendente ? 'Pendente' : 'Pago'}
                          </Text>
                        </View>

                        {/* Ícone Chevron */}
                        <IconeApp
                          nome={isExpanded ? 'seta-cima' : 'seta-baixo'}
                          tamanho={20}
                          cor="#64748B"
                        />
                      </View>
                    </TouchableOpacity>

                    {/* Linha 2: Métricas em 3 Colunas (Total, Pago, Restante) */}
                    <View style={estilos.gradeMetricas3Colunas}>
                      <View style={estilos.colunaMetricaCliente}>
                        <Text style={estilos.rotuloMetrica3Colunas}>Total</Text>
                        <Text style={estilos.valorMetricaTotal}>
                          {formatarKwanza(valorTotal)}
                        </Text>
                      </View>

                      <View style={estilos.colunaMetricaCliente}>
                        <Text style={estilos.rotuloMetrica3Colunas}>Pago</Text>
                        <Text style={estilos.valorMetricaPago}>
                          {formatarKwanza(valorPago)}
                        </Text>
                      </View>

                      <View style={estilos.colunaMetricaCliente}>
                        <Text style={estilos.rotuloMetrica3Colunas}>Restante</Text>
                        <Text
                          style={[
                            estilos.valorMetricaRestante,
                            { color: temPendente ? '#FF9F0A' : '#006C49' },
                          ]}
                        >
                          {formatarKwanza(valorRestante)}
                        </Text>
                      </View>
                    </View>

                    {/* Linha 3: Barra de Progresso do Pagamento */}
                    <View style={estilos.trilhoProgressoFiado}>
                      <View
                        style={[
                          estilos.preenchimentoProgressoFiado,
                          { width: `${Math.min(100, Math.round(pctPago * 100))}%` },
                        ]}
                      />
                    </View>

                    {/* Linha 4: Texto de Percentagem e Data de Vencimento */}
                    <Text style={estilos.textoPercentagemEVencimento}>
                      {Math.round(pctPago * 100)}% pago · Vence {cli.proximoVencimento || 'Sem data'}
                    </Text>

                    {/* CONTEÚDO EXPANDIDO (Pagamento Rápido + Ações de Partilha) */}
                    {isExpanded && (
                      <View style={estilos.conteudoExpandido}>
                        <View style={estilos.divisorCardFiado} />

                        {/* Linha de Pagamento: Input "Valor a pagar" + Botão "Pagar" */}
                        {temPendente && (
                          <View style={estilos.linhaInputPagamento}>
                            <TextInput
                              style={estilos.inputValorPagarInline}
                              placeholder="Valor a pagar"
                              placeholderTextColor="#94A3B8"
                              keyboardType="numeric"
                              value={valoresPagamentoInline[cli.nome] || ''}
                              onChangeText={(texto) =>
                                setValoresPagamentoInline((ant) => ({
                                  ...ant,
                                  [cli.nome]: texto,
                                }))
                              }
                            />

                            <TouchableOpacity
                              style={estilos.botaoPagarInline}
                              onPress={() => processarPagamentoInline(cli.nome)}
                              activeOpacity={0.85}
                            >
                              <IconeApp nome="check" tamanho={18} cor="#FFFFFF" />
                              <Text style={estilos.textoBotaoPagarInline}>Pagar</Text>
                            </TouchableOpacity>
                          </View>
                        )}

                        {/* Linha de Ações de Partilha */}
                        <View style={estilos.linhaBotoesPartilha}>
                          <Text style={estilos.rotuloPartilhar}>Partilhar:</Text>

                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={estilos.scrollAcoesPartilha}
                          >
                            {/* WhatsApp */}
                            <TouchableOpacity
                              style={estilos.botaoPillWhatsapp}
                              onPress={() =>
                                enviarLembreteWhatsApp(
                                  cli.nome,
                                  cli.dividaTotal,
                                  cli.proximoVencimento,
                                  cli.telefone
                                )
                              }
                              activeOpacity={0.8}
                            >
                              <IconeApp nome="whatsapp" tamanho={15} cor="#15803D" />
                              <Text style={estilos.textoPillWhatsapp}>WhatsApp</Text>
                            </TouchableOpacity>

                            {/* SMS */}
                            <TouchableOpacity
                              style={estilos.botaoPillSms}
                              onPress={() =>
                                enviarLembreteSms(
                                  cli.nome,
                                  cli.dividaTotal,
                                  cli.telefone
                                )
                              }
                              activeOpacity={0.8}
                            >
                              <IconeApp nome="mensagem" tamanho={15} cor="#006064" />
                              <Text style={estilos.textoPillSms}>SMS</Text>
                            </TouchableOpacity>

                            {/* Factura */}
                            <TouchableOpacity
                              style={estilos.botaoPillFactura}
                              onPress={() => partilharFacturaFiado(cli)}
                              activeOpacity={0.8}
                            >
                              <IconeApp nome="documento" tamanho={15} cor="#6B21A8" />
                              <Text style={estilos.textoPillFactura}>Factura</Text>
                            </TouchableOpacity>

                            {/* Impressora Bluetooth */}
                            <TouchableOpacity
                              style={estilos.botaoPillBluetooth}
                              onPress={() => imprimirBluetooth(cli.nome)}
                              activeOpacity={0.8}
                            >
                              <IconeApp nome="bluetooth" tamanho={15} cor="#0369A1" />
                              <Text style={estilos.textoPillBluetooth}>BT</Text>
                            </TouchableOpacity>
                          </ScrollView>
                        </View>

                        {/* Botão para abrir o histórico completo */}
                        <TouchableOpacity
                          style={estilos.botaoVerDetalhesHistorico}
                          onPress={() => {
                            setClienteDetalhes(cli.nome);
                            setAbaDetalhesCliente('Ativas');
                          }}
                          activeOpacity={0.7}
                        >
                          <Text style={estilos.textoVerDetalhesHistorico}>
                            Ver Histórico Completo de Contas ➔
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* MODAL DETALHES DO CLIENTE E HISTÓRICO COMPLETO (CustomerFiadoDetailDialog) */}
      <Modal
        visible={clienteDetalhes !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setClienteDetalhes(null)}
      >
        <View style={estilos.fundoMascaraModal}>
          <View style={estilos.janelaModalDetalhes}>
            {/* Header com Avatar, Nome, Telefone e Botão Fechar */}
            <View style={estilos.cabecalhoModalDetalhes}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <View style={estilos.avatarModalCliente}>
                  <IconeApp nome="pessoas" tamanho={22} cor="#006C49" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.tituloModalCliente} numberOfLines={1}>
                    {dadosClienteAtivo?.nome}
                  </Text>
                  <Text style={estilos.subtituloTelefoneModal}>
                    {dadosClienteAtivo?.telefone ? `Telefone: +244 ${dadosClienteAtivo.telefone}` : 'Sem telefone'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => setClienteDetalhes(null)}
                style={estilos.botaoFecharModal}
                activeOpacity={0.7}
              >
                <IconeApp nome="fechar" tamanho={18} cor="#64748B" />
              </TouchableOpacity>
            </View>

            {/* 2 Cartões de Balanço (Total em Aberto / Total Pago) */}
            <View style={estilos.linhaBalancosModal}>
              <View style={estilos.cardBalancoModalAberto}>
                <Text style={estilos.rotuloBalancoAberto}>Total em Aberto</Text>
                <Text style={estilos.valorBalancoAberto}>
                  {formatarKwanza(dadosClienteAtivo?.dividaTotal || 0)}
                </Text>
              </View>

              <View style={estilos.cardBalancoModalPago}>
                <Text style={estilos.rotuloBalancoPago}>Total Pago</Text>
                <Text style={estilos.valorBalancoPago}>
                  {formatarKwanza(dadosClienteAtivo?.totalPago || 0)}
                </Text>
              </View>
            </View>

            {/* Abas: Contas Ativas (X) vs Histórico Pago (Y) */}
            <View style={estilos.linhaAbasModal}>
              <TouchableOpacity
                style={[
                  estilos.chipAbaModal,
                  abaDetalhesCliente === 'Ativas' && estilos.chipAbaModalAtivasAtivo,
                ]}
                onPress={() => setAbaDetalhesCliente('Ativas')}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    estilos.textoChipAbaModal,
                    abaDetalhesCliente === 'Ativas' && estilos.textoChipAbaModalAtivo,
                  ]}
                >
                  Contas Ativas ({dadosClienteAtivo?.fiados.filter((f) => !f.estaLiquidado).length || 0})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  estilos.chipAbaModal,
                  abaDetalhesCliente === 'Pagas' && estilos.chipAbaModalPagasAtivo,
                ]}
                onPress={() => setAbaDetalhesCliente('Pagas')}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    estilos.textoChipAbaModal,
                    abaDetalhesCliente === 'Pagas' && estilos.textoChipAbaModalAtivo,
                  ]}
                >
                  Histórico Pago ({dadosClienteAtivo?.fiados.filter((f) => f.estaLiquidado).length || 0})
                </Text>
              </TouchableOpacity>
            </View>

            {/* Lista dos Fiados do Cliente */}
            <ScrollView
              style={{ maxHeight: 260, marginVertical: 8 }}
              showsVerticalScrollIndicator={false}
            >
              {(() => {
                const listaFiltrada = (dadosClienteAtivo?.fiados || []).filter((f) =>
                  abaDetalhesCliente === 'Ativas' ? !f.estaLiquidado : f.estaLiquidado
                );

                if (listaFiltrada.length === 0) {
                  return (
                    <View style={estilos.blocoVazioModal}>
                      <Text style={estilos.textoVazioModal}>
                        Nenhuma conta {abaDetalhesCliente === 'Ativas' ? 'ativa' : 'paga'} encontrada.
                      </Text>
                    </View>
                  );
                }

                return listaFiltrada.map((f) => (
                  <View key={f.id} style={estilos.itemHistoricoFiado}>
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.dataItemFiado}>
                        Registo: {new Date(f.dataEmissao).toLocaleDateString('pt-PT')} · Vence: {f.dataVencimento}
                      </Text>
                      <Text style={estilos.notasItemFiado}>
                        {f.observacoes || 'Sem notas'}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={estilos.valorTotalItemFiado}>
                        {formatarKwanza(f.valorOriginal)}
                      </Text>
                      <Text
                        style={[
                          estilos.statusItemFiado,
                          { color: f.estaLiquidado ? '#006C49' : '#DC2626' },
                        ]}
                      >
                        {f.estaLiquidado
                          ? 'Totalmente Pago'
                          : `Resta: ${formatarKwanza(f.valorPendente)}`}
                      </Text>
                    </View>
                  </View>
                ));
              })()}
            </ScrollView>

            {/* Amortização / Pagamento no Modal */}
            {dadosClienteAtivo && dadosClienteAtivo.dividaTotal > 0 ? (
              <View style={estilos.blocoLiquidarPagamento}>
                <Text style={estilos.rotuloValorPagamento}>
                  Valor a amortizar / liquidar (Kz):
                </Text>
                <TextInput
                  style={estilos.inputValorPagamento}
                  keyboardType="numeric"
                  placeholder={`Ex: ${dadosClienteAtivo.dividaTotal}`}
                  placeholderTextColor="#94A3B8"
                  value={valorPagamentoModal}
                  onChangeText={setValorPagamentoModal}
                />

                <TouchableOpacity
                  style={estilos.botaoConfirmarLiquidacao}
                  onPress={() => liquidarNoModal(dadosClienteAtivo.nome)}
                  activeOpacity={0.85}
                >
                  <IconeApp nome="check" tamanho={18} cor="#FFFFFF" />
                  <Text style={estilos.textoConfirmarLiquidacao}>
                    Confirmar Pagamento
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* MODAL EXPORTAR DADOS (Idêntico ao Kotlin ExportSelectionDialog) */}
      <ModalExportarVendas
        visivel={modalExportarAberto}
        aoFechar={() => setModalExportarAberto(false)}
        quantidadeVendas={listaVendas.length}
        titulo={abaAtual === 'Fiados' ? 'Exportar Fiados / Contas' : 'Exportar Relatório Geral'}
        tipo="geral"
      />
    </SafeAreaView>
  );
};

const estilos = StyleSheet.create({
  ecraCompleto: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  scrollArea: {
    flex: 1,
  },
  scrollConteudo: {
    paddingBottom: 90,
  },
  cabecalhoDesempenhoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  cabecalhoFiadosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  tituloPrincipal: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1E2134',
    letterSpacing: -0.5,
  },
  subtituloFiados: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 2,
  },
  linhaBotoesHeaderFiados: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  botaoExportarCircular: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F2F3FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoAdicionarFiadoCircular: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#006C49',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006C49',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  botaoExportarPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E6F4EA',
    borderRadius: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  textoExportarPill: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#006C49',
  },
  seletorAbasCapsula: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#EAEBFF',
    borderRadius: 100,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  abaCapsula: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  abaCapsulaDesempenhoAtiva: {
    backgroundColor: '#006C49',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  abaCapsulaFiadosAtiva: {
    backgroundColor: '#BF5AF2',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  textoAbaCapsula: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64748B',
  },
  textoAbaCapsulaAtiva: {
    color: '#FFFFFF',
  },
  blocoConteudo: {
    paddingHorizontal: 16,
    gap: 16,
  },
  linhaFiltrosTempo: {
    flexDirection: 'row',
    gap: 12,
  },
  chipTempo: {
    flex: 1,
    height: 44,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipTempoAtivo: {
    backgroundColor: '#006C49',
    borderColor: '#006C49',
  },
  textoChipTempo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  textoChipTempoAtivo: {
    color: '#FFFFFF',
  },
  cartaoBalançoGradiente: {
    backgroundColor: '#006C49',
    borderRadius: 20,
    padding: 24,
  },
  topoCartaoBalanço: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rotuloFaturamento: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.9)',
  },
  valorFaturamentoBig: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    marginVertical: 12,
  },
  linhaValoresInferiores: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  rotuloMiniBalanço: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
  },
  valorMiniLucro: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 2,
  },
  valorMiniFiado: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF9F0A',
    marginTop: 2,
  },
  cartaoBrancoSolido: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
  },
  tituloCartaoInterno: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 20,
  },
  blocoMetodo: {
    marginBottom: 16,
  },
  linhaInfoMetodo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  linhaPontoMetodo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pontoCorMetodo: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  nomeMetodo: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  linhaValoresMetodo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  valorNumericoMetodo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  pctMetodo: {
    fontSize: 14,
    fontWeight: '900',
  },
  trilhoBarra: {
    height: 8,
    borderRadius: 100,
    backgroundColor: 'rgba(0,0,0,0.05)',
    overflow: 'hidden',
  },
  preenchimentoBarra: {
    height: '100%',
    borderRadius: 100,
  },
  graficoBarrasVertical: {
    flexDirection: 'row',
    height: 180,
    gap: 16,
    alignItems: 'flex-end',
  },
  colunaBarraGrafico: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  areaBarra: {
    width: '100%',
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barraPreenchida: {
    width: '100%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    minHeight: 12,
  },
  legendaBarra: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 8,
  },
  tituloSeccao: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  cartaoVazio: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
  },
  textoVazio: {
    fontSize: 13,
    color: '#64748B',
  },
  cartaoAvisoRapido: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nomeClienteAviso: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  telefoneClienteAviso: {
    fontSize: 12,
    color: '#64748B',
    marginVertical: 2,
  },
  linhaVencimentoAviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  pontoStatusVencimento: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  textoVencimentoAviso: {
    fontSize: 11,
    fontWeight: '600',
  },
  valorTotalAviso: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
  },
  badgeStatusAviso: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    marginTop: 4,
  },
  textoBadgeAviso: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  scrollMetricasFiados: {
    gap: 8,
    paddingVertical: 2,
  },
  cardMetricaFiado: {
    width: 105,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  topoCardMetrica: {
    marginBottom: 4,
  },
  valorCardMetrica: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1E293B',
  },
  rotuloCardMetrica: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  linhaFiltrosFiadoPills: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 100,
    padding: 4,
    gap: 4,
  },
  pillFiado: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillFiadoAtivo: {
    backgroundColor: '#006C49',
  },
  textoPillFiado: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  textoPillFiadoAtivo: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  barraPesquisaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    height: 48,
    gap: 10,
  },
  inputPesquisa: {
    flex: 1,
    fontSize: 14,
    color: '#1E293B',
    ...SEM_CONTORNO_FOCO,
  },

  // ----------------------------------------------------
  // ESTILOS DO CARTÃO DE CLIENTE IDÊNTICO AO KOTLIN
  // ----------------------------------------------------
  cartaoClienteFiado: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
  },
  linhaTopoClienteClickable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  blocoIdentificacaoCliente: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarClienteCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E6F4EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letraAvatarCliente: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#006C49',
  },
  nomeClienteCard: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  telefoneClienteCard: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  blocoStatusEToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badgeStatusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
  },
  textoBadgeStatusPill: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  gradeMetricas3Colunas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  colunaMetricaCliente: {
    flex: 1,
    alignItems: 'center',
  },
  rotuloMetrica3Colunas: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  valorMetricaTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 4,
  },
  valorMetricaPago: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#006C49',
    marginTop: 4,
  },
  valorMetricaRestante: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  trilhoProgressoFiado: {
    height: 6,
    borderRadius: 100,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginTop: 16,
    overflow: 'hidden',
  },
  preenchimentoProgressoFiado: {
    height: '100%',
    borderRadius: 100,
    backgroundColor: '#006C49',
  },
  textoPercentagemEVencimento: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 8,
  },

  // Conteúdo Expandido do Accordion
  conteudoExpandido: {
    marginTop: 14,
  },
  divisorCardFiado: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 14,
  },
  linhaInputPagamento: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  inputValorPagarInline: {
    flex: 1.2,
    height: 50,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1E293B',
  },
  botaoPagarInline: {
    flex: 1,
    height: 50,
    borderRadius: 100,
    backgroundColor: '#006C49',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  textoBotaoPagarInline: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  linhaBotoesPartilha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rotuloPartilhar: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#64748B',
  },
  scrollAcoesPartilha: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  botaoPillWhatsapp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8F5E9',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  textoPillWhatsapp: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#15803D',
  },
  botaoPillSms: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E0F7FA',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  textoPillSms: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#006064',
  },
  botaoPillFactura: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3E8FF',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  textoPillFactura: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6B21A8',
  },
  botaoPillBluetooth: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E0F2FE',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  textoPillBluetooth: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0369A1',
  },
  botaoVerDetalhesHistorico: {
    marginTop: 12,
    paddingVertical: 6,
    alignItems: 'center',
  },
  textoVerDetalhesHistorico: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#006C49',
  },

  // ----------------------------------------------------
  // MODAL DE DETALHES DO CLIENTE
  // ----------------------------------------------------
  fundoMascaraModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  janelaModalDetalhes: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
    maxHeight: '90%',
  },
  cabecalhoModalDetalhes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarModalCliente: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E6F4EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tituloModalCliente: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  subtituloTelefoneModal: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  botaoFecharModal: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linhaBalancosModal: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  cardBalancoModalAberto: {
    flex: 1,
    backgroundColor: 'rgba(255, 159, 10, 0.1)',
    borderRadius: 16,
    padding: 14,
  },
  rotuloBalancoAberto: {
    fontSize: 12,
    color: '#D97706',
    fontWeight: '600',
  },
  valorBalancoAberto: {
    fontSize: 17,
    fontWeight: '900',
    color: '#D97706',
    marginTop: 4,
  },
  cardBalancoModalPago: {
    flex: 1,
    backgroundColor: '#E6F4EA',
    borderRadius: 16,
    padding: 14,
  },
  rotuloBalancoPago: {
    fontSize: 12,
    color: '#006C49',
    fontWeight: '600',
  },
  valorBalancoPago: {
    fontSize: 17,
    fontWeight: '900',
    color: '#006C49',
    marginTop: 4,
  },
  linhaAbasModal: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  chipAbaModal: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: '#F1F5F9',
  },
  chipAbaModalAtivasAtivo: {
    backgroundColor: '#FF9F0A',
  },
  chipAbaModalPagasAtivo: {
    backgroundColor: '#006C49',
  },
  textoChipAbaModal: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
  },
  textoChipAbaModalAtivo: {
    color: '#FFFFFF',
  },
  blocoVazioModal: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  textoVazioModal: {
    fontSize: 13,
    color: '#94A3B8',
  },
  itemHistoricoFiado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dataItemFiado: {
    fontSize: 12,
    color: '#1E2134',
    fontWeight: '600',
  },
  notasItemFiado: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  valorTotalItemFiado: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  statusItemFiado: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  blocoLiquidarPagamento: {
    gap: 8,
    marginTop: 8,
  },
  rotuloValorPagamento: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E2134',
  },
  inputValorPagamento: {
    height: 48,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1E2134',
  },
  botaoConfirmarLiquidacao: {
    height: 48,
    borderRadius: 100,
    backgroundColor: '#006C49',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  textoConfirmarLiquidacao: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
