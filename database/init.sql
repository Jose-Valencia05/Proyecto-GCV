CREATE DATABASE IF NOT EXISTS cv_generator_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cv_generator_db;

CREATE TABLE tab_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cat_schema (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    schema_name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cat_skill (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cat_tag (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tag_name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_cv_draft (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    schema_id BIGINT,
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE,
    FOREIGN KEY (schema_id) REFERENCES cat_schema(id) ON DELETE SET NULL,
    INDEX idx_cv_user (user_id),
    INDEX idx_cv_schema (schema_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_asset (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cv_draft_id BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL,
    url VARCHAR(500) NOT NULL,
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    INDEX idx_asset_cv (cv_draft_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_description (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cv_draft_id BIGINT NOT NULL,
    content TEXT,
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    INDEX idx_desc_cv (cv_draft_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_language (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cv_draft_id BIGINT NOT NULL,
    language VARCHAR(100) NOT NULL,
    proficiency VARCHAR(50),
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    INDEX idx_lang_cv (cv_draft_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_employment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cv_draft_id BIGINT NOT NULL,
    company VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    start_date DATE,
    end_date DATE,
    description TEXT,
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    INDEX idx_emp_cv (cv_draft_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_academic_formation (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cv_draft_id BIGINT NOT NULL,
    institution VARCHAR(255) NOT NULL,
    degree VARCHAR(255) NOT NULL,
    start_date DATE,
    end_date DATE,
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    INDEX idx_acad_cv (cv_draft_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_certificate (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cv_draft_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    issue_date DATE,
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    INDEX idx_cert_cv (cv_draft_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_cv_skill (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cv_draft_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES cat_skill(id) ON DELETE CASCADE,
    INDEX idx_cv_skill_cv (cv_draft_id),
    INDEX idx_cv_skill_skill (skill_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tab_item_tag (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_type VARCHAR(50) NOT NULL,
    item_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    FOREIGN KEY (tag_id) REFERENCES cat_tag(id) ON DELETE CASCADE,
    INDEX idx_item_tag_polymorphic (item_type, item_id),
    INDEX idx_item_tag_tag (tag_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Initial Catalog Inserts
INSERT IGNORE INTO cat_schema (schema_name) VALUES ('Chronological'), ('Functional'), ('Hybrid');
INSERT IGNORE INTO cat_tag (tag_name) VALUES ('Frontend'), ('Backend'), ('Docencia'), ('QA');
