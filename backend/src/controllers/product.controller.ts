import { Response, NextFunction } from "express";
import { ProductService } from "../services/product.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export class ProductController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const produtos = await ProductService.listAll(req.lojaId!);
      res.json(produtos);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const produto = await ProductService.getById(req.lojaId!, id);
      res.json(produto);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const nome = req.body.nome || req.body.name;
      const categoria = req.body.categoria || req.body.category;
      const precoVenda = req.body.precoVenda !== undefined ? req.body.precoVenda : req.body.price;
      const precoCusto = req.body.precoCusto !== undefined ? req.body.precoCusto : req.body.cost;
      const codigoBarras = req.body.codigoBarras || req.body.barcode;
      const descricao = req.body.descricao || req.body.description;
      const limiteMinimoStock = req.body.limiteMinimoStock || req.body.minStock;
      const unidade = req.body.unidade || req.body.unit;
      const quantidadeStock = req.body.quantidadeStock !== undefined ? req.body.quantidadeStock : req.body.initialStock;
      const imagemUri = req.body.imagemUri || req.body.image;

      if (!nome || !categoria || precoVenda === undefined || precoCusto === undefined) {
        return res.status(400).json({ error: "Campos obrigatórios: nome, categoria, precoVenda, precoCusto." });
      }

      const produto = await ProductService.create(req.lojaId!, {
        nome,
        categoria,
        precoVenda: Number(precoVenda),
        precoCusto: Number(precoCusto),
        codigoBarras,
        descricao,
        limiteMinimoStock: limiteMinimoStock ? Number(limiteMinimoStock) : undefined,
        unidade,
        quantidadeStock: quantidadeStock ? Number(quantidadeStock) : 0,
        imagemUri
      });

      res.status(201).json(produto);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const produto = await ProductService.update(req.lojaId!, id, req.body);
      res.json(produto);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await ProductService.delete(req.lojaId!, id);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  static async adjustStock(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const quantidade = req.body.quantidade || req.body.quantity;
      const tipo = req.body.tipo || req.body.type;
      const motivo = req.body.motivo || req.body.reason;

      const normalizedType = (tipo === "IN" || tipo === "ENTRADA") ? "ENTRADA" : "SAIDA";

      if (!quantidade) {
        return res.status(400).json({ error: "Informe quantidade e tipo ('ENTRADA' ou 'SAIDA')." });
      }

      const movimento = await ProductService.updateStock(req.lojaId!, id, Number(quantidade), normalizedType, motivo);
      res.status(201).json(movimento);
    } catch (error) {
      next(error);
    }
  }
}
