-- Apply once after 002_cv_visibility_and_links.sql on an existing installation.
ALTER TABLE tab_certification
    ADD COLUMN include_in_cv BOOLEAN NOT NULL DEFAULT TRUE;
