/**
 * Migração segura e idempotente das tabelas de Planos, Assinaturas,
 * Métodos de Pagamento, Pedidos de Pagamento, Comprovativos e Histórico.
 * Aplica tanto na Neon Cloud (via HTTPS serverless) como no PostgreSQL Local.
 */
require("dotenv").config();
const dns = require("dns");
const { Pool, neonConfig } = require("@neondatabase/serverless");
const { PrismaClient } = require("@prisma/client");
const ws = require("ws");

dns.setDefaultResultOrder("ipv4first");
neonConfig.webSocketConstructor = ws;
neonConfig.poolQueryViaFetch = true;

const DDL_STATEMENTS = [
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'EstadoAssinatura') THEN
      CREATE TYPE "EstadoAssinatura" AS ENUM ('PENDENTE', 'ATIVA', 'EXPIRADA', 'CANCELADA', 'SUSPENSA');
    END IF;
  END $$;`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'EstadoPagamento') THEN
      CREATE TYPE "EstadoPagamento" AS ENUM ('AGUARDANDO_COMPROVATIVO', 'PENDENTE_VERIFICACAO', 'APROVADO', 'REJEITADO', 'CANCELADO');
    END IF;
  END $$;`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'TipoMetodoPagamento') THEN
      CREATE TYPE "TipoMetodoPagamento" AS ENUM ('MULTICAIXA_EXPRESS', 'TRANSFERENCIA_BANCARIA');
    END IF;
  END $$;`,
  `ALTER TABLE "utilizadores" ADD COLUMN IF NOT EXISTS "loja_trabalhada_id" TEXT;`,
  `ALTER TABLE "lojas" ALTER COLUMN "plano" SET DEFAULT 'GRATIS';`,
  `CREATE TABLE IF NOT EXISTS "planos" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "preco_mensal" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "moeda" TEXT NOT NULL DEFAULT 'Kz',
    "duracao_dias" INTEGER NOT NULL DEFAULT 30,
    "limite_produtos" INTEGER NOT NULL DEFAULT 1000,
    "limite_utilizadores" INTEGER NOT NULL DEFAULT 1,
    "funcionalidades" JSONB NOT NULL,
    "destaque" BOOLEAN NOT NULL DEFAULT false,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "planos_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "planos_codigo_key" ON "planos"("codigo");`,
  `CREATE TABLE IF NOT EXISTS "assinaturas" (
    "id" TEXT NOT NULL,
    "loja_id" TEXT NOT NULL,
    "plano_id" TEXT NOT NULL,
    "estado" "EstadoAssinatura" NOT NULL DEFAULT 'ATIVA',
    "data_inicio" TIMESTAMP(3),
    "data_expiracao" TIMESTAMP(3),
    "proxima_renovacao" TIMESTAMP(3),
    "renovacao_automatica" BOOLEAN NOT NULL DEFAULT false,
    "motivo_suspensao" TEXT,
    "criado_por_admin" TEXT,
    "ultimo_alerta_vencimento_dias" INTEGER,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "assinaturas_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "assinaturas_loja_id_fkey" FOREIGN KEY ("loja_id") REFERENCES "lojas"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "assinaturas_plano_id_fkey" FOREIGN KEY ("plano_id") REFERENCES "planos"("id") ON DELETE RESTRICT ON UPDATE CASCADE
  );`,
  `CREATE INDEX IF NOT EXISTS "assinaturas_loja_id_estado_idx" ON "assinaturas"("loja_id", "estado");`,
  `CREATE INDEX IF NOT EXISTS "assinaturas_data_expiracao_idx" ON "assinaturas"("data_expiracao");`,
  `CREATE TABLE IF NOT EXISTS "metodos_pagamento_config" (
    "id" TEXT NOT NULL,
    "tipo" "TipoMetodoPagamento" NOT NULL,
    "nome_exibicao" TEXT NOT NULL,
    "telefone_express" TEXT,
    "nome_banco" TEXT,
    "nome_titular" TEXT NOT NULL,
    "iban" TEXT,
    "numero_conta" TEXT,
    "instrucoes" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "metodos_pagamento_config_pkey" PRIMARY KEY ("id")
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "metodos_pagamento_config_tipo_key" ON "metodos_pagamento_config"("tipo");`,
  `CREATE TABLE IF NOT EXISTS "pedidos_pagamento" (
    "id" TEXT NOT NULL,
    "referencia" TEXT NOT NULL,
    "loja_id" TEXT NOT NULL,
    "utilizador_id" TEXT NOT NULL,
    "assinatura_id" TEXT NOT NULL,
    "plano_id" TEXT NOT NULL,
    "tipo_pedido" TEXT NOT NULL DEFAULT 'UPGRADE',
    "valor_esperado" DECIMAL(12,2) NOT NULL,
    "metodo_escolhido" "TipoMetodoPagamento" NOT NULL,
    "estado" "EstadoPagamento" NOT NULL DEFAULT 'AGUARDANDO_COMPROVATIVO',
    "motivo_rejeicao" TEXT,
    "admin_responsavel_id" TEXT,
    "admin_responsavel_nome" TEXT,
    "data_decisao" TIMESTAMP(3),
    "data_submissao_comprovativo" TIMESTAMP(3),
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pedidos_pagamento_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "pedidos_pagamento_loja_id_fkey" FOREIGN KEY ("loja_id") REFERENCES "lojas"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pedidos_pagamento_utilizador_id_fkey" FOREIGN KEY ("utilizador_id") REFERENCES "utilizadores"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pedidos_pagamento_assinatura_id_fkey" FOREIGN KEY ("assinatura_id") REFERENCES "assinaturas"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pedidos_pagamento_plano_id_fkey" FOREIGN KEY ("plano_id") REFERENCES "planos"("id") ON DELETE RESTRICT ON UPDATE CASCADE
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "pedidos_pagamento_referencia_key" ON "pedidos_pagamento"("referencia");`,
  `CREATE INDEX IF NOT EXISTS "pedidos_pagamento_loja_id_estado_idx" ON "pedidos_pagamento"("loja_id", "estado");`,
  `CREATE INDEX IF NOT EXISTS "pedidos_pagamento_estado_data_criacao_idx" ON "pedidos_pagamento"("estado", "data_criacao");`,
  `CREATE TABLE IF NOT EXISTS "comprovativos_pagamento" (
    "id" TEXT NOT NULL,
    "pedido_pagamento_id" TEXT NOT NULL,
    "nome_titular_transferencia" TEXT NOT NULL,
    "metodo_pagamento" "TipoMetodoPagamento" NOT NULL,
    "valor_transferido" DECIMAL(12,2) NOT NULL,
    "data_transferencia" TIMESTAMP(3) NOT NULL,
    "referencia_bancaria" TEXT,
    "observacoes" TEXT,
    "nome_ficheiro_original" TEXT NOT NULL,
    "nome_ficheiro_servidor" TEXT NOT NULL,
    "caminho_privado" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "tamanho_bytes" INTEGER NOT NULL,
    "hash_ficheiro" TEXT NOT NULL,
    "data_envio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comprovativos_pagamento_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "comprovativos_pagamento_pedido_pagamento_id_fkey" FOREIGN KEY ("pedido_pagamento_id") REFERENCES "pedidos_pagamento"("id") ON DELETE CASCADE ON UPDATE CASCADE
  );`,
  `CREATE INDEX IF NOT EXISTS "comprovativos_pagamento_pedido_pagamento_id_idx" ON "comprovativos_pagamento"("pedido_pagamento_id");`,
  `CREATE INDEX IF NOT EXISTS "comprovativos_pagamento_hash_ficheiro_idx" ON "comprovativos_pagamento"("hash_ficheiro");`,
  `CREATE TABLE IF NOT EXISTS "historico_assinaturas" (
    "id" TEXT NOT NULL,
    "assinatura_id" TEXT NOT NULL,
    "loja_id" TEXT NOT NULL,
    "plano_anterior_codigo" TEXT,
    "plano_novo_codigo" TEXT NOT NULL,
    "estado_anterior" TEXT,
    "estado_novo" TEXT NOT NULL,
    "acao" TEXT NOT NULL,
    "detalhes" TEXT NOT NULL,
    "autor_nome" TEXT NOT NULL,
    "pedido_pagamento_id" TEXT,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "historico_assinaturas_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "historico_assinaturas_assinatura_id_fkey" FOREIGN KEY ("assinatura_id") REFERENCES "assinaturas"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "historico_assinaturas_loja_id_fkey" FOREIGN KEY ("loja_id") REFERENCES "lojas"("id") ON DELETE CASCADE ON UPDATE CASCADE
  );`,
  `CREATE INDEX IF NOT EXISTS "historico_assinaturas_loja_id_data_criacao_idx" ON "historico_assinaturas"("loja_id", "data_criacao");`,
  `CREATE INDEX IF NOT EXISTS "historico_assinaturas_assinatura_id_idx" ON "historico_assinaturas"("assinatura_id");`
];

async function migrarNeon() {
  if (!process.env.DATABASE_URL) return;
  console.log("🚀 A aplicar migração na NEON CLOUD...");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  for (const sql of DDL_STATEMENTS) {
    await pool.query(sql);
  }
  await pool.end();
  console.log("✅ Migração concluída com sucesso na NEON CLOUD!");
}

async function migrarLocal() {
  if (!process.env.LOCAL_DATABASE_URL) return;
  try {
    console.log("🚀 A aplicar migração no POSTGRESQL LOCAL...");
    const localPrisma = new PrismaClient({
      datasources: { db: { url: process.env.LOCAL_DATABASE_URL } },
    });
    for (const sql of DDL_STATEMENTS) {
      await localPrisma.$executeRawUnsafe(sql);
    }
    await localPrisma.$disconnect();
    console.log("✅ Migração concluída com sucesso no POSTGRESQL LOCAL!");
  } catch (e) {
    console.warn("⚠️ PostgreSQL Local não disponível ou erro menor:", e.message);
  }
}

(async () => {
  try {
    await migrarNeon();
    await migrarLocal();
    process.exit(0);
  } catch (err) {
    console.error("❌ Erro na migração:", err);
    process.exit(1);
  }
})();
