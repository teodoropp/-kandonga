import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert
} from 'react-native';
import { Cores } from '../constantes/Cores';

interface ModalApoioClienteProps {
  visivel: boolean;
  aoFechar: () => void;
}

export const ModalApoioCliente: React.FC<ModalApoioClienteProps> = ({ visivel, aoFechar }) => {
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
            <Text style={estilos.tituloModal}>Apoio ao Cliente</Text>
            <TouchableOpacity onPress={aoFechar} style={estilos.botaoFechar}>
              <Text style={estilos.textoFechar}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={estilos.scrollCorpo} showsVerticalScrollIndicator={false}>
            <View style={estilos.bannerSuporte}>
              <Text style={estilos.iconeGrande}>🤝</Text>
              <Text style={estilos.tituloBanner}>Estamos aqui para ajudar</Text>
              <Text style={estilos.subtituloBanner}>
                Dúvidas sobre o funcionamento do +Kandonga ou problemas de faturação? Fale diretamente connosco.
              </Text>
            </View>

            {/* Canal 1: WhatsApp */}
            <TouchableOpacity
              style={estilos.cardCanal}
              onPress={() => Alert.alert('WhatsApp', 'A abrir conversa no WhatsApp com a equipa de suporte...')}
              activeOpacity={0.8}
            >
              <View style={[estilos.iconeCanal, { backgroundColor: '#DCFCE7' }]}>
                <Text style={{ fontSize: 24 }}>💬</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.nomeCanal}>WhatsApp Suporte</Text>
                <Text style={estilos.subCanal}>+244 923 000 000 • Resposta em minutos</Text>
              </View>
              <Text style={estilos.seta}>➔</Text>
            </TouchableOpacity>

            {/* Canal 2: Linha Telefónica */}
            <TouchableOpacity
              style={estilos.cardCanal}
              onPress={() => Alert.alert('Chamada', 'A ligar para o apoio ao cliente...')}
              activeOpacity={0.8}
            >
              <View style={[estilos.iconeCanal, { backgroundColor: '#E0F2FE' }]}>
                <Text style={{ fontSize: 24 }}>📞</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.nomeCanal}>Atendimento Telefónico</Text>
                <Text style={estilos.subCanal}>Segunda a Sábado: 08h às 19h</Text>
              </View>
              <Text style={estilos.seta}>➔</Text>
            </TouchableOpacity>

            {/* Canal 3: E-mail */}
            <TouchableOpacity
              style={estilos.cardCanal}
              onPress={() => Alert.alert('E-mail', 'A abrir cliente de e-mail para suporte@kandonga.ao...')}
              activeOpacity={0.8}
            >
              <View style={[estilos.iconeCanal, { backgroundColor: '#F3E8FF' }]}>
                <Text style={{ fontSize: 24 }}>✉️</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={estilos.nomeCanal}>E-mail de Assistência</Text>
                <Text style={estilos.subCanal}>suporte@kandonga.ao</Text>
              </View>
              <Text style={estilos.seta}>➔</Text>
            </TouchableOpacity>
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
  bannerSuporte: {
    backgroundColor: '#E6F4EA',
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#C3EAD0',
  },
  iconeGrande: {
    fontSize: 36,
    marginBottom: 6,
  },
  tituloBanner: {
    fontSize: 17,
    fontWeight: '900',
    color: '#006C49',
    marginBottom: 4,
  },
  subtituloBanner: {
    fontSize: 12,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 16,
  },
  cardCanal: {
    backgroundColor: Cores.branco,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Cores.bordaSuave,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  iconeCanal: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nomeCanal: {
    fontSize: 14,
    fontWeight: '800',
    color: Cores.textoPrincipal,
  },
  subCanal: {
    fontSize: 11,
    color: Cores.textoSecundario,
    marginTop: 2,
  },
  seta: {
    fontSize: 18,
    color: '#006C49',
    fontWeight: '900',
  },
});
