#!/usr/bin/env bash
# ==============================================================================
# SCRIPT DE PROVISIONAMENTO INICIAL - UBUNTU SERVER 22.04 LTS
# Arquitetura: Intel® Xeon® Gold CX33 (4 vCPU / 8 GB RAM / 80 GB SSD RAID 1)
# Aplicação: Meu Stock Mobile Backend
# ==============================================================================

set -euo pipefail

# Cores para feedback visual
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[OK]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[AVISO]${NC} $1"; }
log_error() { echo -e "${RED}[ERRO]${NC} $1"; }

# 1. Verificar privilégios de superutilizador
if [ "$EUID" -ne 0 ]; then
    log_error "Este script deve ser executado como root ou com sudo."
    exit 1
fi

log_info "Iniciando provisionamento do servidor Ubuntu 22.04 LTS..."

# 2. Atualizar repositórios e pacotes do sistema
log_info "Atualizando pacotes do sistema operativo..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y

# 3. Instalar utilitários essenciais
log_info "Instalando utilitários essenciais (curl, git, ufw, fail2ban, htop)..."
apt-get install -y \
    ca-certificates \
    curl \
    gnupg \
    lsb-release \
    git \
    ufw \
    fail2ban \
    htop \
    unzip \
    tar \
    gzip

# 4. Instalar Docker CE e Docker Compose Plugin (Repositório Oficial)
log_info "Configurando repositório oficial do Docker..."
install -m 0755 -d /etc/apt/keyrings
if [ ! -f /etc/apt/keyrings/docker.gpg ]; then
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    chmod a+r /etc/apt/keyrings/docker.gpg
fi

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update -y
log_info "Instalando Docker Engine, CLI, Containerd e Docker Compose Plugin..."
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

systemctl enable docker
systemctl start docker
log_success "Docker e Docker Compose instalados com sucesso ($(docker --version))."

# 5. Instalar Nginx e Certbot (Let's Encrypt)
log_info "Instalando Nginx e Certbot com módulo Nginx..."
apt-get install -y nginx certbot python3-certbot-nginx

systemctl enable nginx
systemctl start nginx
log_success "Nginx e Certbot instalados com sucesso."

# 6. Configurar Firewall UFW (Segurança Rígida: Portas 22, 80 e 443)
log_info "Configurando regras do Firewall UFW..."
ufw --force reset
ufw default deny incoming
ufw default allow outgoing

# Permitir apenas SSH, HTTP e HTTPS
ufw allow 22/tcp comment 'Acesso SSH Seguro'
ufw allow 80/tcp comment 'Nginx HTTP / Certbot'
ufw allow 443/tcp comment 'Nginx HTTPS SSL'

# Habilitar firewall sem interrupção de conexão SSH
ufw --force enable
log_success "Firewall UFW ativo e configurado: Apenas portas 22, 80 e 443 abertas."

# 7. Otimizações de Kernel para 8 GB RAM e Armazenamento SSD
log_info "Aplicando otimizações de performance no Kernel (sysctl)..."
cat << 'EOF' > /etc/sysctl.d/99-meustock-performance.conf
# Otimização de Memória Virtual para 8 GB RAM
vm.swappiness = 10
vm.dirty_ratio = 15
vm.dirty_background_ratio = 5

# Otimização de Conexões de Rede para Tráfego Mobile
net.core.somaxconn = 4096
net.ipv4.tcp_max_syn_backlog = 4096
net.ipv4.ip_local_port_range = 1024 65535
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_fin_timeout = 15
EOF

sysctl --system > /dev/null 2>&1 || true
log_success "Parâmetros do Kernel ajustados."

# 8. Criar estrutura de diretórios do projeto e permissões
log_info "Criando diretórios de uploads, logs e backups..."
mkdir -p /var/www/meustock/uploads
mkdir -p /var/log/meustock
mkdir -p /var/backups/meustock/db
mkdir -p /var/backups/meustock/uploads

chown -R www-data:www-data /var/www/meustock/uploads
chmod -R 775 /var/www/meustock/uploads

log_success "Diretórios criados:"
log_success "  - Uploads: /var/www/meustock/uploads"
log_success "  - Backups: /var/backups/meustock"
log_success "  - Logs:    /var/log/meustock"

echo -e "
${GREEN}==============================================================================${NC}
${GREEN}🎉 SERVIDOR CONFIGURADO COM SUCESSO!${NC}
${GREEN}==============================================================================${NC}
Resumo da Instalação:
  - Sistema Operativo: Ubuntu 22.04 LTS
  - Docker: Ativo e habilitado na inicialização
  - Nginx: Ativo e pronto para receber o VirtualHost
  - Firewall: Ativo (Portas 22, 80, 443 abertas)
  - Certbot: Pronto para emissão SSL gratuita

Próximo passo: Clonar o código da aplicação e executar o docker-compose.
"
