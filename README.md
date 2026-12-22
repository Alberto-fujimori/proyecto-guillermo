# Biblioteca de prestamos

Aplicacion educativa de tres capas con paginas HTML por modulo, API REST en Sails, servicio de reportes en Express y MariaDB con procedimientos almacenados.

## Requisitos

- Node.js 18 o posterior y npm.
- MariaDB Server en ejecucion. El paquete npm `mariadb` es el conector; no instala el servidor de base de datos.
- En Windows/PowerShell, usa `npm.cmd` para evitar restricciones de ejecucion de `npm.ps1`.

## Configuracion local

1. Inicia MariaDB. En XAMPP, importa el esquema y los procedimientos desde la raiz del proyecto:

   ```powershell
   Get-Content .\database\gestion_biblioteca.sql | & 'C:\xampp\mysql\bin\mysql.exe' -u root
   Get-Content .\database\procedimientos.sql | & 'C:\xampp\mysql\bin\mysql.exe' -u root biblioteca_prestamos
   ```

2. Crea un usuario de aplicacion distinto de `root`. Los endpoints operan mediante procedimientos almacenados, por lo que el usuario necesita permiso para ejecutarlos, no acceso directo a las tablas:

   ```sql
   CREATE USER 'biblioteca_app'@'127.0.0.1' IDENTIFIED BY 'REEMPLAZAR_POR_UNA_CLAVE_ALEATORIA';
   GRANT EXECUTE ON biblioteca_prestamos.* TO 'biblioteca_app'@'127.0.0.1';
   ```

   Usa una clave aleatoria larga y configúrala tambien en `.env`. No reutilices la clave de otro servicio.

3. Copia la plantilla y edita los valores:

   ```powershell
   Copy-Item .\.env.example .\.env
   notepad .\.env
   ```

   Configura `DB_USER`, `DB_PASSWORD` y un `SESSION_SECRET` aleatorio de al menos 32 caracteres. `.env` está excluido del control de versiones; `.env.example` solo contiene nombres y valores de ejemplo. Los servidores no arrancan si faltan secretos o siguen con los valores de reemplazo.

4. Instala/actualiza dependencias y levanta los tres servicios:

   ```powershell
   npm.cmd install
   npm.cmd start
   ```

5. Abre `http://localhost:8080`. Las páginas son `index.html`, `categorias.html`, `libros.html`, `lectores.html` y `prestamos.html`.

Se pueden iniciar por responsabilidad con `npm.cmd run start:web`, `npm.cmd run start:api` o `npm.cmd run start:reports`. Todos los servidores se enlazan a `127.0.0.1` por defecto.

## Estructura por responsabilidad

- `frontend/*.html`: una pagina HTML por vista; `frontend/js/pages/` contiene su inicializacion y configuracion.
- `frontend/js/shared/`: cliente HTTP, navegacion y CRUD compartido; no contiene credenciales de MariaDB.
- `backend-sails/api/controllers/`: un controlador por recurso. `RecordsController` queda para salud y dashboard.
- `backend-sails/api/services/entities/`: procedimientos y validacion especifica de cada recurso. `records.js` centraliza acceso CRUD y `recordValidation.js` las reglas reutilizables.
- `backend-sails/server.js`: arranque de la API principal; enlaza controladores con MariaDB y consulta a Express para el resumen.
- `backend-express/server.js` y `app.js`: arranque y composicion HTTP; controladores, rutas y servicios se mantienen separados. Express sirve salud y reportes, no la interfaz.
- `database/`: esquema, datos de ejemplo y procedimientos almacenados.
- `config/environment.js`: validacion central de configuracion requerida por los dos backends.

## Endpoints

Sails (`http://localhost:1337/api`) gestiona categorias, libros, lectores y prestamos con `GET` de lista/detalle, `POST`, `PUT` y `DELETE`. `GET /api/dashboard` consulta el resumen a Express (`http://localhost:3001/api/dashboard`). Ambos servicios ofrecen su endpoint de salud. Si cambias `SAILS_PORT`, actualiza tambien la URL `API_URL` en `frontend/js/shared/api.js`.

## Seguridad y despliegue

- Las credenciales solo existen en el entorno del backend. No las incluyas en JavaScript o HTML del frontend.
- Conserva `.env` local y fuera del repositorio. Usa un usuario MariaDB dedicado con privilegios minimos; no uses `root` ni contraseñas vacias.
- CORS de Sails permite solo `FRONTEND_ORIGIN`. Express y Sails enlazan a loopback de forma predeterminada; no publiques los puertos directamente.
- El sistema todavía no tiene autenticación ni autorización de usuarios. CORS no sustituye autenticación: antes de exponer CRUD o datos de lectores a una red o Internet, implementa inicio de sesión, autorización por recurso, protección de sesiones y HTTPS.
- Ejecuta `npm.cmd audit --omit=dev` regularmente y actualiza dependencias solo con revisión y pruebas.

MariaDB usa `CREATE OR REPLACE PROCEDURE`; el archivo de procedimientos está pensado para MariaDB y requiere adaptación para MySQL.
