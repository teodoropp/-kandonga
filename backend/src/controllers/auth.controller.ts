import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, name, role } = req.body;
      if (!email || !password || !name) {
        return res.status(400).json({ error: "Campos obrigatórios em falta: email, password, name." });
      }

      const user = await AuthService.register({ email, password, name, role });
      res.status(201).json({
        message: "Utilizador criado com sucesso!",
        user
      });
    } catch (error) {
      next(error);
    }
  }

  static async registerStore(req: Request, res: Response, next: NextFunction) {
    try {
      const { nomeLoja, nomeProprietario, telefone, pin, email, palavraPasse } = req.body;
      if (!nomeLoja || !nomeProprietario || !telefone || !pin) {
        return res.status(400).json({ error: "Campos obrigatórios em falta: nomeLoja, nomeProprietario, telefone, pin." });
      }

      if (pin.length !== 6 || !/^\d+$/.test(pin)) {
        return res.status(400).json({ error: "O PIN deve conter exatamente 6 dígitos numéricos." });
      }

      if (!email || !email.includes("@")) {
        return res.status(400).json({ error: "É obrigatório indicar um e-mail válido para poder entrar na aplicação." });
      }

      if (!palavraPasse || palavraPasse.length < 6) {
        return res.status(400).json({ error: "A palavra-passe deve ter pelo menos 6 caracteres." });
      }

      const result = await AuthService.registerStore({ nomeLoja, nomeProprietario, telefone, pin, email, palavraPasse });
      res.status(201).json({
        message: "Loja e utilizador criados com sucesso!",
        ...result
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "E-mail e palavra-passe são obrigatórios." });
      }

      const result = await AuthService.login({ email, password });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  static async adminLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body || {};
      if (!password) {
        return res.status(400).json({ error: "A palavra-passe administrativa é obrigatória." });
      }
      const result = await AuthService.adminLogin({ email, password });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /** Valida o PIN de 6 dígitos (usado depois do Login, quando o PIN local se perdeu). */
  static async verifyPin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Não autenticado." });
      }

      const { pin } = req.body;
      if (!pin) {
        return res.status(400).json({ error: "O PIN é obrigatório." });
      }

      const resultado = await AuthService.verificarPin(req.user.id, pin);
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }

  /** Actualiza o PIN de 6 dígitos do utilizador autenticado. */
  static async updatePin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Não autenticado." });
      }

      const { pinActual, novoPin } = req.body;
      if (!pinActual || !novoPin) {
        return res.status(400).json({ error: "O PIN atual e o novo PIN são obrigatórios." });
      }

      const resultado = await AuthService.actualizarPin(req.user.id, pinActual, novoPin);
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  }

  static async me(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Não autenticado." });
      }
      const profile = await AuthService.getProfile(req.user.id);
      res.json(profile);
    } catch (error) {
      next(error);
    }
  }
}
