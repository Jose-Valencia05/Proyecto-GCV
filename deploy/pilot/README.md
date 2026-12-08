# Piloto de GCV en server-y520

El piloto usa Docker Compose, el perfil Spring `prod` y un acceso HTTPS privado por Tailscale. El código de aplicación se toma del commit aprobado para el despliegue. El stack `gcv-pilot` tiene su propia base MySQL y su propio volumen de fotografías. El único puerto del stack enlazado al servidor es `127.0.0.1:13000` para Next.js.

## Plan de despliegue

1. Verificar la identidad del servidor por SSH, los puertos libres y el commit que se va a desplegar. Ubicar la copia en `~/gcv-pilot/release`.
2. Guardar `GCV_DB_PASSWORD` y `GCV_DB_ROOT_PASSWORD` en `~/gcv-pilot/.env` con permisos `0600`. Usar contraseñas aleatorias distintas y conservarlas en cada actualización.
3. Desde `release/deploy/pilot`, verificar la configuración y levantar el stack. El repositorio incluye el perfil seccomp oficial de Playwright 1.62.1 en `chromium-seccomp.json` para ejecutar Chromium con su sandbox.

   ```sh
   chmod 0644 ../../database/init.sql
   docker compose --env-file "$HOME/gcv-pilot/.env" config --quiet
   GCV_RELEASE_COMMIT="$(git rev-parse HEAD)" docker compose --env-file "$HOME/gcv-pilot/.env" up -d --build
   docker compose --env-file "$HOME/gcv-pilot/.env" ps
   ```

4. Verificar que Next.js y el proxy a Spring responden desde el servidor. Habilitar Tailscale Serve con `sudo tailscale serve --bg --https=443 http://127.0.0.1:13000`. La autorización de certificados HTTPS se realiza en Tailscale cuando la red todavía la requiere. El origen del piloto es `https://server-y520.tail1a737b.ts.net`.
5. Ejecutar `python3 provision.py` desde `release/deploy/pilot`. Se crean dos cuentas sintéticas y se asignan diez créditos de prueba a cada una. La asignación deja un movimiento `PILOT_GRANT` de cero pesos y se registra una sola vez por cuenta. Las credenciales quedan en `~/gcv-pilot/private/pilot-accounts.json`.
6. Desde un equipo conectado a la tailnet, iniciar sesión con una cuenta piloto. Guardar un CV, previsualizarlo y descargarlo. Confirmar que el PDF es válido y el saldo disminuye en uno. Verificar que compra y recarga están desactivadas.

La primera sesión del piloto usa correo y contraseña. El perfil `prod` mantiene fuera de la aplicación la pasarela simulada. El cliente consulta su disponibilidad y muestra la opción de compra únicamente cuando hay una pasarela activa.

## Verificación desde el servidor

Con el stack activo, el verificador usa el primer usuario sintético para comprobar la sesión, el filtro por etiqueta, la vista previa, la descarga A4 de las tres plantillas y el descuento de créditos. Úsalo sobre una cuenta con al menos tres créditos.

```sh
docker compose --env-file "$HOME/gcv-pilot/.env" cp verify.mjs web:/tmp/gcv-pilot-verify.mjs
docker compose --env-file "$HOME/gcv-pilot/.env" exec -T web node /tmp/gcv-pilot-verify.mjs < "$HOME/gcv-pilot/private/pilot-accounts.json"
```

## Respaldo y reversión

Antes de cambiar la versión, conserva una copia de MySQL y del volumen de fotos, así como el identificador del commit y las imágenes del despliegue actual. Para pausar el piloto, deshabilita su ruta de Tailscale Serve y usa `docker compose --env-file "$HOME/gcv-pilot/.env" stop` en la carpeta del piloto. Los volúmenes se conservan para el siguiente arranque.

[Perfil de Chromium de Playwright](https://playwright.dev/docs/docker) · [Tailscale Serve](https://tailscale.com/docs/features/tailscale-serve)
