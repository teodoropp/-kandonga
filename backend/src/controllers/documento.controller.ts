import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { prisma } from "../database/prisma";

export class DocumentoController {
  static async listByLoja(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { lojaId } = req.params;
      const documentos = await prisma.documentoLoja.findMany({
        where: { lojaId },
        orderBy: { dataCriacao: 'desc' }
      });
      res.json(documentos);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { lojaId } = req.params;
      const { tipo, titulo, numero, emissor, validade, tamanho, dataEmissao, url } = req.body;

      if (!tipo || !titulo) {
        return res.status(400).json({ error: "Campos obrigatórios: tipo, titulo." });
      }

      const documento = await prisma.documentoLoja.create({
        data: {
          lojaId,
          tipo,
          titulo,
          numero,
          emissor,
          validade,
          tamanho,
          dataEmissao,
          url,
          status: "PENDENTE"
        }
      });

      res.status(201).json(documento);
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const documento = await prisma.documentoLoja.update({
        where: { id },
        data: { status }
      });

      res.json(documento);
    } catch (error) {
      next(error);
    }
  }
}
