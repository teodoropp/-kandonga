import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cores } from '../constantes/Cores';
import { Venda } from '../tipos/Modelos';
import { formatarKwanza, formatarData } from '../utilitarios/Formatadores';
import { IconeApp } from '../componentes/IconeApp';
import { ModalExportarVendas } from './ModalExportarVendas';

interface ModalDetalhesVendaProps {
  venda: Venda | null;
  aoFechar: () => void;
}

export const ModalDetalhesVenda: React.FC<ModalDetalhesVendaProps> = ({ venda, aoFechar }) => {
  const [mostrarExportar, setMostrarExportar] = useState(false);

  if (!venda) return null;

  return (
    <Modal
      visible={venda !== null}
      animationType="slide"
      transparent={false}
      onRequestClose={aoFechar}
    >
      <SafeAreaView style={estilos.ecraCompleto}>
        <View style={estilos.contentor}>
          {/* Cabeçalho do Recibo */}
          <View style={estilos.cabecalho}>
            <TouchableOpacity onPress={aoFechar} style={estilos.botaoVoltar} activeOpacity={0.7}>
              <Text style={estilos.setaVoltar}>←</Text>
            </TouchableOpacity>

            <View style={estilos.infoCabecalho}>
              <Text style={estilos.tituloRecibo}>Recibo de Venda</Text>
              <Text style={estilos.subtituloRecibo}>Comprovante fiscal digital</Text>
            </View>

            <View style={estilos.acoesDireita}>
              <TouchableOpacity
                onPress={() => setMostrarExportar(true)}
                style={estilos.botaoExportar}
                activeOpacity={0.7}
              >
                <IconeApp nome="partilhar" tamanho={20} cor="#006C49" />
              </TouchableOpacity>

              <View style={estilos.badgePago}>
                <Text style={estilos.textoBadgePago}>PAGO</Text>
              </View>
            </View>
          </View>

          {/* Recibo Scrollável */}
          <ScrollView
            style={estilos.scrollArea}
            contentContainerStyle={estilos.scrollConteudo}
            showsVerticalScrollIndicator={false}
          >
            {/* Cartão Físico do Recibo (Paper Card) */}
            <View style={estilos.cartaoPapel}>
              {/* Identidade da Loja */}
              <View style={estilos.blocoLoja}>
                <View style={estilos.contentorIconeRecibo}>
                  <IconeApp nome="sacola" tamanho={32} cor="#006C49" />
                </View>
                <Text style={estilos.nomeLoja}>+Kandonga</Text>
                <Text style={estilos.numeroVenda}>Venda #{venda.id}</Text>
              </View>

              {/* Separador Tracejado */}
              <Text style={estilos.linhaTracejada} numberOfLines={1}>
                - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
              </Text>

              {/* Metadados da Venda */}
              <View style={estilos.blocoMetadados}>
                <View style={estilos.linhaMeta}>
                  <Text style={estilos.rotuloMeta}>Data:</Text>
                  <Text style={estilos.valorMeta}>{formatarData(venda.dataHora)}</Text>
                </View>
                <View style={estilos.linhaMeta}>
                  <Text style={estilos.rotuloMeta}>Pagamento:</Text>
                  <Text style={estilos.valorMeta}>{venda.metodoPagamento}</Text>
                </View>
                {venda.nomeCliente ? (
                  <View style={estilos.linhaMeta}>
                    <Text style={estilos.rotuloMeta}>Cliente:</Text>
                    <Text style={estilos.valorMeta}>{venda.nomeCliente}</Text>
                  </View>
                ) : null}
              </View>

              {/* Separador Tracejado */}
              <Text style={estilos.linhaTracejada} numberOfLines={1}>
                - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
              </Text>

              {/* Cabeçalho Itens */}
              <Text style={estilos.tituloItensVendidos}>ITENS VENDIDOS</Text>

              {/* Lista de Itens */}
              <View style={estilos.listaItens}>
                {venda.itens.map((item, index) => (
                  <View key={item.id || index} style={estilos.linhaItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.nomeItem}>{item.nomeProduto}</Text>
                      <Text style={estilos.detalheItem}>
                        {item.quantidade} un x {formatarKwanza(item.precoUnitario)}
                      </Text>
                    </View>
                    <Text style={estilos.subtotalItem}>
                      {formatarKwanza(item.subtotal || item.quantidade * item.precoUnitario)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Separador Tracejado */}
              <Text style={estilos.linhaTracejada} numberOfLines={1}>
                - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
              </Text>

              {/* Secção de Totais */}
              <View style={estilos.blocoTotais}>
                <View style={estilos.linhaTotal}>
                  <Text style={estilos.rotuloTotal}>VALOR TOTAL:</Text>
                  <Text style={estilos.valorTotal}>{formatarKwanza(venda.valorTotal)}</Text>
                </View>

                <View style={estilos.linhaLucro}>
                  <Text style={estilos.rotuloLucro}>Lucro Líquido:</Text>
                  <Text style={estilos.valorLucro}>+{formatarKwanza(venda.lucroTotal)}</Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Botões de Ação Inferiores: Cancelar e Confirmar */}
          <View style={estilos.rodapeBotoes}>
            <TouchableOpacity
              style={estilos.botaoCancelar}
              onPress={aoFechar}
              activeOpacity={0.8}
            >
              <Text style={estilos.textoBotaoCancelar}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botaoConfirmar}
              onPress={aoFechar}
              activeOpacity={0.8}
            >
              <Text style={estilos.textoBotaoConfirmar}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Modal de Exportação */}
        <ModalExportarVendas
          visivel={mostrarExportar}
          aoFechar={() => setMostrarExportar(false)}
          quantidadeVendas={1}
          titulo="Exportar Venda"
          vendasEspecificas={venda ? [venda] : []}
        />
      </SafeAreaView>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  ecraCompleto: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  contentor: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    marginBottom: 8,
  },
  botaoVoltar: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  setaVoltar: {
    fontSize: 24,
    color: '#1E293B',
    fontWeight: 'bold',
  },
  infoCabecalho: {
    flex: 1,
    marginHorizontal: 8,
  },
  tituloRecibo: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
  },
  subtituloRecibo: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  acoesDireita: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  botaoExportar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E6F4EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgePago: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
  },
  textoBadgePago: {
    fontSize: 12,
    fontWeight: '800',
    color: '#137333',
  },
  scrollArea: {
    flex: 1,
  },
  scrollConteudo: {
    paddingVertical: 8,
  },
  cartaoPapel: {
    backgroundColor: Cores.branco,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  blocoLoja: {
    alignItems: 'center',
    marginBottom: 12,
  },
  contentorIconeRecibo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E6F4EA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  nomeLoja: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: '#1E293B',
  },
  numeroVenda: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 2,
  },
  linhaTracejada: {
    color: '#CBD5E1',
    fontSize: 12,
    textAlign: 'center',
    marginVertical: 10,
  },
  blocoMetadados: {
    gap: 8,
    paddingVertical: 4,
  },
  linhaMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rotuloMeta: {
    fontSize: 13,
    color: '#64748B',
  },
  valorMeta: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  tituloItensVendidos: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1,
    marginTop: 4,
    marginBottom: 8,
  },
  listaItens: {
    gap: 12,
  },
  linhaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nomeItem: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  detalheItem: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  subtotalItem: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  blocoTotais: {
    gap: 8,
    paddingTop: 4,
  },
  linhaTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rotuloTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  valorTotal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#006C49',
  },
  linhaLucro: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rotuloLucro: {
    fontSize: 13,
    color: '#64748B',
  },
  valorLucro: {
    fontSize: 14,
    fontWeight: '800',
    color: '#006C49',
  },
  rodapeBotoes: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 12,
  },
  botaoCancelar: {
    flex: 1,
    height: 50,
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Cores.branco,
  },
  textoBotaoCancelar: {
    fontSize: 16,
    fontWeight: '800',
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
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  textoBotaoConfirmar: {
    fontSize: 16,
    fontWeight: '800',
    color: Cores.branco,
  },
});
