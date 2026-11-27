import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { useStock } from '../contexto/ContextoAplicacao';
import { IconeApp } from '../componentes/IconeApp';
import { ExportHelper } from '../utilitarios/ExportHelper';
import { Venda } from '../tipos/Modelos';

interface ModalExportarVendasProps {
  visivel: boolean;
  aoFechar: () => void;
  quantidadeVendas?: number;
  titulo?: string;
  tipo?: 'vendas' | 'geral';
  filtro?: string;
  vendasEspecificas?: Venda[];
}

export const ModalExportarVendas: React.FC<ModalExportarVendasProps> = ({
  visivel,
  aoFechar,
  titulo = 'Exportar Vendas',
  tipo = 'vendas',
  filtro = 'Todas',
  vendasEspecificas,
}) => {
  const {
    listaVendas,
    listaProdutos,
    listaFiados,
    temFuncionalidade,
    exigirFuncionalidadePro,
  } = useStock();

  const vendasParaExportar = vendasEspecificas || listaVendas;
  const exportacaoProAtiva = temFuncionalidade('EXPORTACAO_EXCEL_PDF');

  const aoExportarExcel = () => {
    if (!exigirFuncionalidadePro('EXPORTACAO_EXCEL_PDF')) {
      aoFechar();
      return;
    }
    aoFechar();
    if (tipo === 'geral') {
      ExportHelper.exportBusinessSummaryToExcel(listaProdutos, listaVendas, listaFiados);
    } else {
      ExportHelper.exportSalesToExcel(vendasParaExportar, filtro);
    }
  };

  const aoExportarPdf = () => {
    if (!exigirFuncionalidadePro('EXPORTACAO_EXCEL_PDF')) {
      aoFechar();
      return;
    }
    aoFechar();
    if (tipo === 'geral') {
      ExportHelper.exportBusinessSummaryToPdf(listaProdutos, listaVendas, listaFiados);
    } else {
      ExportHelper.exportSalesToPdf(vendasParaExportar, filtro);
    }
  };

  const aoExportarSms = () => {
    aoFechar();
    if (tipo === 'geral') {
      ExportHelper.exportBusinessSummaryToSms(listaProdutos, listaVendas, listaFiados);
    } else {
      ExportHelper.exportSalesToSms(vendasParaExportar, filtro);
    }
  };

  return (
    <Modal
      visible={visivel}
      transparent={true}
      animationType="fade"
      onRequestClose={aoFechar}
    >
      <TouchableOpacity
        style={estilos.fundoMascara}
        activeOpacity={1}
        onPress={aoFechar}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={estilos.janelaModal}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header Row idêntico ao Kotlin ExportSelectionDialog */}
          <View style={estilos.linhaCabecalho}>
            <Text style={estilos.tituloDialogo}>{titulo}</Text>
            <TouchableOpacity
              onPress={aoFechar}
              style={estilos.botaoFechar}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <IconeApp nome="fechar" tamanho={20} cor="#8E8E93" />
            </TouchableOpacity>
          </View>

          <Text style={estilos.descricaoDialogo}>
            Escolha o formato desejado para exportar os seus dados com segurança e praticidade.
          </Text>

          {/* Opções de Exportação (ExportOptionRow em Kotlin) */}
          <View style={estilos.contentorOpcoes}>
            {/* Opção 1: Excel */}
            <TouchableOpacity
              style={estilos.cartaoOpcao}
              onPress={aoExportarExcel}
              activeOpacity={0.75}
            >
              <View style={[estilos.caixaIcone, { backgroundColor: '#E2F6EC' }]}>
                <Text style={[estilos.textoSigla, { color: '#107C41' }]}>XLS</Text>
              </View>

              <View style={estilos.colunaTextos}>
                <Text style={estilos.tituloOpcao}>
                  Exportar para Excel {!exportacaoProAtiva ? '👑 PRO' : ''}
                </Text>
                <Text style={estilos.subtituloOpcao}>
                  {exportacaoProAtiva
                    ? 'Ficheiro de folha de cálculo (.csv)'
                    : 'Exclusivo do Plano Profissional — Toque para desbloquear'}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Opção 2: PDF */}
            <TouchableOpacity
              style={estilos.cartaoOpcao}
              onPress={aoExportarPdf}
              activeOpacity={0.75}
            >
              <View style={[estilos.caixaIcone, { backgroundColor: '#FFEBEE' }]}>
                <Text style={[estilos.textoSigla, { color: '#D32F2F' }]}>PDF</Text>
              </View>

              <View style={estilos.colunaTextos}>
                <Text style={estilos.tituloOpcao}>
                  Exportar para PDF {!exportacaoProAtiva ? '👑 PRO' : ''}
                </Text>
                <Text style={estilos.subtituloOpcao}>
                  {exportacaoProAtiva
                    ? 'Documento formatado pronto a imprimir (.pdf)'
                    : 'Exclusivo do Plano Profissional — Toque para desbloquear'}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Opção 3: SMS / WhatsApp */}
            <TouchableOpacity
              style={estilos.cartaoOpcao}
              onPress={aoExportarSms}
              activeOpacity={0.75}
            >
              <View style={[estilos.caixaIcone, { backgroundColor: '#E5F1FF' }]}>
                <Text style={[estilos.textoSigla, { color: '#007AFF' }]}>SMS</Text>
              </View>

              <View style={estilos.colunaTextos}>
                <Text style={estilos.tituloOpcao}>Enviar via SMS / WhatsApp</Text>
                <Text style={estilos.subtituloOpcao}>
                  Resumo em texto para partilha rápida
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const estilos = StyleSheet.create({
  fundoMascara: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  janelaModal: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  linhaCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tituloDialogo: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1C1C1E',
  },
  botaoFechar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  descricaoDialogo: {
    fontSize: 14,
    color: '#515F74',
    lineHeight: 20,
    marginBottom: 24,
  },
  contentorOpcoes: {
    gap: 12,
  },
  cartaoOpcao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9FB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F2F2F7',
    padding: 16,
  },
  caixaIcone: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoSigla: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  colunaTextos: {
    flex: 1,
    marginLeft: 16,
  },
  tituloOpcao: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  subtituloOpcao: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
});
