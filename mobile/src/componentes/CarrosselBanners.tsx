/** @format */

import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { BANNERS_INICIAIS } from "../constantes/DadosIniciais";
import { Cores } from "../constantes/Cores";
import { useDados, useUI } from "../contexto/ContextoAplicacao";
import { ApiClient } from "../services/api.client";

const { width: LARGURA_ECRA } = Dimensions.get("window");
const LARGURA_CARD = LARGURA_ECRA - 32;
const ESPACAMENTO = 12;

interface BannerItemFormatado {
  id: string;
  titulo: string;
  subtitulo: string;
  textoBotao: string;
  etiquetaBadge: string;
  imagem: any;
  tempoExibicaoSegundos: number;
}

export const CarrosselBanners: React.FC = () => {
  const { modoOnline } = useDados();
  const { mudarAba, abrirModalNovaVenda } = useUI();
  const [listaBanners, setListaBanners] = useState<BannerItemFormatado[]>(
    BANNERS_INICIAIS.map((b) => ({ ...b, tempoExibicaoSegundos: 5 })),
  );
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const tempoRotacaoRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Carregar banners dinâmicos da API quando online
  useEffect(() => {
    let montado = true;
    const carregarBannersPublicidade = async () => {
      try {
        const bannersApi = await ApiClient.get<any[]>("/publicidade");
        if (montado && Array.isArray(bannersApi) && bannersApi.length > 0) {
          setListaBanners(
            bannersApi.map((b) => ({
              id: b.id,
              titulo: b.titulo,
              subtitulo: b.subtitulo,
              textoBotao: b.textoBotao || "Saber Mais ➔",
              etiquetaBadge: b.etiquetaBadge || "Patrocinado",
              imagem: b.imagemUrl?.startsWith("http")
                ? { uri: b.imagemUrl }
                : require("../../assets/img_frescos_angola_1784264165300.jpg"),
              tempoExibicaoSegundos: b.tempoExibicaoSegundos || 5,
            })),
          );
        }
      } catch (err) {
        // Fallback gracioso para banners locais se offline
      }
    };

    carregarBannersPublicidade();
    return () => {
      montado = false;
    };
  }, [modoOnline]);

  // Rotação dinâmica com tempo configurado no Admin
  useEffect(() => {
    iniciarRotacaoAutomatica();
    return () => pararRotacaoAutomatica();
  }, [indiceAtivo, listaBanners]);

  const iniciarRotacaoAutomatica = () => {
    pararRotacaoAutomatica();
    if (listaBanners.length === 0) return;

    const bannerAtual = listaBanners[indiceAtivo % listaBanners.length];
    const intervaloMs = (bannerAtual?.tempoExibicaoSegundos || 5) * 1000;

    tempoRotacaoRef.current = setTimeout(() => {
      const proximoIndice = (indiceAtivo + 1) % listaBanners.length;
      mudarParaSlide(proximoIndice);
    }, intervaloMs);
  };

  const pararRotacaoAutomatica = () => {
    if (tempoRotacaoRef.current) {
      clearTimeout(tempoRotacaoRef.current);
      tempoRotacaoRef.current = null;
    }
  };

  const mudarParaSlide = (indice: number) => {
    setIndiceAtivo(indice);
    scrollRef.current?.scrollTo({
      x: indice * (LARGURA_CARD + ESPACAMENTO),
      animated: true,
    });
  };

  const aoMudarScroll = (evento: NativeSyntheticEvent<NativeScrollEvent>) => {
    const deslocamento = evento.nativeEvent.contentOffset.x;
    const indice = Math.round(deslocamento / (LARGURA_CARD + ESPACAMENTO));
    if (indice >= 0 && indice < listaBanners.length && indice !== indiceAtivo) {
      setIndiceAtivo(indice);
    }
  };

  const executarAcaoBanner = (id: string) => {
    abrirModalNovaVenda();
  };

  return (
    <View style={estilos.contentorPrincipal}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled={false}
        snapToInterval={LARGURA_CARD + ESPACAMENTO}
        snapToAlignment="center"
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={estilos.contentorScroll}
        onMomentumScrollEnd={aoMudarScroll}
        onTouchStart={pararRotacaoAutomatica}
        onTouchEnd={iniciarRotacaoAutomatica}>
        {listaBanners.map((banner, index) => (
          <TouchableOpacity
            key={banner.id}
            activeOpacity={0.92}
            onPress={() => executarAcaoBanner(banner.id)}
            style={estilos.envoltorioCard}>
            <ImageBackground
              source={banner.imagem}
              style={estilos.imagemFundo}
              imageStyle={estilos.imagemBordas}>
              {/* Gradiente escuro para legibilidade */}
              <View style={estilos.sobreposicaoGradiente}>
                {/* Badge no topo */}
                <View style={estilos.topoCard}>
                  <View style={estilos.badge}>
                    <Text style={estilos.textoBadge}>
                      {banner.etiquetaBadge}
                    </Text>
                  </View>
                </View>

                {/* Textos e Botões no fundo */}
                <View style={estilos.rodapeCard}>
                  <Text style={estilos.titulo} numberOfLines={1}>
                    {banner.titulo}
                  </Text>
                  <Text style={estilos.subtitulo} numberOfLines={2}>
                    {banner.subtitulo}
                  </Text>

                  {/* Linha com Botão de Ação à esquerda e Tag à direita (Imagem 2) */}
                  <View style={estilos.linhaBotoesRodape}>
                    <View style={estilos.botaoAcao}>
                      <Text style={estilos.textoBotaoAcao}>
                        {banner.textoBotao}
                      </Text>
                    </View>

                    <View style={estilos.tagRodape}>
                      <Text style={estilos.textoTagRodape}>
                        {banner.etiquetaBadge}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Indicadores de Paginação */}
      <View style={estilos.contentorIndicadores}>
        {listaBanners.map((_, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => mudarParaSlide(index)}
            style={[
              estilos.indicadorPonto,
              index === indiceAtivo
                ? estilos.indicadorAtivo
                : estilos.indicadorInativo,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const estilos = StyleSheet.create({
  contentorPrincipal: {
    marginVertical: 12,
  },
  contentorScroll: {
    paddingHorizontal: 16,
    gap: ESPACAMENTO,
  },
  envoltorioCard: {
    width: LARGURA_CARD,
    height: 195,
    borderRadius: 22,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  imagemFundo: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end",
  },
  imagemBordas: {
    borderRadius: 22,
  },
  sobreposicaoGradiente: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(10, 25, 20, 0.45)",
    borderRadius: 22,
    padding: 16,
    justifyContent: "flex-end",
  },
  topoCard: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  badge: {
    display: "none",
  },
  textoBadge: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  rodapeCard: {
    gap: 6,
  },
  titulo: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.3,
    textShadowColor: "rgba(0, 0, 0, 0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitulo: {
    color: "#F1F5F9",
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 17,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  linhaBotoesRodape: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  botaoAcao: {
    backgroundColor: "rgba(255, 255, 255, 0.28)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 100,
  },
  textoBotaoAcao: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  tagRodape: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
  },
  textoTagRodape: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  contentorIndicadores: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    gap: 6,
  },
  indicadorPonto: {
    height: 6,
    borderRadius: 100,
  },
  indicadorAtivo: {
    width: 24,
    backgroundColor: Cores.primaria,
  },
  indicadorInativo: {
    width: 6,
    backgroundColor: "#CBD5E1",
  },
});
