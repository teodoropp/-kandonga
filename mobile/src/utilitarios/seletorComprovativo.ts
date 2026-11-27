/**
 * Utilitário multiplataforma (Web / Android / iOS) para seleção e validação de
 * comprovativos de pagamento (Imagem JPG/PNG/WEBP ou documento PDF, máx. 10 MB).
 */
import { Platform, Alert } from "react-native";

export interface ComprovativoSelecionado {
  base64DataUrl: string;
  nomeFicheiro: string;
  mimeType: string;
  tamanhoBytes: number;
}

const TAMANHO_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function lerFicheiroWebComoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Não foi possível ler o ficheiro selecionado."));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

export async function escolherFicheiroComprovativo(): Promise<ComprovativoSelecionado | null> {
  if (Platform.OS === "web" && typeof document !== "undefined") {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/jpeg,image/png,image/webp,application/pdf,.pdf,.jpg,.jpeg,.png,.webp";
      input.style.display = "none";

      let finalizado = false;
      const concluir = (res: ComprovativoSelecionado | null) => {
        if (finalizado) return;
        finalizado = true;
        if (input.parentNode) input.parentNode.removeChild(input);
        resolve(res);
      };

      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) {
          concluir(null);
          return;
        }

        const mimeValido = /^(image\/(jpeg|jpg|png|webp)|application\/pdf)$/i.test(file.type);
        const extValida = /\.(jpg|jpeg|png|webp|pdf)$/i.test(file.name);
        if (!mimeValido && !extValida) {
          window.alert(
            "Formato inválido.\n\nPor favor selecione uma imagem (JPG, PNG, WEBP) ou documento PDF."
          );
          concluir(null);
          return;
        }

        if (file.size > TAMANHO_MAX_BYTES) {
          window.alert(
            "Ficheiro demasiado grande.\n\nO comprovativo deve ter no máximo 10 MB."
          );
          concluir(null);
          return;
        }

        try {
          const dataUrl = await lerFicheiroWebComoDataUrl(file);
          const mimeFinal =
            file.type ||
            (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg");

          concluir({
            base64DataUrl: dataUrl,
            nomeFicheiro: file.name,
            mimeType: mimeFinal,
            tamanhoBytes: file.size,
          });
        } catch {
          concluir(null);
        }
      };

      input.oncancel = () => concluir(null);
      document.body.appendChild(input);
      input.click();
    });
  }

  // Fallback para Android / iOS nativo
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ImagePicker = require("expo-image-picker");
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permissão necessária",
        "Autorize o acesso à galeria para anexar a imagem do comprovativo."
      );
      return null;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
      base64: true,
    });

    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      if (!asset.base64) {
        Alert.alert("Erro", "Não foi possível processar a imagem selecionada.");
        return null;
      }
      const mime = asset.mimeType || "image/jpeg";
      const tamanho = asset.fileSize || Math.round((asset.base64.length * 3) / 4);
      if (tamanho > TAMANHO_MAX_BYTES) {
        Alert.alert("Ficheiro grande", "O comprovativo deve ter no máximo 10 MB.");
        return null;
      }
      return {
        base64DataUrl: `data:${mime};base64,${asset.base64}`,
        nomeFicheiro: asset.fileName || `comprovativo_${Date.now()}.jpg`,
        mimeType: mime,
        tamanhoBytes: tamanho,
      };
    }
    return null;
  } catch {
    Alert.alert(
      "Anexar Comprovativo",
      "A seleção de ficheiros está disponível diretamente na interface web ou com o módulo de galeria num build nativo."
    );
    return null;
  }
}
