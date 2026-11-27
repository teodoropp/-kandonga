#!/bin/bash

# ======================================================
# SCRIPT DE DEPLOY AUTOMÁTICO - EGATE CLOUD
# Aplicação: Meu Stock Backend (api.nomeapp.ao)
# ======================================================

set -e # Abortar script se algum comando falhar

echo "🚀 Iniciando processo de deploy no servidor EGATE CLOUD..."

# Define diretório do projeto
PROJECT_DIR="/var/www/meustock/backend"

if [ -d "$PROJECT_DIR" ]; then
    cd "$PROJECT_DIR"
else
    echo "⚠️ Diretório $PROJECT_DIR não encontrado. Executando no diretório atual."
fi

# 1. Atualizar repositório Git
echo "📥 1. Atualizando código fonte do Git..."
git fetch --all
git reset --hard origin/main

# 2. Instalar dependências e compilar
echo "📦 2. Instalando dependências npm e gerando cliente Prisma..."
npm ci
npx prisma generate

echo "🔨 3. Compilando código TypeScript..."
npm run build

# 4. Executar migrações do banco de dados PostgreSQL
echo "🗄️ 4. Executando migrações da base de dados..."
npx prisma db push

# 5. Reiniciar aplicação sem downtime via PM2 ou Docker
if command -v pm2 &> /dev/null; then
    echo "🔄 5. Recarregando aplicação no PM2 (Zero Downtime)..."
    pm2 reload ecosystem.config.js --env production || pm2 start ecosystem.config.js --env production
    pm2 save
elif command -v docker-compose &> /dev/null; then
    echo "🐳 5. Recarregando serviços Docker Compose..."
    docker-compose down
    docker-compose up -d --build
else
    echo "⚠️ Nem PM2 nem Docker Compose encontrados para relançar o serviço."
fi

# 6. Validar status do Nginx
echo "🌐 6. Recarregando Nginx..."
sudo nginx -t && sudo systemctl reload nginx

echo "✅ Deploy concluído com sucesso no servidor EGATE CLOUD!"
