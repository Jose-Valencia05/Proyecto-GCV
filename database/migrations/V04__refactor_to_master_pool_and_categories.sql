-- Migración V04: Refactorización a Master Pool y Categorías de Skills

-- 1. Eliminar columnas de skills de tab_cv_draft
ALTER TABLE tab_cv_draft
DROP COLUMN skills_languages,
DROP COLUMN skills_databases,
DROP COLUMN skills_technologies,
DROP COLUMN skills_testing,
DROP COLUMN skills_tools;

-- 2. Eliminar tablas antiguas relacionadas a los ítems del CV (Aprobado pérdida de datos)
DROP TABLE IF EXISTS tab_employment;
DROP TABLE IF EXISTS tab_academic_formation;
DROP TABLE IF EXISTS tab_language;
DROP TABLE IF EXISTS tab_certification;
DROP TABLE IF EXISTS tab_cv_skill;
DROP TABLE IF EXISTS cat_skill;

-- 3. Crear catálogo de categorías de Skills
CREATE TABLE cat_skill_category (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO cat_skill_category (name) VALUES 
('Lenguajes'), ('Bases de Datos'), ('Tecnologías & Frameworks'), ('Testing & QA'), ('Herramientas');

-- 4. Re-crear tablas Master Pool apuntando al usuario (user_id)
CREATE TABLE tab_employment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    company VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    dates VARCHAR(255),
    bullets TEXT,
    tags TEXT,
    FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE,
    INDEX idx_emp_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_academic_formation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    institution VARCHAR(255) NOT NULL,
    degree VARCHAR(255) NOT NULL,
    note TEXT,
    FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE,
    INDEX idx_acad_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_language (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    language VARCHAR(100) NOT NULL,
    proficiency VARCHAR(50),
    percentage INT,
    FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE,
    INDEX idx_lang_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_certification (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    date VARCHAR(50) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE,
    INDEX idx_cert_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_skill (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES cat_skill_category(id) ON DELETE CASCADE,
    INDEX idx_skill_user (user_id),
    INDEX idx_skill_cat (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 5. Crear tablas pivote (relación Muchos a Muchos con tab_cv_draft)
CREATE TABLE tab_draft_employment (
    cv_draft_id BIGINT NOT NULL,
    employment_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, employment_id),
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    FOREIGN KEY (employment_id) REFERENCES tab_employment(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_draft_academic (
    cv_draft_id BIGINT NOT NULL,
    academic_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, academic_id),
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    FOREIGN KEY (academic_id) REFERENCES tab_academic_formation(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_draft_language (
    cv_draft_id BIGINT NOT NULL,
    language_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, language_id),
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    FOREIGN KEY (language_id) REFERENCES tab_language(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_draft_certification (
    cv_draft_id BIGINT NOT NULL,
    certification_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, certification_id),
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    FOREIGN KEY (certification_id) REFERENCES tab_certification(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_draft_skill (
    cv_draft_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, skill_id),
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES tab_skill(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
