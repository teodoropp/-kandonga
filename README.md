# 🚀 Guia de Operação e Deploy em Produção (VPS Cloud)

Este documento contém o passo a passo exato para provisionar, implantar e manter o backend do **Meu Stock** no servidor de produção dedicado para o aplicativo publicado na **Google Play Store**.

---

## 🔐 Autenticação: Login (email + palavra-passe) e PIN de 6 dígitos

O fluxo de acesso do app móvel tem **duas etapas distintas**:

1. **Login (uma só vez)** — `email` + `palavra-passe`. É o que permite recuperar o acesso
   depois de desinstalar e reinstalar a app.
2. **PIN de 6 dígitos (sempre)** — pedido em todos os arranques seguintes, guardado de forma
   encriptada no dispositivo e validado localmente (sem rede).

> ⚠️ **Migração obrigatória no servidor:** foi adicionada a coluna `pin_hash` à tabela
> `utilizadores`. Sem ela, a validação do PIN no servidor falha.
> ```bash
> cd /var/www/meustock/backend
> docker compose exec api npx prisma generate
> docker compose exec api npx prisma db push
> ```

### Endpoints de autenticação

| Método | Rota | Autenticado | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/registar-loja` | não | Cria a loja + utilizador. Exige `nomeLoja`, `nomeProprietario`, `telefone`, `pin` (6 dígitos), `email` e `palavraPasse` (mín. 6 chars). Devolve `token`. |
| `POST` | `/api/auth/login` | não | Autentica com `email` + `password`. Token válido por **30 dias**. |
| `POST` | `/api/auth/verificar-pin` | **sim** | Valida o PIN de 6 dígitos contra o `pin_hash` do servidor. Usado depois de um login em que o PIN local se perdeu. |
| `PUT` | `/api/auth/pin` | **sim** | Altera o PIN (`pinActual` + `novoPin`). |
| `GET` | `/api/auth/me` | **sim** | Perfil do utilizador autenticado. |

### Notas de segurança

- A palavra-passe e o PIN são guardados **encriptados com bcrypt** (custo 10) — nunca em texto simples.
- Erros de autenticação devolvem **HTTP 401/409** com mensagem em português, para que o app
  possa apresentá-la directamente ao utilizador.
- `/verificar-pin` e `/pin` usam um rate-limit próprio (`pinLimiter`: 30 tentativas / 15 min),
  mais tolerante que o das rotas de login, porque o PIN é digitado manualmente.

---

### 🖥️ Especificações do Servidor Alvo
- **Processador:** Intel® Xeon® Gold CX33 (4 vCPU dedicadas)
- **Memória RAM:** 8 GB
- **Armazenamento:** 80 GB SSD RAID 1
- **Sistema Operativo:** Ubuntu Server 22.04 LTS
- **Domínio da API:** `api.nomeapp.ao`

---

## 📋 Arquitetura de Produção e Alocação de Recursos

| Serviço | Tecnologia | Alocação de Memória RAM | CPUs Máx | Função |
| :--- | :--- | :--- | :--- | :--- |
| **API Backend** | Node.js 20 / Express / TS | **3.0 GB RAM** (`--max-old-space-size=2560`) | 3.0 vCPU | API REST e regras de negócio |
| **Base de Dados** | PostgreSQL 15 Alpine | **3.0 GB RAM** (Buffers otimizados) | 2.0 vCPU | Armazenamento relacional e transações |
| **Cache & Filas** | Redis 7 Alpine | **512 MB RAM** (`allkeys-lru`) | 1.0 vCPU | Cache de consultas e sessões |
| **Reverse Proxy** | Nginx + Certbot | **~500 MB RAM** | 4.0 vCPU | SSL, compressão HTTP/2 e Anti-DDoS |
| **Sistema / Kernel** | Ubuntu 22.04 | **~1.0 GB RAM** | - | SO, buffers de I/O e tarefas cron |

---

## 🛠️ Passo a Passo de Instalação no Terminal

### Passo 1: Acessar o Servidor via SSH
No seu terminal local, execute:
```bash
ssh root@SEU_IP_DO_SERVIDOR
```

---

### Passo 2: Clonar o Código-Fonte no Servidor
Crie o diretório da aplicação e clone o repositório do projeto:
```bash
mkdir -p /var/www/meustock
cd /var/www/meustock
git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git .
```

---

### Passo 3: Executar o Provisionamento Automático (setup.sh)
Dê permissão de execução e execute o script de instalação que configura Docker, Nginx, Certbot e Firewall:
```bash
chmod +x backend/scripts/setup.sh
sudo bash backend/scripts/setup.sh
```

---

### Passo 4: Configurar as Variáveis de Ambiente de Produção
Navegue para a pasta do backend e copie o ficheiro de exemplo:
```bash
cd /var/www/meustock/backend
cp .env.example .env
nano .env
```
> **Valide os valores no `.env`**:
> - `NODE_ENV=production`
> - `PORT=3000`
> - `API_BASE_URL=https://api.nomeapp.ao`
> - `DATABASE_URL=postgresql://meustock_admin:StrongPasswordKandonga2026@database:5432/meustock_db?schema=public`
> - `JWT_SECRET=defina-uma-chave-longa-e-segura-aqui`

---

### Passo 5: Iniciar os Serviços com Docker Compose
Suba os containers em segundo plano e aplique as migrações da base de dados:
```bash
# 1. Compilar as imagens e iniciar os containers
docker compose up -d --build

# 2. Verificar se todos os 3 containers estão saudáveis (healthy)
docker compose ps

# 3. Criar as tabelas no PostgreSQL via Prisma
docker compose exec api npx prisma db push
```

> ⚠️ **Importante:** o `prisma db push` **deve** ser executado depois de cada alteração ao
> `schema.prisma` — por exemplo, ao aplicar a migração de `pin_hash` descrita na secção
> "Autenticação" acima. Sem o `db push`, a API sobe mas os endpoints de PIN devolvem erro.

---

### Passo 6: Configurar o Nginx e o Certificado SSL Gratuito
Copie a configuração do Virtual Host otimizada e ative o site:
```bash
# 1. Copiar configuração do Nginx
sudo cp /var/www/meustock/backend/nginx/conf.d/app.conf /etc/nginx/sites-available/api.nomeapp.ao.conf
sudo ln -sf /etc/nginx/sites-available/api.nomeapp.ao.conf /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# 2. Testar a sintaxe do Nginx
sudo nginx -t

# 3. Emitir certificado SSL via Certbot (Let's Encrypt)
sudo certbot --nginx -d api.nomeapp.ao

# 4. Recarregar o Nginx
sudo systemctl reload nginx
```

---

### Passo 7: Agendar o Backup Diário Automático no Cron
Configure o script de backup para rodar todas as noites às 03:00 da manhã com rotação automática de 7 dias:
```bash
chmod +x /var/www/meustock/backend/scripts/backup.sh

# Adicionar a tarefa no cron do sistema
(crontab -l 2>/dev/null; echo "0 3 * * * /var/www/meustock/backend/scripts/backup.sh >> /var/log/meustock/backup.log 2>&1") | crontab -
```

---

## 🔍 Comandos Úteis de Monitorização e Diagnóstico

- **Testar integridade da API via terminal**:
  ```bash
  curl -I https://api.nomeapp.ao/health
  # Resposta esperada: HTTP/2 200 OK
  ```

- **Verificar logs da API em tempo real**:
  ```bash
  cd /var/www/meustock/backend
  docker compose logs -f api
  ```

- **Verificar consumo de CPU e RAM dos containers em tempo real**:
  ```bash
  docker stats
  ```

- **Reiniciar os serviços sem downtime**:
  ```bash
  cd /var/www/meustock/backend
  docker compose restart api
  ```

- **Executar backup manual imediato**:
  ```bash
  sudo /var/www/meustock/backend/scripts/backup.sh
  ```
