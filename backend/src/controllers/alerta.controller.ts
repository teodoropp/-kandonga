import { Request, Response, NextFunction } from "express";
import { AlertaService } from "../services/alerta.service";

export class AlertaController {
  static async listAll(req: Request, res: Response, next: NextFunction) {
    try {
      const alertas = await AlertaService.listAll();
      res.json(alertas);
    } catch (error) {
      next(error);
    }
  }

  static async listActive(req: Request, res: Response, next: NextFunction) {
    try {
      const alertas = await AlertaService.listActive();
      res.json(alertas);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { titulo, mensagem, tipo, lojaId } = req.body;
      if (!titulo || !mensagem) {
        return res.status(400).json({ error: "Campos obrigatórios: titulo, mensagem." });
      }

      const alerta = await AlertaService.create({ titulo, mensagem, tipo, lojaId });
      res.status(201).json(alerta);
    } catch (error) {
      next(error);
    }
  }

  static async toggleActive(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const alerta = await AlertaService.toggleActive(id);
      res.json(alerta);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const resultado = await AlertaService.delete(id);
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }
}
