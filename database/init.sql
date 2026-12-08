-- Esquema inicial para una instalación nueva. Las migraciones históricas no forman parte de este arranque.
CREATE DATABASE IF NOT EXISTS cv_generator_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cv_generator_db;

CREATE TABLE tab_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255),
    full_name VARCHAR(255) NOT NULL,
    auth_provider VARCHAR(50) DEFAULT 'LOCAL',
    provider_id VARCHAR(255),
    avatar_url VARCHAR(1000),
    `role` VARCHAR(50) DEFAULT 'USER',
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    download_credits INT NOT NULL DEFAULT 0,
    CONSTRAINT ck_user_download_credits CHECK (download_credits >= 0)
) ENGINE=InnoDB;

CREATE TABLE cat_schema (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    schema_name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE cat_skill_category (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE cat_tag (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    tag_name VARCHAR(100) NOT NULL,
    color_code VARCHAR(7) DEFAULT '#000000',
    CONSTRAINT fk_tag_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE,
    CONSTRAINT uk_user_tag UNIQUE (user_id, tag_name)
) ENGINE=InnoDB;

CREATE TABLE tab_cv_draft (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    template_type VARCHAR(255) DEFAULT 'ORIGINAL',
    header_name VARCHAR(255),
    header_title VARCHAR(255),
    header_email VARCHAR(255),
    header_phone VARCHAR(255),
    header_linkedin VARCHAR(255),
    header_git_url VARCHAR(255),
    header_location VARCHAR(255),
    header_photo_url VARCHAR(500),
    include_photo BOOLEAN DEFAULT TRUE,
    skill_groups LONGTEXT,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_draft_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_employment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    company VARCHAR(255) NOT NULL,
    `role` VARCHAR(255) NOT NULL,
    start_month VARCHAR(20),
    start_year VARCHAR(4),
    end_month VARCHAR(20),
    end_year VARCHAR(4),
    is_current BOOLEAN DEFAULT FALSE,
    description TEXT,
    tags TEXT,
    CONSTRAINT fk_employment_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_academic_formation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    institution VARCHAR(255) NOT NULL,
    degree VARCHAR(255) NOT NULL,
    start_month VARCHAR(20),
    start_year VARCHAR(4),
    end_month VARCHAR(20),
    end_year VARCHAR(4),
    study_status VARCHAR(20),
    include_in_cv BOOLEAN NOT NULL DEFAULT TRUE,
    note TEXT,
    tags TEXT,
    CONSTRAINT fk_academic_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_language (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    language VARCHAR(255) NOT NULL,
    proficiency VARCHAR(255),
    percentage INT,
    CONSTRAINT fk_language_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_certification (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    `date` VARCHAR(255) NOT NULL,
    include_in_cv BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_certification_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_skill (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    CONSTRAINT fk_skill_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE,
    CONSTRAINT fk_skill_category FOREIGN KEY (category_id) REFERENCES cat_skill_category(id),
    CONSTRAINT uk_user_category_skill UNIQUE (user_id, category_id, name)
) ENGINE=InnoDB;

CREATE TABLE tab_summary (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    content TEXT,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_summary_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_asset (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    url VARCHAR(500) NOT NULL,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_asset_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_transaction_ledger (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    transaction_type VARCHAR(50) NOT NULL,
    amount_mxn DECIMAL(10,2),
    credits_altered INT NOT NULL,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_ledger_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_item_tag (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_type VARCHAR(50) NOT NULL,
    item_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    CONSTRAINT fk_item_tag_tag FOREIGN KEY (tag_id) REFERENCES cat_tag(id) ON DELETE CASCADE,
    CONSTRAINT uk_item_tag UNIQUE (item_type, item_id, tag_id)
) ENGINE=InnoDB;

CREATE TABLE tab_summary_tag (
    summary_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    PRIMARY KEY (summary_id, tag_id),
    CONSTRAINT fk_summary_tag_summary FOREIGN KEY (summary_id) REFERENCES tab_summary(id) ON DELETE CASCADE,
    CONSTRAINT fk_summary_tag_tag FOREIGN KEY (tag_id) REFERENCES cat_tag(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_draft_employment (
    cv_draft_id BIGINT NOT NULL,
    employment_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, employment_id),
    CONSTRAINT fk_draft_employment_draft FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    CONSTRAINT fk_draft_employment_item FOREIGN KEY (employment_id) REFERENCES tab_employment(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_draft_academic (
    cv_draft_id BIGINT NOT NULL,
    academic_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, academic_id),
    CONSTRAINT fk_draft_academic_draft FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    CONSTRAINT fk_draft_academic_item FOREIGN KEY (academic_id) REFERENCES tab_academic_formation(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_draft_language (
    cv_draft_id BIGINT NOT NULL,
    language_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, language_id),
    CONSTRAINT fk_draft_language_draft FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    CONSTRAINT fk_draft_language_item FOREIGN KEY (language_id) REFERENCES tab_language(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_draft_certification (
    cv_draft_id BIGINT NOT NULL,
    certification_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, certification_id),
    CONSTRAINT fk_draft_certification_draft FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    CONSTRAINT fk_draft_certification_item FOREIGN KEY (certification_id) REFERENCES tab_certification(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tab_draft_skill (
    cv_draft_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    PRIMARY KEY (cv_draft_id, skill_id),
    CONSTRAINT fk_draft_skill_draft FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    CONSTRAINT fk_draft_skill_item FOREIGN KEY (skill_id) REFERENCES tab_skill(id) ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO cat_schema (schema_name) VALUES ('ORIGINAL'), ('HARVARD'), ('FAANG');
INSERT INTO cat_skill_category (name) VALUES
    ('Lenguajes'), ('Bases de Datos'), ('Tecnologías & Frameworks'), ('Testing & QA'), ('Herramientas');
