import { Request, Response, NextFunction } from "express";
import { MetricasService } from "../services/metricas.service";

export class MetricasController {
  static async getPlatformStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await MetricasService.getPlatformStats();
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }
}
