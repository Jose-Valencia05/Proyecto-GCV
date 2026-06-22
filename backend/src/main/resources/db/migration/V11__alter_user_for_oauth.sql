-- Hacer la contraseña opcional para permitir usuarios sociales
ALTER TABLE tab_user MODIFY COLUMN password VARCHAR(255) NULL;

-- Añadir columnas para OAuth2
ALTER TABLE tab_user ADD COLUMN auth_provider VARCHAR(50) DEFAULT 'LOCAL';
ALTER TABLE tab_user ADD COLUMN provider_id VARCHAR(255);
ALTER TABLE tab_user ADD COLUMN avatar_url VARCHAR(1000);
