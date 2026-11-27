import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { prisma } from "../database/prisma";

export class BackupController {
  static async listAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const backups = await prisma.registoBackup.findMany({
        orderBy: { dataCriacao: 'desc' }
      });
      res.json(backups);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      // Simulação do backup real. Aqui criaríamos um dump da bd.
      // Neste mock backend, registamos apenas o evento.
      const backupData = req.body;
      
      const tamanhoSimulado = backupData.tamanhoBytes || Math.floor(Math.random() * 5000000) + 1000000; // 1MB - 6MB

      const backup = await prisma.registoBackup.create({
        data: {
          nomeFicheiro: backupData.nomeFicheiro || `kandonga_backup_${new Date().toISOString().split('T')[0]}.json`,
          tamanhoBytes: tamanhoSimulado,
          adminResponsavel: backupData.adminResponsavel || "Sistema",
          url: backupData.url || ""
        }
      });

      // Também registamos na auditoria
      await prisma.registoAuditoria.create({
        data: {
          acao: "GERACAO BACKUP",
          detalhes: `Cópia de segurança manual iniciada. Ficheiro: ${backup.nomeFicheiro}`,
          adminNome: backup.adminResponsavel
        }
      });

      res.status(201).json(backup);
    } catch (error) {
      next(error);
    }
  }
}
