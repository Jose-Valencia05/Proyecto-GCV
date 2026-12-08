# Proyecto GCV

Generador de currículums a partir de un perfil profesional reutilizable. Registra tus datos una vez, selecciona el contenido relevante para una vacante y descarga el CV en PDF con la plantilla Original, Harvard o FAANG.

## Generar un CV

1. Crea una cuenta o inicia sesión y completa tu perfil en el editor. Desde **Configuración → Etiquetas**, crea etiquetas como `Backend`, `QA` o `Docencia`.
2. Asigna las etiquetas a tus experiencias, grupos de habilidades y resúmenes. Guarda cada resumen desde su propio editor.
3. Usa **Filtrar CV por etiquetas** para preparar una versión. La vista previa y el PDF incluyen las experiencias y grupos de habilidades que coincidan con al menos una etiqueta. Para el resumen, se usa el activo si coincide o el primer resumen coincidente. Sin coincidencias, el CV omite el resumen.
4. Elige **Original**, **Harvard** o **FAANG** junto a la vista previa o en **Configuración → Formato**. La vista previa muestra las hojas A4 y sus saltos de página. Con **Ajuste de impresión** puedes elegir **Normal** o **Compacto**. El ajuste compacto reduce el interlineado y el espacio entre bloques.
5. Pulsa **Exportar PDF** para descargar con el ajuste elegido. **Quitar filtros** vuelve a mostrar el contenido completo con el resumen activo.

El encabezado y los idiomas son comunes a todas las versiones. En **Formación Académica** y **Certificaciones**, cada ficha tiene su propia casilla de visibilidad. En **Experiencia Laboral**, la flecha de cada ficha pliega sus campos en el editor y deja visibles la empresa, el puesto y el periodo. El filtro vive en la sesión del editor y el autoguardado conserva el perfil completo.

En **Formación Académica**, captura la institución, el grado y el periodo en sus campos. Puedes indicar si los estudios están en curso, finalizados o en pausa. En **Habilidades Técnicas**, agrega grupos con el título que prefieras o deja el título vacío para mostrar solo el contenido.

Los resúmenes y las descripciones laborales conservan los párrafos, encabezados, énfasis, subrayado, listas y enlaces compatibles entre el editor, la vista previa y el PDF.

### Paginación y descargas

- Cada experiencia pasa completa a la siguiente hoja si cabe allí. Las experiencias más largas continúan entre páginas. Los títulos se mantienen junto al comienzo de su contenido.
- Original conserva el encabezado a todo el ancho de la primera hoja y el pie de color al borde inferior de cada hoja. Harvard y FAANG conservan su espaciado de lectura y muestran la numeración al pie.
- La vista previa es gratuita. Una descarga exitosa consume un crédito. Las compras simuladas están disponibles con el perfil de pruebas `test-payments`.

## Arquitectura

| Carpeta | Responsabilidad |
| --- | --- |
| `frontend/` | Next.js, React y Zustand. El editor mantiene el perfil completo. Chromium pagina el documento filtrado y PDF.js muestra sus hojas en la vista previa. La descarga conserva el texto seleccionable y los enlaces. |
| `backend/` | Spring Boot en Java 17. Los controladores exponen la API, los servicios validan y ejecutan transacciones, y los repositorios JPA consultan MySQL. El mapeador del borrador traduce entre las entidades y el contrato HTTP. |
| `database/` | Esquema para instalaciones nuevas, actualizaciones de instalaciones existentes e historial SQL. Las tablas transaccionales usan InnoDB. |
| `reference/` | Prototipos y referencias visuales del proyecto. |

El guardado del perfil comprueba la pertenencia de los registros y devuelve los identificadores persistidos para que la siguiente edición actualice las mismas filas. La actualización del saldo y su asiento contable se guardan en una misma transacción. Un bloqueo por cuenta coordina operaciones concurrentes de saldo.

## Ejecutar en local

Instala Node.js 22.13 o superior, JDK 17, Maven 3.6.3 o superior y MySQL 8.0.16 o superior. Necesitas un navegador Chromium en el equipo donde ejecutes Next.js para generar las vistas previas y las descargas.

### Base de datos nueva

Ejecuta el inicializador una vez desde la raíz del proyecto con un usuario que pueda crear el esquema.

```powershell
mysql --user='tu_usuario' --password --default-character-set=utf8mb4 --execute="source database/init.sql"
```

El script crea `cv_generator_db` e inicializa sus catálogos. Si actualizas una instalación existente, haz un respaldo y aplica en `cv_generator_db` los scripts pendientes de `database/upgrades/` en orden numérico antes de arrancar el nuevo backend. Los archivos en `database/migrations/` se conservan como historial.

### Backend

En una terminal PowerShell 7, desde la raíz del proyecto, configura tus valores locales antes de arrancar Spring Boot.

```powershell
Set-Location backend
$env:SPRING_DATASOURCE_URL = 'jdbc:mysql://localhost:3306/cv_generator_db'
$env:SPRING_DATASOURCE_USERNAME = 'tu_usuario'
$env:SPRING_DATASOURCE_PASSWORD = 'tu_password'
$env:CV_SESSION_SECURE = 'false'
mvn spring-boot:run
```

La API escucha en el puerto `8080` y valida el esquema al arrancar. Next.js llama a Spring desde el mismo origen del navegador. Spring mantiene la sesión en el servidor y la invalida al cerrar sesión o reiniciar el proceso. Las sesiones anteriores requieren volver a iniciar sesión.

La cookie de sesión es `HttpOnly` y `SameSite=Lax`. El valor `CV_SESSION_SECURE=false` solo corresponde al desarrollo en `http://localhost`. En un despliegue, usa HTTPS y conserva `CV_SESSION_SECURE=true`. Las operaciones de escritura usan la protección CSRF de Spring.

Spring acepta fotografías JPEG y PNG de hasta 5 MB y 4096 píxeles por lado. Las guarda como PNG en `backend/uploads/` y las entrega únicamente a la cuenta propietaria con una sesión válida. Conserva esa carpeta junto con el respaldo de la base de datos si vas a mover un perfil a otro equipo. Mantén el directorio fuera de las rutas estáticas del servidor o del proxy. Las fotos JPEG y PNG guardadas antes del cambio se leen por la misma API privada si cumplen esos límites.

Para probar compras y recargas con una base de datos de pruebas, arranca Spring con `mvn spring-boot:run "-Dspring-boot.run.profiles=test-payments"`. Puedes añadir los perfiles OAuth que necesites en la misma lista. En el arranque normal y con los perfiles `prod` o `production`, las compras quedan deshabilitadas mientras no haya una pasarela real. Los créditos ya asignados siguen disponibles para descargar.

### Frontend

Abre otra terminal en la raíz del proyecto y ejecuta estos comandos.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Abre el sitio local e inicia sesión para entrar al generador. Si usas otro puerto para la API, copia `frontend/.env.example` a `frontend/.env.local`, ajusta `CV_BACKEND_URL` y reinicia Next.js. Esta variable se usa en el servidor de Next.js. [Sitio local](http://localhost:3000)

En Windows, el servidor detecta Chrome y Edge instalados en las rutas habituales. Si usas otra ubicación, define `CV_PDF_CHROMIUM_EXECUTABLE` con la ruta al ejecutable. En otros sistemas, ejecuta `npx playwright-core install chromium` desde `frontend/`. Las fuentes Playfair Display y Source Sans 3 de Original se incluyen en `frontend/public/cv/fonts/` con sus licencias.

### Inicio de sesión externo

El registro y el acceso por correo funcionan con la configuración anterior. Para habilitar un proveedor OAuth, activa su perfil en `SPRING_PROFILES_ACTIVE` y configura el backend y el frontend con sus variables.

| Proveedor | Perfil | Variables del backend | Variable en `frontend/.env.local` |
| --- | --- | --- | --- |
| Google | `google` | `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` | `NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=true` |
| GitHub | `github` | `GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET` | `NEXT_PUBLIC_GITHUB_LOGIN_ENABLED=true` |

Para habilitar ambos perfiles usa `SPRING_PROFILES_ACTIVE=google,github`. Registra en cada proveedor su nueva URL de retorno, `http://localhost:3000/api/backend/login/oauth2/code/google` o `http://localhost:3000/api/backend/login/oauth2/code/github`. En un despliegue, configura `CV_PUBLIC_ORIGIN` en Spring con el origen HTTPS de Next.js, sin una barra final, y usa ese mismo origen en las URL registradas.

## Preparar el despliegue

Publica Next.js en el origen HTTPS del sitio y deja Spring accesible desde Next.js por la red interna. El navegador usa el proxy de Next.js para autenticarse, editar el perfil y recuperar las fotografías privadas.

| Configuración | Valor o recurso del entorno |
| --- | --- |
| `CV_BACKEND_URL` en Next.js | URL interna de Spring. |
| `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD` | Conexión a la base de datos del entorno. Respalda la base y aplica los scripts pendientes antes de arrancar. |
| `CV_SESSION_SECURE` en Spring | `true` para el origen HTTPS. Spring guarda las sesiones en memoria de cada instancia. Al reiniciar esa instancia, sus usuarios tendrán que iniciar sesión de nuevo. |
| `CV_PRIVACY_ADDRESS` en Next.js | Domicilio autorizado para el aviso de privacidad. En local se lee de `frontend/.env.local`. En el piloto se define en el archivo de entorno de Compose. |
| `CV_SITE_ORIGIN` en Next.js | Origen canónico HTTPS de una instalación que deba indexarse. El piloto deja el valor vacío y solicita a los robots que excluyan el sitio. |
| `CV_PHOTOS_DIRECTORY` en Spring | Ruta absoluta a un directorio persistente y privado con permiso de escritura para la aplicación. Inclúyelo en el respaldo junto con la base de datos. |
| Chromium en el servidor de Next.js | Instálalo con Playwright o indica un ejecutable disponible mediante `CV_PDF_CHROMIUM_EXECUTABLE`. |
| OAuth, si se habilita | Usa el origen HTTPS en `CV_PUBLIC_ORIGIN` y registra los callbacks de ese dominio. Define las variables `NEXT_PUBLIC_*` del proveedor antes de compilar Next.js. |

Genera el JAR con `mvn verify` en `backend/`. En `frontend/`, instala con `npm ci`, compila con `npm run build -- --webpack` e inicia con `npm run start`.

### Piloto en producción

El piloto sirve para validar el despliegue y observar el uso del editor, las plantillas y la exportación. Arranca Spring con el perfil `prod` o `production`, que mantiene deshabilitadas la compra y la recarga de créditos.

Las cuentas nuevas empiezan con cero créditos y pueden usar la vista previa gratuitamente. Para probar también la descarga del PDF, usa cuentas piloto con créditos de prueba ya asignados.

El plan de operación del piloto en `server-y520` documenta Docker Compose, Tailscale y la verificación de las cuentas. [Plan del piloto](deploy/pilot/README.md)

### Límites del registro y del exportador

| Operación | Cuota por instancia de Next.js |
| --- | --- |
| Registro por correo | 5 intentos por origen y 30 en total por cada 10 minutos. |
| Vista previa | 24 solicitudes admitidas por cuenta y minuto. |
| Descarga | 6 solicitudes admitidas por cuenta y minuto. |

Al rebasar una cuota, la API responde `429` con `Retry-After` en segundos. El exportador admite dos trabajos simultáneos. Cuando ambos están ocupados devuelve `503` con `Retry-After: 2`. La lectura del HTML, la impresión y la conversión a imágenes tienen plazos independientes. La vista previa espera a que el usuario deje de editar antes de solicitar un nuevo render. El saldo se descuenta al completar la generación del PDF de descarga.

El stack del piloto habilita `CV_TRUST_TAILSCALE_PROXY=true` porque Next.js escucha en loopback y Tailscale establece el origen reenviado. La variable está desactivada por defecto. Si el origen no se puede verificar, los registros comparten la cuota de origen desconocido. Los contadores se conservan en memoria y se reinician al reiniciar Next.js.

El inicio de sesión y la confirmación de la contraseña actual comparten una cuota de 12 intentos por origen y 120 por instancia cada 10 minutos. Las cuotas del registro son independientes. Los formularios reutilizan el token CSRF durante la sesión y lo renuevan si Spring rechaza explícitamente el anterior.

La recuperación y la solicitud de eliminación de cuenta se tramitan provisionalmente por correo. La interfaz abre un borrador dirigido al contacto del aviso. Confirma la identidad antes de tramitar la solicitud. Las cuentas con contraseña propia pueden cambiarla desde **Configuración → Cuenta**. El cambio revoca las sesiones anteriores.

## Comprobaciones

- Ejecuta `mvn test` en `backend/`.
- Ejecuta `npm run lint`, `npx tsc --noEmit` y `npm run build -- --webpack` en `frontend/`.
- Ejecuta `node --test "tests/*.test.mjs"` en `frontend/` para comprobar el formato del contenido saneado, las cuotas de los endpoints y la cancelación del exportador.
- Crea un perfil de prueba con experiencias etiquetadas de forma distinta. Guarda, recarga y aplica un filtro. En cada plantilla compara la cantidad de hojas, los saltos y el pie entre la vista previa y el PDF. Repite con el ajuste compacto. En local puedes usar los créditos de la pasarela simulada.
- En el piloto con HTTPS, comprueba el inicio y cierre de sesión, la carga de una foto y la exportación con un crédito asignado. Si habilitas OAuth, prueba cada proveedor desde su origen público.
