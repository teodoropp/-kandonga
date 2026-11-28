# +Kandonga / Meu Stock API — Cloudflare Workers + Neon PostgreSQL

API oficial da plataforma **+Kandonga (Meu Stock)** adaptada para execução em **Cloudflare Workers** (plano gratuito), preservando todos os endpoints, contratos JSON e compatibilidade total com a aplicação Android publicada na Google Play Store e com o Painel Administrativo Web.

---

## 1. Arquitetura Final

- **Runtime:** Cloudflare Workers (`src/worker.ts`) com **Hono** (`src/app.ts`) e ponte de compatibilidade (`src/utils/honoExpressBridge.ts`), preservando integralmente todos os *controllers*, *services* e *middlewares* originais.
- **Desenvolvimento Local Alternativo (Node.js):** `src/server.ts` com `@hono/node-server` na porta `5000`.
- **Base de Dados:** PostgreSQL hospedado na **Neon Cloud** via `@neondatabase/serverless` (`poolQueryViaFetch = true` em HTTPS) e suporte opcional nativo a **Cloudflare Hyperdrive** (`env.HYPERDRIVE`).
- **Armazenamento de Comprovativos:** Sem dependência de disco (`fs` / `multer.diskStorage`); em Workers os comprovativos validados (*magic bytes* + SHA-256) são guardados de forma segura em Data URL Base64 na Neon ou em **Cloudflare KV** (`KV_COMPROVATIVOS`).
- **Segurança & Observabilidade:** JWT (`jsonwebtoken`), cabeçalhos de segurança, CORS configurável, proteção contra exposição de credenciais e *Workers Logs + Traces* ativados.

---

## 2. Como Executar Localmente

### Modo Cloudflare Workers (Recomendado — simula exatamente o ambiente de produção)
1. Crie o ficheiro `backend/.dev.vars` (já ignorado pelo `.gitignore`) com os seus segredos locais:
   ```env
   DATABASE_URL="postgresql://..."
   JWT_SECRET="sua-chave-secreta"
   GEMINI_API_KEY=""
   ```
2. Gere o Prisma Client e inicie o servidor local do Worker:
   ```bash
   cd backend
   npm install
   npx prisma generate
   npm run worker:dev
   ```
   O Worker ficará disponível em `http://127.0.0.1:8787`.

### Modo Node.js Tradicional
```bash
cd backend
npm run dev
```
O servidor Node ficará disponível em `http://localhost:5000`.

---

## 3. Como Configurar o Wrangler

O ficheiro [wrangler.jsonc](./wrangler.jsonc) já está configurado com:
- `name`: `kandonga-api`
- `main`: `src/worker.ts`
- `compatibility_flags`: `["nodejs_compat"]`
- `observability`: logs e traces ativados.

Para autenticar o Wrangler na sua conta Cloudflare:
```bash
cd backend
npx wrangler login
npx wrangler whoami
```

---

## 4. Como Configurar o Cloudflare Hyperdrive (Opcional)

O Hyperdrive acelera ligações TCP à PostgreSQL através de *connection pooling* na rede edge da Cloudflare:

1. Crie a configuração Hyperdrive apontando para a sua Neon PostgreSQL:
   ```bash
   npx wrangler hyperdrive create kandonga-neon-db --connection-string="postgresql://USER:PASS@HOST/neondb?sslmode=require"
   ```
2. Copie o `id` devolvido e descomente o bloco `"hyperdrive"` no ficheiro `backend/wrangler.jsonc`:
   ```jsonc
   "hyperdrive": [
     {
       "binding": "HYPERDRIVE",
       "id": "SEU_HYPERDRIVE_ID"
     }
   ]
   ```
3. Atualize os tipos TypeScript do Worker:
   ```bash
   npm run worker:types
   ```

> **Nota:** Sem Hyperdrive configurado, o Worker liga-se diretamente à Neon via HTTPS (`@neondatabase/serverless`), também de forma estável e gratuita.

---

## 5. Como Configurar os Secrets (Produção)

Nunca coloque credenciais no código ou no GitHub. Configure os segredos diretamente na Cloudflare:

```bash
cd backend
npx wrangler secret put DATABASE_URL
npx wrangler secret put JWT_SECRET
npx wrangler secret put GEMINI_API_KEY
```

Se definir um domínio personalizado ou origem específica do painel web, pode também ajustar `ALLOWED_ORIGINS` e `API_BASE_URL` no painel da Cloudflare (**Workers & Pages -> kandonga-api -> Settings -> Variables and Secrets**).

---

## 6. Como Publicar

### Publicação Manual via CLI
```bash
cd backend
npm run prisma:generate
npm run worker:dry-run   # Verifica o tamanho do bundle antes do deploy
npm run worker:deploy
```

### Publicação Automática pelo GitHub
1. **Via Cloudflare Workers Builds (Nativo no Painel Cloudflare):**
   - Ligue o repositório `teodoropp/-kandonga` no painel **Workers & Pages**.
   - Defina o diretório raiz (*Root directory*) como **`backend`**.
   - Comando de build: `npm ci && npx prisma generate`
   - Comando de deploy: `npx wrangler deploy`
2. **Via GitHub Actions (`.github/workflows/deploy-worker.yml`):**
   - Adicione `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` nos *Secrets* do repositório GitHub (`Settings -> Secrets and variables -> Actions`).

---

## 7. Como Consultar os Logs

Para acompanhar logs em tempo real do Worker publicado:
```bash
cd backend
npx wrangler tail
```
Também pode consultar métricas, erros e traces no painel da Cloudflare em **Workers & Pages -> kandonga-api -> Observability / Logs**.

---

## 8. Como Atualizar e Reverter uma Publicação

- **Atualizar a API:** Faça `git push` para a branch `main` (deploy automático) ou execute `npm run worker:deploy` na pasta `backend/`.
- **Reverter para uma versão anterior (Rollback):**
  ```bash
  cd backend
  npx wrangler deployments list
  npx wrangler rollback
  ```

---

## 9. Como Verificar o Estado da API (`/health`)

- **Estado rápido:** `GET https://<sua-url>/health`
- **Estado detalhado (inclui estado da ligação à base de dados):** `GET https://<sua-url>/api/health`

Exemplo de resposta esperada:
```json
{
  "status": "HEALTHY",
  "version": "1.0.0",
  "service": "Meu Stock API / +Kandonga",
  "runtime": "Cloudflare Workers",
  "database": "NEON_CLOUD",
  "databaseConfigured": true
}
```

---

## 10. Limitações do Plano Gratuito (Cloudflare Workers Free)

- **Requisições:** até **100.000 pedidos/dia** (reset diário UTC).
- **Tempo de CPU:** até **10 ms de CPU por invocação** (o tempo de espera de rede da base de dados Neon não conta como tempo de CPU).
- **Tamanho do Bundle:** máximo **3 MB comprimido (gzip)** — o bundle atual da API é **~1.15 MB gzip**, dentro da margem segura.
- **Armazenamento:** sem disco persistente local; uploads de comprovativos usam Neon PostgreSQL / Cloudflare KV.
