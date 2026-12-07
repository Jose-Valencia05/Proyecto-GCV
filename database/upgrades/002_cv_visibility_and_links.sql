-- Apply once after 001_cv_editor_fields.sql on an existing installation.
ALTER TABLE tab_cv_draft
    ADD COLUMN header_git_url VARCHAR(255),
    ADD COLUMN show_experience BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE tab_academic_formation
    ADD COLUMN include_in_cv BOOLEAN NOT NULL DEFAULT TRUE;
