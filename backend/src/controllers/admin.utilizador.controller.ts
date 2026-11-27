import { Response, NextFunction } from "express";
import { AdminUtilizadorService } from "../services/admin.utilizador.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export class AdminUtilizadorController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const users = await AdminUtilizadorService.listUsers();
      res.json(users);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const user = await AdminUtilizadorService.updateUser(id, req.body);
      res.json(user);
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { novaSenha } = req.body;
      const adminNome = req.user?.email || "Administrador +Kandonga";
      const resultado = await AdminUtilizadorService.resetPassword(id, novaSenha, adminNome);
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }
}
