/**
 * Utilitário multiplataforma (Web / Android / iOS) para carregamento de foto de perfil.
 * - Na Web: abre o seletor nativo de ficheiros e comprime a imagem para caber
 *   com segurança no armazenamento local (max 360x360 JPEG).
 * - Em dispositivos móveis: tenta usar `expo-image-picker` se disponível.
 */
import { Platform, Alert } from "react-native";

function comprimirImagemWeb(file: File, tamanhoMax = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Não foi possível ler o ficheiro."));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new window.Image();
      img.onload = () => {
        const escala = Math.min(1, tamanhoMax / Math.max(img.width, img.height));
        const largura = Math.max(1, Math.round(img.width * escala));
        const altura = Math.max(1, Math.round(img.height * escala));

        const canvas = document.createElement("canvas");
        canvas.width = largura;
        canvas.height = altura;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, largura, altura);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function escolherFotoPerfil(): Promise<string | null> {
  if (Platform.OS === "web" && typeof document !== "undefined") {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.style.display = "none";

      let finalizado = false;
      const concluir = (resultado: string | null) => {
        if (finalizado) return;
        finalizado = true;
        if (input.parentNode) input.parentNode.removeChild(input);
        resolve(resultado);
      };

      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) {
          concluir(null);
          return;
        }
        try {
          const uri = await comprimirImagemWeb(file);
          concluir(uri);
        } catch {
          concluir(null);
        }
      };

      input.oncancel = () => concluir(null);

      document.body.appendChild(input);
      input.click();
    });
  }

  // Fallback para Android/iOS nativo
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ImagePicker = require("expo-image-picker");
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permissão necessária",
        "Autorize o acesso à galeria para carregar a sua foto de perfil."
      );
      return null;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      return asset.base64
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;
    }
    return null;
  } catch {
    Alert.alert(
      "Carregar Foto",
      "A seleção de foto pela galeria requer o módulo expo-image-picker no build nativo. Na versão web pode carregar diretamente."
    );
    return null;
  }
}
