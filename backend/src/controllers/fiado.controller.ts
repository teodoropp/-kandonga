import { Response, NextFunction } from "express";
import { FiadoService } from "../services/fiado.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export class FiadoController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const fiados = await FiadoService.listAll(req.lojaId!);
      res.json(fiados);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { nomeCliente, telefoneCliente, valor, dataVencimento, observacoes } = req.body;
      if (!nomeCliente || valor === undefined || !dataVencimento) {
        return res.status(400).json({ error: "Campos obrigatórios: nomeCliente, valor, dataVencimento." });
      }

      const fiado = await FiadoService.create(req.lojaId!, {
        nomeCliente,
        telefoneCliente,
        valor: Number(valor),
        dataVencimento,
        observacoes
      });

      res.status(201).json(fiado);
    } catch (error) {
      next(error);
    }
  }

  static async liquidar(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { valorPago } = req.body;
      if (valorPago === undefined || Number(valorPago) <= 0) {
        return res.status(400).json({ error: "Informe um valorPago válido superior a 0." });
      }

      const fiado = await FiadoService.liquidar(req.lojaId!, id, Number(valorPago));
      res.json(fiado);
    } catch (error) {
      next(error);
    }
  }
}
