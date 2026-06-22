-- Migración V02: Ajustes para sincronizar el estado del Frontend con la Base de Datos

-- 1. Agregar campos a tab_cv_draft
ALTER TABLE tab_cv_draft
ADD COLUMN header_name VARCHAR(255),
ADD COLUMN header_title VARCHAR(255),
ADD COLUMN header_email VARCHAR(255),
ADD COLUMN header_phone VARCHAR(50),
ADD COLUMN header_linkedin VARCHAR(255),
ADD COLUMN header_location VARCHAR(255),
ADD COLUMN header_photo_url VARCHAR(500),
ADD COLUMN summary TEXT,
ADD COLUMN skills_languages TEXT,
ADD COLUMN skills_databases TEXT,
ADD COLUMN skills_technologies TEXT,
ADD COLUMN skills_testing TEXT,
ADD COLUMN skills_tools TEXT;

-- 2. Ajustar tab_employment
ALTER TABLE tab_employment
DROP COLUMN start_date,
DROP COLUMN end_date,
DROP COLUMN description,
ADD COLUMN dates VARCHAR(255),
ADD COLUMN bullets TEXT,
ADD COLUMN tags TEXT;

-- 3. Ajustar tab_academic_formation
ALTER TABLE tab_academic_formation
DROP COLUMN start_date,
DROP COLUMN end_date,
ADD COLUMN note TEXT;

-- 4. Ajustar tab_language
ALTER TABLE tab_language
ADD COLUMN percentage INT;
