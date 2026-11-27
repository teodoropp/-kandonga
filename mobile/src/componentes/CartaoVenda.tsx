import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Venda } from '../tipos/Modelos';
import { Cores } from '../constantes/Cores';
import { formatarKwanzaSemDecimais, formatarData } from '../utilitarios/Formatadores';
import { IconeApp } from './IconeApp';

interface CartaoVendaProps {
  venda: Venda;
  aoClicar?: () => void;
}

export const CartaoVenda: React.FC<CartaoVendaProps> = ({ venda, aoClicar }) => {
  // Resumo dos itens
  const resumoItens = venda.itens.map((i) => `${i.quantidade}x ${i.nomeProduto}`).join(', ');

  // Cores do método de pagamento idênticas ao Kotlin
  const obterEstiloBadge = () => {
    switch (venda.metodoPagamento) {
      case 'DINHEIRO':
        return {
          fundo: '#E6F4EA',
          texto: '#006C49',
          rotulo: 'Dinheiro',
        };
      case 'MULTICAIXA':
        return {
          fundo: 'rgba(191, 90, 242, 0.15)',
          texto: '#BF5AF2',
          rotulo: 'Multicaixa',
        };
      case 'FIADO':
        return {
          fundo: 'rgba(255, 69, 58, 0.15)',
          texto: '#FF453A',
          rotulo: 'Fiado',
        };
      default:
        return {
          fundo: 'rgba(2, 132, 199, 0.15)',
          texto: '#0284C7',
          rotulo: 'Transf.',
        };
    }
  };

  const badge = obterEstiloBadge();

  return (
    <TouchableOpacity
      style={estilos.card}
      onPress={aoClicar}
      activeOpacity={0.8}
    >
      <View style={estilos.linhaConteudo}>
        {/* Ícone com fundo esmeralda suave idêntico ao SaleCard nativo */}
        <View style={estilos.contentorIcone}>
          <IconeApp nome="sacola" tamanho={22} cor="#006C49" />
        </View>

        {/* Informações Centrais */}
        <View style={estilos.blocoCentro}>
          {/* Título com Itens (permite até 2 linhas para ver bem os produtos) */}
          <Text style={estilos.tituloItens} numberOfLines={2}>
            {resumoItens}
          </Text>

          {/* Badge de Pagamento + Nome do Cliente */}
          <View style={estilos.linhaMetadados}>
            <View style={[estilos.badgePagamento, { backgroundColor: badge.fundo }]}>
              <Text style={[estilos.textoBadge, { color: badge.texto }]}>
                {badge.rotulo}
              </Text>
            </View>

            <Text style={estilos.nomeCliente} numberOfLines={1}>
              {venda.nomeCliente || 'Consumidor Geral'}
            </Text>
          </View>

          {/* Data */}
          <Text style={estilos.textoData}>{formatarData(venda.dataHora)}</Text>
        </View>

        {/* Valores à direita - flexShrink: 0 para nunca ser cortado ou esmagado */}
        <View style={estilos.blocoDireita}>
          <Text style={estilos.valorTotal} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            {formatarKwanzaSemDecimais(venda.valorTotal)}
          </Text>
          <Text style={estilos.lucroEstimado} numberOfLines={1}>
            +{formatarKwanzaSemDecimais(venda.lucroTotal)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const estilos = StyleSheet.create({
  card: {
    backgroundColor: Cores.branco, // 100% BRANCO SÓLIDO
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginVertical: 4,
    marginHorizontal: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  linhaConteudo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contentorIcone: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E6F4EA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 108, 73, 0.15)',
    flexShrink: 0,
  },
  blocoCentro: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  tituloItens: {
    fontSize: 14,
    fontWeight: '800',
    color: Cores.textoPrincipal,
    lineHeight: 19,
  },
  linhaMetadados: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgePagamento: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
    flexShrink: 0,
  },
  textoBadge: {
    fontSize: 11,
    fontWeight: '800',
  },
  nomeCliente: {
    fontSize: 12,
    color: '#515F74',
    fontWeight: '600',
    flexShrink: 1,
  },
  textoData: {
    fontSize: 11,
    color: '#64748B',
  },
  blocoDireita: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 2,
    flexShrink: 0,
    paddingStart: 6,
  },
  valorTotal: {
    fontSize: 15,
    fontWeight: '900',
    color: Cores.textoPrincipal,
    textAlign: 'right',
  },
  lucroEstimado: {
    fontSize: 12,
    fontWeight: '800',
    color: '#006C49',
    textAlign: 'right',
  },
});
