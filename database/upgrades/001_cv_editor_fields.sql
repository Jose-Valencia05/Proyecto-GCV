-- Apply once to an installation created with the previous database/init.sql.
ALTER TABLE tab_cv_draft ADD COLUMN skill_groups LONGTEXT;

ALTER TABLE tab_academic_formation
    ADD COLUMN start_month VARCHAR(20),
    ADD COLUMN start_year VARCHAR(4),
    ADD COLUMN end_month VARCHAR(20),
    ADD COLUMN end_year VARCHAR(4),
    ADD COLUMN study_status VARCHAR(20);
