/**
 * Middleware de Upload Seguro de Comprovativos de Pagamento
 *
 * - Em Node.js tradicional: armazena em diretório PRIVADO fora de /uploads público
 * - Em Cloudflare Workers: utiliza memória (memoryStorage) e grava em KV ou Base64 na Neon BD
 * - Valida extensão (.jpg, .jpeg, .png, .webp, .pdf), mimetype e tamanho (máx. 10 MB)
 * - Valida os magic bytes do ficheiro e calcula o hash SHA-256
 */
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { ehAmbienteCloudflareWorker, obterBindingsWorker } from "../config/runtime.config";

export const COMPROVATIVOS_PRIVADOS_DIR = ehAmbienteCloudflareWorker()
  ? "/tmp/comprovativos"
  : path.resolve(__dirname, "../../uploads_privados/comprovativos");

if (!ehAmbienteCloudflareWorker() && !fs.existsSync(COMPROVATIVOS_PRIVADOS_DIR)) {
  try {
    fs.mkdirSync(COMPROVATIVOS_PRIVADOS_DIR, { recursive: true });
  } catch (err) {
    console.warn("Aviso ao criar diretório privado de comprovativos:", err);
  }
}

const MAX_COMPROVATIVO_BYTES = 10 * 1024 * 1024; // 10 MB

const storage = ehAmbienteCloudflareWorker()
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => {
        if (!fs.existsSync(COMPROVATIVOS_PRIVADOS_DIR)) {
          fs.mkdirSync(COMPROVATIVOS_PRIVADOS_DIR, { recursive: true });
        }
        cb(null, COMPROVATIVOS_PRIVADOS_DIR);
      },
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase() || ".bin";
        const randomId = crypto.randomBytes(12).toString("hex");
        cb(null, `comp-${Date.now()}-${randomId}${ext}`);
      },
    });

export const comprovativoUploadMiddleware = multer({
  storage,
  limits: { fileSize: MAX_COMPROVATIVO_BYTES },
  fileFilter: (_req, file, cb) => {
    const extPermitida = /\.(jpg|jpeg|png|webp|pdf)$/i.test(file.originalname);
    const mimePermitido = /^(image\/(jpeg|jpg|png|webp)|application\/pdf)$/i.test(
      file.mimetype
    );

    if (extPermitida && mimePermitido) {
      return cb(null, true);
    }
    cb(
      new Error(
        "Formato de comprovativo inválido. Envie apenas imagem (JPG, PNG, WEBP) ou documento PDF até 10 MB."
      )
    );
  },
});

/**
 * Valida a assinatura binária (magic bytes) de um buffer para garantir que não é
 * um ficheiro executável ou script disfarçado de imagem/PDF.
 */
export function validarMagicBytesComprovativo(buffer: Buffer, _mimeType: string): boolean {
  if (!buffer || buffer.length < 4) return false;

  // PDF: %PDF (25 50 44 46)
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  ) {
    return true;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true;
  }

  // PNG: 89 50 4E 47
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return true;
  }

  return false;
}

/**
 * Calcula o hash SHA-256 de um buffer para detetar reenvio do mesmo ficheiro.
 */
export function calcularHashFicheiro(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

/**
 * Persiste o buffer do comprovativo em KV (se configurado), Data URL na BD (Workers),
 * ou ficheiro em disco privado (Node.js local).
 */
async function armazenarComprovativoSemDisco(
  buffer: Buffer,
  nomeServidor: string,
  mimeType: string
): Promise<string> {
  const bindings = obterBindingsWorker();
  if (bindings?.KV_COMPROVATIVOS) {
    const chaveKv = `comprovativo:${nomeServidor}`;
    await bindings.KV_COMPROVATIVOS.put(chaveKv, buffer.toString("base64"));
    return `kv:${chaveKv}`;
  }

  // Armazenamento direto seguro em Base64 Data URL na base de dados Neon (100% gratuito, sem R2)
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

/**
 * Processa tanto uploads via multipart/form-data (`req.file`) como uploads via JSON base64
 * (`req.body.ficheiroBase64`), útil para compatibilidade total entre React Native Web e Android/iOS.
 */
export const processarFicheiroComprovativo = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Caso 1: enviado via multipart/form-data (Multer)
    if (req.file) {
      const buffer = req.file.buffer ? req.file.buffer : fs.readFileSync(req.file.path);
      if (!validarMagicBytesComprovativo(buffer, req.file.mimetype)) {
        if (req.file.path) {
          try {
            fs.unlinkSync(req.file.path);
          } catch {}
        }
        return res.status(400).json({
          error:
            "O ficheiro enviado está corrompido ou não corresponde a uma imagem (JPG/PNG/WEBP) ou PDF válido.",
        });
      }

      const ext = path.extname(req.file.originalname).toLowerCase() || ".jpg";
      const randomId = crypto.randomBytes(12).toString("hex");
      const nomeServidor = req.file.filename || `comp-${Date.now()}-${randomId}${ext}`;

      const caminhoPrivado = ehAmbienteCloudflareWorker()
        ? await armazenarComprovativoSemDisco(buffer, nomeServidor, req.file.mimetype)
        : req.file.path;

      (req as any).comprovativoProcessado = {
        nomeOriginal: req.file.originalname,
        nomeServidor,
        caminhoPrivado,
        mimeType: req.file.mimetype,
        tamanhoBytes: req.file.size,
        hashFicheiro: calcularHashFicheiro(buffer),
      };
      return next();
    }

    // Caso 2: enviado como base64 Data URL ou base64 puro no body JSON
    const { ficheiroBase64, nomeFicheiro, mimeType } = req.body || {};
    if (ficheiroBase64 && typeof ficheiroBase64 === "string") {
      let base64Limpo = ficheiroBase64.trim();
      let mimeDetectado = mimeType || "image/jpeg";

      const matchDataUrl = base64Limpo.match(/^data:([^;]+);base64,(.+)$/s);
      if (matchDataUrl) {
        mimeDetectado = matchDataUrl[1];
        base64Limpo = matchDataUrl[2];
      }

      if (!/^(image\/(jpeg|jpg|png|webp)|application\/pdf)$/i.test(mimeDetectado)) {
        return res.status(400).json({
          error:
            "Formato de comprovativo não suportado. São aceites apenas ficheiros JPG, PNG, WEBP ou PDF.",
        });
      }

      const buffer = Buffer.from(base64Limpo, "base64");
      if (buffer.length === 0 || buffer.length > MAX_COMPROVATIVO_BYTES) {
        return res.status(400).json({
          error: "O tamanho do comprovativo excede o limite máximo permitido de 10 MB.",
        });
      }

      if (!validarMagicBytesComprovativo(buffer, mimeDetectado)) {
        return res.status(400).json({
          error:
            "O conteúdo do ficheiro não corresponde a uma imagem (JPG/PNG/WEBP) ou documento PDF válido.",
        });
      }

      const extMap: Record<string, string> = {
        "application/pdf": ".pdf",
        "image/png": ".png",
        "image/webp": ".webp",
        "image/jpeg": ".jpg",
        "image/jpg": ".jpg",
      };
      const ext = extMap[mimeDetectado.toLowerCase()] || ".jpg";
      const randomId = crypto.randomBytes(12).toString("hex");
      const nomeServidor = `comp-${Date.now()}-${randomId}${ext}`;

      let caminhoPrivado: string;
      if (ehAmbienteCloudflareWorker()) {
        caminhoPrivado = await armazenarComprovativoSemDisco(buffer, nomeServidor, mimeDetectado);
      } else {
        caminhoPrivado = path.join(COMPROVATIVOS_PRIVADOS_DIR, nomeServidor);
        fs.writeFileSync(caminhoPrivado, buffer);
      }

      (req as any).comprovativoProcessado = {
        nomeOriginal: nomeFicheiro || `comprovativo${ext}`,
        nomeServidor,
        caminhoPrivado,
        mimeType: mimeDetectado,
        tamanhoBytes: buffer.length,
        hashFicheiro: calcularHashFicheiro(buffer),
      };
      return next();
    }

    return res.status(400).json({
      error: "É obrigatório anexar o comprovativo de pagamento (imagem ou PDF).",
    });
  } catch (error) {
    next(error);
  }
};
