#!/usr/bin/env bash
# ==============================================================================
# SCRIPT DE BACKUP AUTOMÁTICO COM ROTAÇÃO INTELIGENTE
# Alvo: PostgreSQL 15 + Ficheiros de Upload
# Proteção contra esgotamento do SSD (80 GB SSD RAID 1)
# ==============================================================================

set -euo pipefail

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DATE_DAY=$(date +"%Y-%m-%d")

# Diretórios de armazenamento
BACKUP_BASE_DIR="/var/backups/meustock"
DB_BACKUP_DIR="${BACKUP_BASE_DIR}/db"
UPLOADS_BACKUP_DIR="${BACKUP_BASE_DIR}/uploads"
SOURCE_UPLOADS="/var/www/meustock/uploads"
LOG_FILE="/var/log/meustock/backup.log"

# Configurações do Banco de Dados
CONTAINER_NAME="meustock-postgres"
DB_USER="meustock_admin"
DB_NAME="meustock_db"

# Política de Rotação para Servidor de 80 GB
RETENTION_DAYS=7 # Mantém backups dos últimos 7 dias para preservar espaço em disco
DISK_USAGE_ALERT_PERCENT=85 # Alerta e limpeza se uso do disco exceder 85%

mkdir -p "$DB_BACKUP_DIR" "$UPLOADS_BACKUP_DIR" "$(dirname "$LOG_FILE")"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "=================================================================="
log "💾 Iniciando rotina de backup diário - Meu Stock"
log "=================================================================="

# 1. Verificar espaço em disco antes de prosseguir
DISK_USAGE=$(df -P "$BACKUP_BASE_DIR" | awk 'NR==2 {gsub("%","",$5); print $5}')
log "Espaço em disco atual utilizado: ${DISK_USAGE}%"

if [ "$DISK_USAGE" -ge "$DISK_USAGE_ALERT_PERCENT" ]; then
    log "⚠️ AVISO: Disco acima de ${DISK_USAGE_ALERT_PERCENT}%. Purgando backups mais antigos..."
    find "$DB_BACKUP_DIR" -type f -name "*.sql.gz" -mtime +3 -delete
    find "$UPLOADS_BACKUP_DIR" -type f -name "*.tar.gz" -mtime +3 -delete
fi

# 2. Backup da Base de Dados PostgreSQL (Comprimido com gzip -9)
DB_BACKUP_FILE="${DB_BACKUP_DIR}/db_${DB_NAME}_${TIMESTAMP}.sql.gz"
log "🗄️ Realizando dump do PostgreSQL..."

if docker ps --format '{{.Names}}' | grep -Eq "^${CONTAINER_NAME}\$"; then
    docker exec -t "$CONTAINER_NAME" pg_dump -U "$DB_USER" "$DB_NAME" | gzip -9 > "$DB_BACKUP_FILE"
    DB_SIZE=$(du -h "$DB_BACKUP_FILE" | cut -f1)
    log "✅ Base de dados exportada com sucesso: ${DB_BACKUP_FILE} (${DB_SIZE})"
else
    log "❌ ERRO: Container Docker '${CONTAINER_NAME}' não está em execução!"
    exit 1
fi

# 3. Backup dos Ficheiros de Uploads (Imagens e Documentos)
if [ -d "$SOURCE_UPLOADS" ] && [ "$(ls -A "$SOURCE_UPLOADS" 2>/dev/null)" ]; then
    UPLOADS_BACKUP_FILE="${UPLOADS_BACKUP_DIR}/uploads_${TIMESTAMP}.tar.gz"
    log "📁 Compactando directório de uploads..."
    tar -czf "$UPLOADS_BACKUP_FILE" -C "$SOURCE_UPLOADS" .
    UPLOADS_SIZE=$(du -h "$UPLOADS_BACKUP_FILE" | cut -f1)
    log "✅ Ficheiros de upload compactados com sucesso: ${UPLOADS_BACKUP_FILE} (${UPLOADS_SIZE})"
else
    log "ℹ️ Directório de uploads vazio ou inexistente. Backup de ficheiros ignorado."
fi

# 4. Rotação e Limpeza Automática (Eliminar ficheiros anteriores a RETENTION_DAYS)
log "🧹 Executando rotação: removendo backups com mais de ${RETENTION_DAYS} dias..."
REMOVED_DB=$(find "$DB_BACKUP_DIR" -type f -name "*.sql.gz" -mtime +${RETENTION_DAYS} -print -delete | wc -l)
REMOVED_UPLOADS=$(find "$UPLOADS_BACKUP_DIR" -type f -name "*.tar.gz" -mtime +${RETENTION_DAYS} -print -delete | wc -l)

log "Backups antigos eliminados: ${REMOVED_DB} dumps de DB e ${REMOVED_UPLOADS} arquivos de upload."

# 5. Resumo Final de Espaço
FINAL_DISK_USAGE=$(df -P "$BACKUP_BASE_DIR" | awk 'NR==2 {print $5}')
log "🎉 Backup finalizado com sucesso. Uso final de disco: ${FINAL_DISK_USAGE}"
log "=================================================================="

exit 0
