-- Migración V06: Refactorización de tabla tab_employment para soportar fechas separadas y descripción Rich Text

ALTER TABLE tab_employment
DROP COLUMN dates,
DROP COLUMN bullets,
ADD COLUMN start_month VARCHAR(20),
ADD COLUMN start_year VARCHAR(4),
ADD COLUMN end_month VARCHAR(20),
ADD COLUMN end_year VARCHAR(4),
ADD COLUMN is_current BOOLEAN DEFAULT FALSE,
ADD COLUMN description TEXT;
