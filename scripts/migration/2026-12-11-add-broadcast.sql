-- Migration: add drill broadcast columns.
-- 为 drill_instance 增加大屏广播开关与内容字段（监控页"大屏广播"控制条 + 大屏滚动播报）。
-- 幂等脚本：列已存在时自动跳过，可重复执行。

SET @schema := DATABASE();

-- Add broadcast_enabled column if missing.
SET @sql := (
    SELECT IF(COUNT(*) = 0,
        'ALTER TABLE `drill_instance` ADD COLUMN `broadcast_enabled` TINYINT(1) NOT NULL DEFAULT 0 COMMENT ''大屏广播开关''',
        'SELECT 1'
    )
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = @schema
      AND TABLE_NAME = 'drill_instance'
      AND COLUMN_NAME = 'broadcast_enabled'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add broadcast_content column if missing.
SET @sql := (
    SELECT IF(COUNT(*) = 0,
        'ALTER TABLE `drill_instance` ADD COLUMN `broadcast_content` VARCHAR(512) NOT NULL DEFAULT '''' COMMENT ''大屏广播内容''',
        'SELECT 1'
    )
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = @schema
      AND TABLE_NAME = 'drill_instance'
      AND COLUMN_NAME = 'broadcast_content'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
