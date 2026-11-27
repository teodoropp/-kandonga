import { Response, NextFunction } from "express";
import { AIService } from "../services/ai.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export class AIController {
  static async generate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "O campo 'prompt' é obrigatório." });
      }

      const text = await AIService.generateInsight(prompt);
      res.json({ text });
    } catch (error) {
      next(error);
    }
  }
}
