import { Response, NextFunction } from "express";
import { FornecedorService } from "../services/fornecedor.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export class FornecedorController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const fornecedores = await FornecedorService.listAll(req.lojaId!);
      res.json(fornecedores);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { nomeEmpresa, contacto, categoriaFornecida, localizacao, descricao, horarioFuncionamento } = req.body;
      if (!nomeEmpresa || !contacto || !categoriaFornecida || !localizacao) {
        return res.status(400).json({ error: "Campos obrigatórios: nomeEmpresa, contacto, categoriaFornecida, localizacao." });
      }

      const fornecedor = await FornecedorService.create(req.lojaId!, {
        nomeEmpresa,
        contacto,
        categoriaFornecida,
        localizacao,
        descricao,
        horarioFuncionamento
      });

      res.status(201).json(fornecedor);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await FornecedorService.delete(req.lojaId!, id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }
}
