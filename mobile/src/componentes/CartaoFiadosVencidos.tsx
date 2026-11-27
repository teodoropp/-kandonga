import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Cores } from '../constantes/Cores';
import { useDados, useUI } from '../contexto/ContextoAplicacao';

export const CartaoFiadosVencidos: React.FC = () => {
  const { listaFiados } = useDados();
  const { mudarAba } = useUI();

  const hojeStr = new Date().toISOString().split('T')[0];
  const fiadosVencidos = listaFiados.filter(
    (f) => !f.estaLiquidado && f.dataVencimento < hojeStr
  );

  if (fiadosVencidos.length === 0) {
    return null;
  }

  return (
    <TouchableOpacity
      style={estilos.contentor}
      onPress={() => mudarAba('RELATORIOS')}
      activeOpacity={0.8}
    >
      <View style={estilos.ladoEsquerdo}>
        {/* Ícone de Calendário com Fundo Suave */}
        <View style={estilos.circuloIcone}>
          <Text style={estilos.iconeTexto}>📅</Text>
        </View>

        {/* Textos */}
        <View style={estilos.blocoTexto}>
          <Text style={estilos.titulo}>Créditos/Fiados Vencidos</Text>
          <Text style={estilos.descricao}>
            {fiadosVencidos.length} fiados com data de vencimento ultrapassada.
          </Text>
        </View>
      </View>

      {/* Seta Direita */}
      <Text style={estilos.seta}>›</Text>
    </TouchableOpacity>
  );
};

const estilos = StyleSheet.create({
  contentor: {
    backgroundColor: '#FFF1F2', // Rosa suave idêntico ao Android nativo
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#FFE4E6',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  ladoEsquerdo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  circuloIcone: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FCE7F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconeTexto: {
    fontSize: 20,
  },
  blocoTexto: {
    flex: 1,
  },
  titulo: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  descricao: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
  },
  seta: {
    fontSize: 24,
    color: '#94A3B8',
    fontWeight: '300',
    marginLeft: 8,
  },
});
