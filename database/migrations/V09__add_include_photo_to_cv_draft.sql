-- V09__add_include_photo_to_cv_draft.sql
ALTER TABLE tab_cv_draft ADD COLUMN include_photo BOOLEAN DEFAULT TRUE;
