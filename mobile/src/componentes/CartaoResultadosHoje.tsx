import React, { useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useDados, useUI } from '../contexto/ContextoAplicacao';
import { useIdioma } from '../contexto/ContextoIdioma';
import { formatarKwanza } from '../utilitarios/Formatadores';

export const CartaoResultadosHoje: React.FC = () => {
  const { listaVendas, metaDiaria } = useDados();
  const { abrirModalDefinirMeta } = useUI();
  const { t } = useIdioma();

  const hoje = new Date();
  const vendasHoje = listaVendas.filter((v) => {
    const dataVenda = new Date(v.dataHora);
    return (
      dataVenda.getDate() === hoje.getDate() &&
      dataVenda.getMonth() === hoje.getMonth() &&
      dataVenda.getFullYear() === hoje.getFullYear()
    );
  });

  const totalReceita = vendasHoje.reduce((acc, v) => acc + v.valorTotal, 0);
  const totalLucro = vendasHoje.reduce((acc, v) => acc + v.lucroTotal, 0);
  const contagemVendas = vendasHoje.length;

  const temMetaDefinida = metaDiaria > 0;
  const percentagemMeta = temMetaDefinida
    ? Math.min(100, Math.round((totalReceita / metaDiaria) * 100))
    : 0;

  const tema = useMemo(() => {
    if (!temMetaDefinida) {
      return {
        rotuloBadge: t('inicio.semMeta'),
        fundo: '#F8FAFC',
        borda: '#E2E8F0',
        destaque: '#475569',
        badgeFundo: '#64748B',
        trilho: '#E2E8F0',
        divisor: 'rgba(100, 116, 139, 0.14)',
      };
    }
    if (percentagemMeta >= 70) {
      return {
        rotuloBadge:
          percentagemMeta >= 100
            ? t('inicio.nivelMetaAtingida')
            : t('inicio.nivelPositivo'),
        fundo: '#E6F4EA',
        borda: '#C3EAD0',
        destaque: '#006C49',
        badgeFundo: '#006C49',
        trilho: '#D1E7D8',
        divisor: 'rgba(0, 108, 73, 0.12)',
      };
    }
    if (percentagemMeta >= 30) {
      return {
        rotuloBadge: t('inicio.nivelMedio'),
        fundo: '#FEF9C3',
        borda: '#FDE047',
        destaque: '#B45309',
        badgeFundo: '#D97706',
        trilho: '#FEF08A',
        divisor: 'rgba(217, 119, 6, 0.16)',
      };
    }
    return {
      rotuloBadge: t('inicio.nivelBaixo'),
      fundo: '#FEF2F2',
      borda: '#FECACA',
      destaque: '#DC2626',
      badgeFundo: '#DC2626',
      trilho: '#FEE2E2',
      divisor: 'rgba(220, 38, 38, 0.12)',
    };
  }, [temMetaDefinida, percentagemMeta, t]);

  return (
    <View style={[estilos.contentor, { backgroundColor: tema.fundo, borderColor: tema.borda }]}>
      <View style={estilos.linhaCabecalho}>
        <Text style={[estilos.titulo, { color: tema.destaque }]}>{t('inicio.resultadosHoje')}</Text>
        <View style={[estilos.badgeStatus, { backgroundColor: tema.badgeFundo }]}>
          <Text style={estilos.textoBadge}>{tema.rotuloBadge}</Text>
        </View>
      </View>

      <View style={estilos.gradeMetricas}>
        <View style={estilos.colunaMetrica}>
          <Text style={estilos.legendaMetrica}>{t('inicio.receita')}</Text>
          <Text style={[estilos.valorDestaque, { color: tema.destaque }]}>
            {formatarKwanza(totalReceita)}
          </Text>
        </View>

        <View style={estilos.colunaMetrica}>
          <Text style={estilos.legendaMetrica}>{t('inicio.lucroEst')}</Text>
          <Text style={estilos.valorLucro}>{formatarKwanza(totalLucro)}</Text>
        </View>

        <View style={[estilos.colunaMetrica, { alignItems: 'flex-end' }]}>
          <Text style={estilos.legendaMetrica}>{t('inicio.vendas')}</Text>
          <Text style={estilos.valorContagem}>{contagemVendas}</Text>
        </View>
      </View>

      <View style={[estilos.divisor, { backgroundColor: tema.divisor }]} />

      <View style={estilos.blocoMeta}>
        <View style={estilos.linhaMeta}>
          <View>
            <Text style={estilos.legendaMeta}>{t('inicio.metaDiaria')}</Text>
            {temMetaDefinida ? (
              <TouchableOpacity onPress={abrirModalDefinirMeta} activeOpacity={0.7}>
                <Text style={estilos.valorMeta}>{formatarKwanza(metaDiaria)}</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 }}>
                <Text style={estilos.valorMeta}>00</Text>
                <TouchableOpacity onPress={abrirModalDefinirMeta} activeOpacity={0.7}>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#006C49', textDecorationLine: 'underline' }}>
                    {t('inicio.definirMeta')}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
          <Text style={[estilos.percentagemMeta, { color: tema.destaque }]}>{percentagemMeta}%</Text>
        </View>

        <View style={[estilos.trilhoBarra, { backgroundColor: tema.trilho }]}>
          <View
            style={[
              estilos.progressoBarra,
              { width: `${percentagemMeta}%`, backgroundColor: tema.badgeFundo },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

const estilos = StyleSheet.create({
  contentor: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginHorizontal: 16,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  linhaCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  badgeStatus: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 100,
  },
  textoBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  gradeMetricas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  colunaMetrica: {
    flex: 1,
  },
  legendaMetrica: {
    fontSize: 12,
    color: '#515F74',
    fontWeight: '600',
    marginBottom: 4,
  },
  valorDestaque: {
    fontSize: 16,
    fontWeight: '900',
  },
  valorLucro: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
  },
  valorContagem: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
  },
  divisor: {
    height: 1,
    marginVertical: 12,
  },
  blocoMeta: {
    gap: 8,
  },
  linhaMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  legendaMeta: {
    fontSize: 12,
    color: '#515F74',
    fontWeight: '600',
  },
  valorMeta: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
    marginTop: 2,
  },
  percentagemMeta: {
    fontSize: 18,
    fontWeight: '900',
  },
  trilhoBarra: {
    height: 8,
    borderRadius: 100,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressoBarra: {
    height: '100%',
    borderRadius: 100,
  },
});
