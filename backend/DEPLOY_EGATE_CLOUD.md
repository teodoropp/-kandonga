# 🚀 Guia de Implantação e Deploy na EGATE CLOUD

Este guia fornece o passo a passo completo para configurar, compilar e publicar a infraestrutura do **Meu Stock** no servidor **EGATE CLOUD** (Ubuntu 22.04 / 24.04 LTS).

---

## 🏛️ 1. Arquitetura em Produção

```
[Mobile iOS / Android] 
           │
     HTTPS │ api.nomeapp.ao
           ▼
[Servidor EGATE CLOUD]
  ├── Nginx Reverse Proxy (Porta 80/443 + SSL Certbot)
  │     ├── /uploads/  -> /var/www/meustock/uploads
  │     └── /          -> Proxy Pass http://127.0.0.1:3000
  ├── Node.js / Express API (Porta 3000, PM2 Cluster / Docker)
  ├── PostgreSQL 15 (Porta 5432)
  └── Redis 7 (Porta 6379, Cache & Filas)
```

---

## 📋 2. Pré-Requisitos no Servidor EGATE CLOUD

Aceda ao servidor via SSH:
```bash
ssh root@seu-ip-egate-cloud
```

Atualize os pacotes do sistema:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx certbot python3-certbot-nginx ufw
```

### Instalação do Docker e Docker Compose:
```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
sudo apt install -y docker-compose-plugin
```

### (Opcional) Instalação do Node.js 20 e PM2 para execução nativa:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

---

## 📂 3. Clonar e Configurar o Projeto

1. Crie o diretório da aplicação:
```bash
sudo mkdir -p /var/www/meustock
sudo chown -R $USER:$USER /var/www/meustock
cd /var/www/meustock
```

2. Clone o repositório ou extraia o pacote ZIP:
```bash
git clone <URL_DO_SEU_REPOSITORIO> .
cd backend
```

3. Crie o ficheiro de variáveis de ambiente:
```bash
cp .env.example .env
nano .env
```
> Configure no `.env`:
> - `PORT=3000`
> - `NODE_ENV=production`
> - `DATABASE_URL="postgresql://meustock_admin:SenhaForteEgate2026@127.0.0.1:5432/meustock_db?schema=public"`
> - `JWT_SECRET="sua-chave-secreta-longa-e-segura"`
> - `API_BASE_URL="https://api.nomeapp.ao"`

---

## 🐳 4. Opção A: Deploy com Docker Compose (Recomendado)

O Docker Compose sobe a API Node.js, o banco de dados PostgreSQL e o cache Redis de forma isolada e pronta para produção:

```bash
# 1. Subir os serviços em segundo plano
docker compose up -d --build

# 2. Verificar os containers em execução
docker compose ps

# 3. Aplicar as migrações do banco de dados dentro do container da API
docker compose exec api npx prisma db push
```

---

## ⚡ 5. Opção B: Deploy Nativo com PM2 Cluster

Caso prefira rodar Node.js diretamente no servidor:

```bash
cd /var/www/meustock/backend

# 1. Instalar dependências e compilar
npm ci
npx prisma generate
npm run build
npx prisma db push

# 2. Iniciar processo em cluster com PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

---

## 🌐 6. Configuração do Nginx e SSL (Certbot)

1. Copie a configuração do Virtual Host:
```bash
sudo cp nginx/api.nomeapp.ao.conf /etc/nginx/sites-available/api.nomeapp.ao.conf
sudo ln -s /etc/nginx/sites-available/api.nomeapp.ao.conf /etc/nginx/sites-enabled/
```

2. Crie os diretórios de uploads e logs:
```bash
sudo mkdir -p /var/www/meustock/uploads
sudo mkdir -p /var/log/meustock
sudo chown -R www-data:www-data /var/www/meustock/uploads
sudo chmod -R 755 /var/www/meustock/uploads
```

3. Obtenha o certificado SSL gratuito Let's Encrypt:
```bash
sudo certbot --nginx -d api.nomeapp.ao
```

4. Teste e recarregue o Nginx:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

## 💾 7. Backups Automatizados da Base de Dados

1. Dê permissão de execução ao script de backup:
```bash
chmod +x /var/www/meustock/backend/scripts/backup.sh
```

2. Agende o CronJob para rodar todos os dias às 03:00 da manhã:
```bash
crontab -e
```
Adicione a seguinte linha no final do ficheiro:
```cron
0 3 * * * /var/www/meustock/backend/scripts/backup.sh >> /var/log/meustock/backup.log 2>&1
```

---

## 🏥 8. Verificação de Saúde e Monitorização

- **Health Check da API**:
```bash
curl https://api.nomeapp.ao/health
# Resposta esperada: {"status":"OK","service":"Meu Stock API / EGATE CLOUD",...}
```

- **Logs em Tempo Real**:
```bash
# Docker:
docker compose logs -f api

# PM2:
pm2 logs meustock-api
```
