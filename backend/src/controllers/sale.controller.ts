import { Response, NextFunction } from "express";
import { SaleService } from "../services/sale.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export class SaleController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 50;
      const sales = await SaleService.listSales(req.lojaId!, limit);
      res.json(sales);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      // `requireLoja` já garante que existe req.user e req.lojaId.
      const userId = req.user!.id;

      const itens = req.body.itens || req.body.items;
      const metodoPagamento = req.body.metodoPagamento || req.body.paymentType || "DINHEIRO";
      const nomeCliente = req.body.nomeCliente || req.body.customerName;
      const telefoneCliente = req.body.telefoneCliente || req.body.customerPhone;
      const observacoes = req.body.observacoes || req.body.notes;

      if (!itens || !Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({ error: "Itens da venda inválidos ou em falta." });
      }

      const formattedItens = itens.map((it: any) => ({
        produtoId: it.produtoId || it.productId,
        quantidade: Number(it.quantidade || it.quantity)
      }));

      const sale = await SaleService.createSale(userId, req.lojaId!, {
        itens: formattedItens,
        metodoPagamento,
        nomeCliente,
        telefoneCliente,
        observacoes
      });

      res.status(201).json(sale);
    } catch (error) {
      next(error);
    }
  }
}
