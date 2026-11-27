import { Response, NextFunction } from "express";
import { LojaService } from "../services/loja.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export class LojaController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const lojas = await LojaService.listAll();
      res.json(lojas);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const loja = await LojaService.getById(id);
      res.json(loja);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const atualizada = await LojaService.update(id, req.body);
      res.json(atualizada);
    } catch (error) {
      next(error);
    }
  }

  static async toggleBlock(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { motivo } = req.body;
      const adminNome = req.user?.email || "Administrador +Kandonga";
      const atualizada = await LojaService.toggleBlock(id, motivo, adminNome);
      res.json(atualizada);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const adminNome = req.user?.email || "Administrador +Kandonga";
      const resultado = await LojaService.delete(id, adminNome);
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }
}
