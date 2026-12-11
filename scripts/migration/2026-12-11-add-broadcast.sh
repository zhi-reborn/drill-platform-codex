#!/usr/bin/env bash
# 一键为 drill_instance 增加大屏广播字段：broadcast_enabled / broadcast_content。
# 数据库连接信息默认读取 configs/config.yaml 的 database 段；SQL 为幂等脚本，可重复执行。
#
# 用法（在项目根目录执行）：
#   bash scripts/migration/2026-12-11-add-broadcast.sh [config.yaml 路径]
#
# 可选环境变量覆盖（config 中的账号无 ALTER 权限时，用迁移账号覆盖）：
#   DB_HOST DB_PORT DB_USER DB_PASSWORD DB_NAME

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
CONFIG_FILE="${1:-${CONFIG:-$PROJECT_ROOT/configs/config.yaml}}"
SQL_FILE="$SCRIPT_DIR/2026-12-11-add-broadcast.sql"

trap 'echo "执行失败：请确认 mysql 客户端可用、连接信息正确，且账号具备 ALTER 权限（可用 DB_USER/DB_PASSWORD 环境变量指定迁移账号）"' ERR

[ -f "$CONFIG_FILE" ] || { echo "配置文件不存在: $CONFIG_FILE"; exit 1; }
[ -f "$SQL_FILE" ] || { echo "迁移脚本不存在: $SQL_FILE"; exit 1; }
command -v mysql >/dev/null 2>&1 || { echo "未找到 mysql 客户端，请先安装 MySQL 8 客户端"; exit 1; }

# 提取 database 段内的字段值（去除行内注释与两端引号）
yaml_db() {
  awk -v key="$1" '
    /^[^[:space:]#][^:]*:/ { in_db = ($0 ~ /^database:/) }
    in_db && $0 ~ "^[[:space:]]+" key ":[[:space:]]*" {
      sub(/^[[:space:]]*[^:]*:[[:space:]]*/, "", $0)
      sub(/[[:space:]]+#.*$/, "", $0)
      gsub(/^["'\'']|["'\'']$/, "", $0)
      print $0
      exit
    }
  ' "$CONFIG_FILE"
}

DB_HOST="${DB_HOST:-$(yaml_db host)}"
DB_PORT="${DB_PORT:-$(yaml_db port)}"
DB_USER="${DB_USER:-$(yaml_db user)}"
DB_PASSWORD="${DB_PASSWORD:-$(yaml_db password)}"
DB_NAME="${DB_NAME:-$(yaml_db name)}"
DB_PORT="${DB_PORT:-3306}"

[ -n "$DB_HOST" ] && [ -n "$DB_USER" ] && [ -n "$DB_NAME" ] || {
  echo "未能从 $CONFIG_FILE 解析 database 连接信息"; exit 1
}

echo "目标数据库: $DB_USER@$DB_HOST:$DB_PORT/$DB_NAME"

export MYSQL_PWD="$DB_PASSWORD"
mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" "$DB_NAME" < "$SQL_FILE"

COUNT="$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -N -B "$DB_NAME" -e "
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'drill_instance'
    AND COLUMN_NAME IN ('broadcast_enabled', 'broadcast_content')")"

if [ "$COUNT" = "2" ]; then
  echo "SUCCESS: drill_instance 已包含 broadcast_enabled / broadcast_content 字段"
else
  echo "FAILED: 字段数量异常（$COUNT/2），请检查上方迁移输出"
  exit 1
fi
