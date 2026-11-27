import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { prisma } from "../database/prisma";

export class DefinicoesController {
  static async get(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      let definicoes = await prisma.definicoesGlobais.findUnique({
        where: { id: "default" }
      });

      if (!definicoes) {
        definicoes = await prisma.definicoesGlobais.create({
          data: { id: "default" }
        });
      }

      res.json(definicoes);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      
      const definicoes = await prisma.definicoesGlobais.upsert({
        where: { id: "default" },
        update: {
          nomePlataforma: data.nomePlataforma,
          versaoMinimaApp: data.versaoMinimaApp,
          contactoWhatsApp: data.contactoWhatsApp,
          emailSuporte: data.emailSuporte,
          modoManutencao: data.modoManutencao
        },
        create: {
          id: "default",
          nomePlataforma: data.nomePlataforma || "+Kandonga",
          versaoMinimaApp: data.versaoMinimaApp || "1.0.0",
          contactoWhatsApp: data.contactoWhatsApp || "",
          emailSuporte: data.emailSuporte || "",
          modoManutencao: data.modoManutencao || false
        }
      });

      // Registar na auditoria
      await prisma.registoAuditoria.create({
        data: {
          acao: "ALTERACAO DEFINICOES",
          detalhes: "As configurações globais do sistema foram atualizadas.",
          adminNome: "Administrador" // Idealmente extraído do req.user
        }
      });

      res.json(definicoes);
    } catch (error) {
      next(error);
    }
  }
}
