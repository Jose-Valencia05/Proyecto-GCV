CREATE TABLE IF NOT EXISTS tab_certification (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cv_draft_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    date VARCHAR(50) NOT NULL,
    FOREIGN KEY (cv_draft_id) REFERENCES tab_cv_draft(id) ON DELETE CASCADE
);
