-- V05__multiple_summaries_and_rich_text.sql

-- 1. Añadir color a los Tags existentes
ALTER TABLE cat_tag 
ADD COLUMN color_code VARCHAR(7) DEFAULT '#000000';

-- Actualizar algunos tags si existen para darles color de ejemplo (opcional, dejamos el default)

-- 2. Crear tabla de Resúmenes (Master Pool)
CREATE TABLE tab_summary (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    content TEXT,
    is_active BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
);

-- 3. Crear tabla pivote para Resúmenes y Tags
CREATE TABLE tab_summary_tag (
    summary_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    PRIMARY KEY (summary_id, tag_id),
    FOREIGN KEY (summary_id) REFERENCES tab_summary(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES cat_tag(id) ON DELETE CASCADE
);

-- 4. Eliminar el resumen directamente de los drafts
ALTER TABLE tab_cv_draft 
DROP COLUMN summary;
