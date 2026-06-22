# CV Generator SaaS - The Midnight Concierge Experience

[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2015-blue?logo=nextdotjs&logoColor=white&color=000000)](https://nextjs.org/)
[![Zustand](https://img.shields.io/badge/State-Zustand-orange?logo=react&logoColor=white&color=555555)](https://github.com/pmndrs/zustand)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Spring Boot](https://img.shields.io/badge/Backend-Spring%20Boot%203-green?logo=springboot&logoColor=white&color=6DB33F)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/Database-MySQL%208-blue?logo=mysql&logoColor=white&color=4479A1)](https://www.mysql.com/)
[![Licencia](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

CV Generator SaaS es una plataforma de grado empresarial diseñada para la creación de currículums de alta fidelidad, con un motor de **Polimorfismo Visual** que permite renderizar exactamente el mismo conjunto de datos profesionales en múltiples plantillas premium optimizadas para sistemas **ATS (Applicant Tracking Systems)**.

---

## 🚀 Características Principales

*   **Polimorfismo Visual**: Tu información profesional se almacena de forma independiente al diseño. Intercambia instantáneamente entre plantillas (**Original Navy/Gold**, **Harvard Serif** y **Tech-FAANG Sans-serif**) con un solo clic.
*   **Autoguardado Pasivo**: Sincronización en segundo plano e idempotente. Las modificaciones del usuario se guardan automáticamente en la nube con un retraso inteligente (debounce de 1.5s) sin entorpecer la experiencia de edición.
*   **Compatibilidad ATS Certificada**: Estructuras de datos semánticas, limpias de tablas anidadas y vectores ocultos, garantizando una lectura de 100% de éxito en filtros de reclutamiento robotizados.
*   **Exportación Vectorial Perfecta**: Motor de renderizado multi-página de alta fidelidad que genera archivos PDF vectoriales sin cortes de texto accidentales ni pérdida de fuentes.
*   **Modelo de Monetización (B2C)**: Edición y almacenamiento en la nube 100% gratuito. Exportación de PDF comercializable mediante paquetes de descargas gestionados por pasarelas de pago.

---

## 📐 Arquitectura del Sistema

El proyecto está estructurado bajo un esquema de **Monorepo** que separa las responsabilidades del cliente y del servidor de forma estricta:

```text
                     +---------------------------------------+
                     |             User Browser              |
                     +-------------------+-------------------+
                                         |
                                         | HTTP / JSON / JWT
                                         v
                     +-------------------+-------------------+
                     |       Frontend: Next.js (Port 3000)   |
                     |       - State: Zustand Store          |
                     |       - Styling: Tailwind CSS & shadcn|
                     +-------------------+-------------------+
                                         |
                                         | API REST (Endpoints)
                                         v
                     +-------------------+-------------------+
                     |     Backend: Spring Boot (Port 8080)  |
                     |     - Capas: Controller | Service     |
                     |     - Seguridad: Spring Security + JWT |
                     +-------------------+-------------------+
                                         |
                                         | JPA / Hibernate
                                         v
                     +-------------------+-------------------+
                     |           Database: MySQL             |
                     |           - migrations/ (Flyway)      |
                     +---------------------------------------+
```

---

## 🛠️ Prerrequisitos

Para ejecutar el proyecto de forma local, asegúrate de tener instalado:

*   **Node.js**: Versión `18.x` o superior.
*   **Java Development Kit (JDK)**: Versión `17` o superior (se recomienda OpenJDK o Corretto).
*   **Maven**: Versión `3.6.x` o superior (o utilizar el wrapper `./mvnw` incluido).
*   **MySQL**: Versión `8.0` o superior.

---

## ⚙️ Variables de Entorno Requeridas

Antes de arrancar los servicios, debes configurar las siguientes variables de entorno para que el frontend y el backend se comuniquen correctamente:

### Backend (`/backend/src/main/resources/application.properties` o `.env`)

| Variable | Descripción |
| :--- | :--- |
| `SPRING_DATASOURCE_URL` | URL de conexión de JDBC para MySQL (ej. `jdbc:mysql://localhost:3306/gcv_db`). |
| `SPRING_DATASOURCE_USERNAME` | Nombre de usuario de la base de datos MySQL. |
| `SPRING_DATASOURCE_PASSWORD` | Contraseña de la base de datos MySQL. |
| `JWT_SECRET` | Clave secreta criptográfica de alta seguridad para firmar y validar tokens JWT. |
| `GOOGLE_CLIENT_ID` | (Opcional) Identificador del cliente OAuth2 de Google para inicio de sesión social. |
| `GOOGLE_CLIENT_SECRET` | (Opcional) Clave secreta del cliente OAuth2 de Google. |

### Frontend (`/frontend/.env.local`)

| Variable | Descripción |
| :--- | :--- |
| `NEXT_PUBLIC_API_URL` | URL de la API del Backend de Spring Boot (ej. `http://localhost:8080`). |

---

## 📥 Instrucciones de Instalación y Arranque

### 1. Base de Datos
Crea la base de datos en tu gestor MySQL:
```sql
CREATE DATABASE gcv_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
*Nota: Los scripts de migración ubicados en `/database/migrations/` o las entidades auto-generadas de Spring Boot inicializarán el esquema de las tablas (`tab_cv_draft`, `tab_user`, etc.) automáticamente al arrancar el backend.*

### 2. Backend (Spring Boot)
1. Dirígete a la carpeta del servidor:
   ```bash
   cd backend
   ```
2. Instala las dependencias y compila el proyecto:
   ```bash
   mvn clean install
   ```
3. Inicia el servidor Spring Boot en el puerto `8080`:
   ```bash
   mvn spring-boot:run
   ```

### 3. Frontend (Next.js)
1. Abre una nueva terminal en la raíz del proyecto y dirígete a la carpeta del cliente:
   ```bash
   cd frontend
   ```
2. Instala los paquetes de `npm`:
   ```bash
   npm install
   ```
3. Ejecuta el servidor de desarrollo en el puerto `3000`:
   ```bash
   npm run dev
   ```
4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador para interactuar con la plataforma.

---

## 🔒 Estructura Legal y Financiera
La plataforma cuenta con un Footer integrado y páginas legales listas para el cumplimiento normativo requerido por pasarelas de pago (`Stripe` / `Mercado Pago`):
- **/legal/privacy**: Aviso de Privacidad referente al tratamiento de datos personales y autoguardado en la nube.
- **/legal/terms**: Términos del Servicio y desglose de las políticas de reembolsos para créditos de descarga digital.
