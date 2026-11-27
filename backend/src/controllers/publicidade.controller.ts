import { Request, Response, NextFunction } from "express";
import { PublicidadeService } from "../services/publicidade.service";

export class PublicidadeController {
  static async listAll(req: Request, res: Response, next: NextFunction) {
    try {
      const banners = await PublicidadeService.listAll();
      res.json(banners);
    } catch (error) {
      next(error);
    }
  }

  static async listActive(req: Request, res: Response, next: NextFunction) {
    try {
      const banners = await PublicidadeService.listActive();
      res.json(banners);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { titulo, subtitulo, imagemUrl } = req.body;
      if (!titulo || !subtitulo || !imagemUrl) {
        return res.status(400).json({ error: "Campos obrigatórios: titulo, subtitulo, imagemUrl." });
      }

      const banner = await PublicidadeService.create(req.body);
      res.status(201).json(banner);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const banner = await PublicidadeService.update(id, req.body);
      res.json(banner);
    } catch (error) {
      next(error);
    }
  }

  static async toggleActive(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const banner = await PublicidadeService.toggleActive(id);
      res.json(banner);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const resultado = await PublicidadeService.delete(id);
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }
}
