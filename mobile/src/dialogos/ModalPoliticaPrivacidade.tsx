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

interface ModalPoliticaPrivacidadeProps {
  visivel: boolean;
  aoFechar: () => void;
}

export const ModalPoliticaPrivacidade: React.FC<ModalPoliticaPrivacidadeProps> = ({ visivel, aoFechar }) => {
  return (
    <Modal
      visible={visivel}
      animationType="slide"
      transparent={true}
      onRequestClose={aoFechar}
    >
      <View style={estilos.fundoMascara}>
        <View style={estilos.janelaModal}>
          <View style={estilos.cabecalho}>
            <Text style={estilos.tituloModal}>Política de Privacidade</Text>
            <TouchableOpacity onPress={aoFechar} style={estilos.botaoFechar}>
              <Text style={estilos.textoFechar}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={estilos.scrollCorpo} showsVerticalScrollIndicator={false}>
            <Text style={estilos.paragrafo}>
              A sua privacidade e a proteção dos dados comerciais do seu estabelecimento são a prioridade máxima do <Text style={{ fontWeight: 'bold' }}>+Kandonga</Text>.
            </Text>

            <Text style={estilos.subtitulo}>1. Armazenamento Local e Offline</Text>
            <Text style={estilos.paragrafo}>
              Todos os seus produtos, histórico de vendas e contas correntes de clientes (fiados) são guardados de forma segura e cifrada diretamente no armazenamento interno do seu telemóvel. O aplicativo funciona com total autonomia sem necessidade de acesso à internet.
            </Text>

            <Text style={estilos.subtitulo}>2. Dados Financeiros e Faturação</Text>
            <Text style={estilos.paragrafo}>
              O +Kandonga não partilha as suas margens de lucro, preços de custo ou valores de vendas com terceiros ou redes de publicidade. Todos os cálculos permanecem confidenciais ao proprietário do negócio.
            </Text>

            <Text style={estilos.subtitulo}>3. Sincronização Opcional em Nuvem</Text>
            <Text style={estilos.paragrafo}>
              Caso ative a sincronização multi-dispositivo ou cópia de segurança em nuvem, os dados são transmitidos através de protocolo seguro HTTPS/TLS com encriptação de ponta a ponta.
            </Text>

            <Text style={estilos.subtitulo}>4. Legislação Aplicável</Text>
            <Text style={estilos.paragrafo}>
              Esta política segue os preceitos da Lei de Proteção de Dados Pessoais de Angola (Lei n.º 22/11).
            </Text>
          </ScrollView>

          <TouchableOpacity style={estilos.botaoEntendi} onPress={aoFechar} activeOpacity={0.85}>
            <Text style={estilos.textoEntendi}>Compreendido</Text>
          </TouchableOpacity>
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
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    padding: 20,
    maxHeight: '80%',
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tituloModal: {
    fontSize: 20,
    fontWeight: '900',
    color: Cores.textoPrincipal,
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
    marginBottom: 16,
  },
  subtitulo: {
    fontSize: 14,
    fontWeight: '800',
    color: Cores.textoPrincipal,
    marginTop: 12,
    marginBottom: 4,
  },
  paragrafo: {
    fontSize: 13,
    color: Cores.textoSecundario,
    lineHeight: 19,
  },
  botaoEntendi: {
    backgroundColor: '#006C49',
    height: 48,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoEntendi: {
    color: Cores.branco,
    fontSize: 15,
    fontWeight: '800',
  },
});
