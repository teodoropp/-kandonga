import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView
} from 'react-native';
import { Cores } from '../constantes/Cores';
import { useStock } from '../contexto/ContextoAplicacao';
import { formatarKwanzaSemDecimais } from '../utilitarios/Formatadores';

interface ModalNotificacoesProps {
  visivel: boolean;
  aoFechar: () => void;
}

export const ModalNotificacoes: React.FC<ModalNotificacoesProps> = ({ visivel, aoFechar }) => {
  const { listaProdutos, listaFiados, mudarAba } = useStock();

  const produtosCriticos = listaProdutos.filter((p) => p.quantidadeStock <= p.limiteMinimoStock);
  const hojeStr = new Date().toISOString().split('T')[0];
  const fiadosVencidos = listaFiados.filter((f) => !f.estaLiquidado && f.dataVencimento < hojeStr);
  const fiadosPendentes = listaFiados.filter((f) => !f.estaLiquidado && f.dataVencimento >= hojeStr);

  const totalNotificacoes = produtosCriticos.length + fiadosVencidos.length + fiadosPendentes.length;

  const irParaProdutos = () => {
    aoFechar();
    mudarAba('PRODUTOS');
  };

  const irParaRelatorios = () => {
    aoFechar();
    mudarAba('RELATORIOS');
  };

  return (
    <Modal
      visible={visivel}
      animationType="slide"
      transparent={true}
      onRequestClose={aoFechar}
    >
      <View style={estilos.fundoMascara}>
        <View style={estilos.janelaModal}>
          {/* Cabeçalho */}
          <View style={estilos.cabecalho}>
            <View style={estilos.linhaTitulo}>
              <Text style={estilos.tituloModal}>Notificações Inteligentes</Text>
              <View style={estilos.badgeTotal}>
                <Text style={estilos.textoBadgeTotal}>{totalNotificacoes}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={aoFechar} style={estilos.botaoFechar}>
              <Text style={estilos.textoFechar}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={estilos.scrollCorpo} showsVerticalScrollIndicator={false}>
            {/* 1. Alertas de Stock Crítico */}
            {produtosCriticos.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[estilos.cardAlerta, { borderLeftColor: '#EF4444' }]}
                onPress={irParaProdutos}
                activeOpacity={0.8}
              >
                <View style={estilos.linhaTopoCard}>
                  <View style={[estilos.tagIcone, { backgroundColor: '#FEE2E2' }]}>
                    <Text style={{ fontSize: 16 }}>⚠️</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[estilos.tituloAlerta, { color: '#EF4444' }]}>Stock Crítico</Text>
                    <Text style={estilos.descAlerta}>
                      {p.nome} tem apenas {p.quantidadeStock} {p.unidade} restantes (limite: {p.limiteMinimoStock}).
                    </Text>
                  </View>
                </View>
                <Text style={estilos.linkAcao}>Ver no Catálogo ➔</Text>
              </TouchableOpacity>
            ))}

            {/* 2. Alertas de Fiados Vencidos */}
            {fiadosVencidos.map((f) => (
              <TouchableOpacity
                key={f.id}
                style={[estilos.cardAlerta, { borderLeftColor: '#9333EA' }]}
                onPress={irParaRelatorios}
                activeOpacity={0.8}
              >
                <View style={estilos.linhaTopoCard}>
                  <View style={[estilos.tagIcone, { backgroundColor: '#F3E8FF' }]}>
                    <Text style={{ fontSize: 16 }}>⏰</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[estilos.tituloAlerta, { color: '#9333EA' }]}>Fiado Vencido</Text>
                    <Text style={estilos.descAlerta}>
                      {f.nomeCliente} deve {formatarKwanzaSemDecimais(f.valorPendente)}. Venceu em {f.dataVencimento}.
                    </Text>
                  </View>
                </View>
                <Text style={[estilos.linkAcao, { color: '#7C3AED' }]}>Cobrar / Liquidar ➔</Text>
              </TouchableOpacity>
            ))}

            {/* 3. Alertas de Cobranças em Aberto */}
            {fiadosPendentes.map((f) => (
              <TouchableOpacity
                key={f.id}
                style={[estilos.cardAlerta, { borderLeftColor: '#F59E0B' }]}
                onPress={irParaRelatorios}
                activeOpacity={0.8}
              >
                <View style={estilos.linhaTopoCard}>
                  <View style={[estilos.tagIcone, { backgroundColor: '#FEF3C7' }]}>
                    <Text style={{ fontSize: 16 }}>📝</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[estilos.tituloAlerta, { color: '#D97706' }]}>Cobrança Ativa</Text>
                    <Text style={estilos.descAlerta}>
                      {f.nomeCliente} tem crédito de {formatarKwanzaSemDecimais(f.valorPendente)} até {f.dataVencimento}.
                    </Text>
                  </View>
                </View>
                <Text style={[estilos.linkAcao, { color: '#D97706' }]}>Ver Detalhes ➔</Text>
              </TouchableOpacity>
            ))}

            {/* Informativo de Segurança */}
            <View style={estilos.cardInformativo}>
              <Text style={estilos.iconeInformativo}>🛡️</Text>
              <View style={{ flex: 1 }}>
                <Text style={estilos.tituloInformativo}>Armazenamento Seguro Local</Text>
                <Text style={estilos.descInformativo}>
                  Todos os dados de transações e artigos são salvos com encriptação offline no telemóvel.
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  fundoMascara: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  janelaModal: {
    backgroundColor: Cores.branco,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  linhaTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tituloModal: {
    fontSize: 20,
    fontWeight: '900',
    color: Cores.textoPrincipal,
  },
  badgeTotal: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
  },
  textoBadgeTotal: {
    color: Cores.branco,
    fontSize: 11,
    fontWeight: '900',
  },
  botaoFechar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoFechar: {
    fontSize: 16,
    color: Cores.textoSecundario,
    fontWeight: 'bold',
  },
  scrollCorpo: {
    marginBottom: 10,
  },
  cardAlerta: {
    backgroundColor: Cores.branco,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    borderLeftWidth: 4,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  linhaTopoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  tagIcone: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tituloAlerta: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  descAlerta: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
  },
  linkAcao: {
    fontSize: 12,
    fontWeight: '800',
    color: '#EF4444',
    marginTop: 8,
    alignSelf: 'flex-end',
  },
  cardInformativo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    padding: 14,
    marginTop: 6,
  },
  iconeInformativo: {
    fontSize: 24,
  },
  tituloInformativo: {
    fontSize: 13,
    fontWeight: '800',
    color: Cores.textoPrincipal,
  },
  descInformativo: {
    fontSize: 11,
    color: Cores.textoSecundario,
    marginTop: 2,
    lineHeight: 15,
  },
});
