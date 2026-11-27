import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { prisma } from "../database/prisma";

export class SuporteController {
  static async listAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const tickets = await prisma.pedidoSuporte.findMany({
        orderBy: { dataCriacao: 'desc' }
      });
      res.json(tickets);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { assunto, mensagem, lojaNome, proprietarioNome, telefone, lojaId } = req.body;

      if (!assunto || !mensagem || !lojaNome || !proprietarioNome || !telefone) {
        return res.status(400).json({ error: "Campos obrigatórios: assunto, mensagem, lojaNome, proprietarioNome, telefone." });
      }

      const ticket = await prisma.pedidoSuporte.create({
        data: {
          assunto,
          mensagem,
          lojaNome,
          proprietarioNome,
          telefone,
          lojaId
        }
      });

      res.status(201).json(ticket);
    } catch (error) {
      next(error);
    }
  }

  static async resolve(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const ticket = await prisma.pedidoSuporte.update({
        where: { id },
        data: { status: "RESOLVIDO" }
      });
      res.json(ticket);
    } catch (error) {
      next(error);
    }
  }
}
