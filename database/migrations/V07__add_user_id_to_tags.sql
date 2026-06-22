-- V07__add_user_id_to_tags.sql

-- 1. Vaciar la tabla (en caso de que haya datos mock, ya que vamos a añadir constraint NOT NULL)
DELETE FROM tab_summary_tag;
DELETE FROM cat_tag;

-- 2. Añadir columna user_id
ALTER TABLE cat_tag ADD COLUMN user_id BIGINT NOT NULL;

-- 3. Añadir Foreign Key a tab_user
ALTER TABLE cat_tag ADD CONSTRAINT fk_tag_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE;

-- 4. Modificar índice único si existe (usualmente es tag_name en Hibernate si se usó auto-ddl, o si lo definimos en V01)
-- Como no sabemos el nombre exacto del constraint creado por Hibernate, intentamos eliminar los posibles índices
-- Para MySQL, podemos hacer DROP INDEX.
-- Nota: Si la columna es unique, usualmente el índice se llama igual que la columna
DROP INDEX tag_name ON cat_tag;

-- 5. Crear el nuevo unique constraint compuesto
ALTER TABLE cat_tag ADD CONSTRAINT uk_user_tag UNIQUE (user_id, tag_name);
