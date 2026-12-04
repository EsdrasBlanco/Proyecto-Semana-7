# Clínica Salud Integral — API REST con NestJS y Prisma

API RESTful de **Clínica Salud Integral** migrada a **NestJS 12**, reutilizando la base de datos PostgreSQL y el esquema Prisma 7 modelado en la Semana 5.

## Tecnologías principales

- **Framework:** NestJS 12 (ESM)
- **ORM y Base de Datos:** Prisma 7 (`@prisma/adapter-pg`) + PostgreSQL
- **Validación y Configuración:** `class-validator`, `class-transformer`, `@nestjs/config` + `Joi`
- **Seguridad:** Autenticación JWT (`JwtAuthGuard`) y autorización por roles (`RolesGuard` + `@Roles()`)
- **Documentación:** OpenAPI / Swagger (`@nestjs/swagger`) en `/api/docs`

---

## Instalación y ejecución local

1. **Instalar dependencias:**
   ```bash
   pnpm install
   ```

2. **Configurar variables de entorno:**
   Copia `.env.example` a `.env` y ajusta tus credenciales locales:
   ```bash
   cp .env.example .env
   ```
   Al iniciar, `ConfigModule` valida con `Joi` que `DATABASE_URL`, `JWT_SECRET` (mínimo 10 caracteres) y `PORT` estén definidos.

3. **Generar el cliente de Prisma:**
   ```bash
   pnpm prisma:generate
   ```

4. **Iniciar el servidor en desarrollo:**
   ```bash
   pnpm dev
   ```
   - API: `http://localhost:3000`
   - Swagger UI: `http://localhost:3000/api/docs`

---

## Recorrido del Pipeline de NestJS (`POST /citas`)

Mapa mental de qué pieza de NestJS interviene en orden cronológico cuando llega una petición a `POST /citas`:

1. **`JwtAuthGuard` y `RolesGuard` (Guards):**
   Se ejecutan antes de entrar al controlador o validar el cuerpo. Primero `JwtAuthGuard` verifica que exista un encabezado `Authorization: Bearer <token>` válido usando `JWT_SECRET` desde `ConfigService` (si falla, responde `401 Unauthorized`) e inyecta el usuario en `request.user`. Enseguida, `RolesGuard` lee el metadato `@Roles('RECEPCIONISTA')` mediante `Reflector` y comprueba que `request.user.role` tenga permiso (si no coincide, responde `403 Forbidden`).
2. **`LoggingInterceptor` — Entrada (Interceptor antes del handler):**
   Envuelve la ejecución del endpoint capturando el método (`POST`), la ruta (`/citas`) y la marca de tiempo inicial (`start = Date.now()`) justo antes de invocar `next.handle()`.
3. **`ValidationPipe` (Pipe global):**
   Transforma el JSON plano del `body` en una instancia de `CreateCitaDto` (`transform: true`), elimina cualquier propiedad no declarada en el DTO (`whitelist: true`) y ejecuta los decoradores de `class-validator` (`@IsInt`, `@IsPositive`, `@IsDateString`, `@IsString`, `@IsNotEmpty`). Si algún dato es inválido, detiene el flujo con `400 Bad Request` sin llegar al controlador.
4. **`CitasController` → `CitasService` → `PacientesService` (Controller y Services con DI):**
   `CitasController.create()` recibe el `CreateCitaDto` ya limpio y delega la lógica de negocio a `CitasService`. Gracias a que `PacientesModule` exporta `PacientesService` y `CitasModule` importa `PacientesModule`, `CitasService` reutiliza `this.pacientesService.findOne(dto.patientId)` para verificar que el paciente exista (lanzando `404 NotFoundException` si no existe) y luego persiste la cita mediante `PrismaService`.
5. **`PrismaExceptionFilter` (Exception Filter global):**
   Si durante la operación en base de datos Prisma lanza un `PrismaClientKnownRequestError` (por ejemplo `P2002` por cruce de horario único médico+fecha, `P2025` por registro inexistente o `P2003` por llave foránea inválida), el filtro lo intercepta y lo traduce en una respuesta HTTP semántica (`409 Conflict`, `404 Not Found` o `400 Bad Request`) en lugar de un `500 Internal Server Error`.
6. **`LoggingInterceptor` — Salida (Operador RxJS sobre el `Observable`):**
   Al completarse el flujo del request, el operador de RxJS calcula la duración total (`Date.now() - start`) y registra en consola `[HTTP] POST /citas — Xms` justo al salir la respuesta hacia el cliente.

---

## Módulos y Endpoints principales

| Módulo | Ruta base | Acceso por rol | Descripción |
| :--- | :--- | :--- | :--- |
| **Auth** | `/auth` | Público (`/register`, `/login`), Autenticado (`/profile`) | Registro, inicio de sesión JWT y perfil actual |
| **Pacientes** | `/pacientes` | `RECEPCIONISTA` | CRUD completo de pacientes |
| **Médicos** | `/medicos` | `RECEPCIONISTA` | CRUD completo del directorio médico |
| **Citas** | `/citas` | `RECEPCIONISTA` (`POST`), Autenticados (`GET`) | Agendamiento validando paciente entre módulos y listado |
| **Users** | `/users` | `GERENCIA` | Administración de cuentas de usuario |
