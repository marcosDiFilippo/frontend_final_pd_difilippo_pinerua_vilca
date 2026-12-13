# PataSana — Clínica Veterinaria

> Sistema web de gestión para una clínica veterinaria: turnos, mascotas, tratamientos, historial clínico, pagos y usuarios, con vistas diferenciadas por rol.

**Trabajo Integrador Final — Plataformas de Desarrollo**  
**Integrantes:** Marcos Di Filippo · Daniela Piñerua · Gianluca Vilca

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![FullCalendar](https://img.shields.io/badge/FullCalendar-7-2563EB)](https://fullcalendar.io)
[![Axios](https://img.shields.io/badge/Axios-1-5A29E4?logo=axios&logoColor=white)](https://axios-http.com)

---

## Repositorios

| Componente | Repositorio |
|---|---|
| Frontend | [marcosDiFilippo/frontend_final_pd_difilippo_pinerua_vilca](https://github.com/marcosDiFilippo/frontend_final_pd_difilippo_pinerua_vilca) |
| Backend | [marcosDiFilippo/backend_final_pd_difilippo_pinerua_vilca](https://github.com/marcosDiFilippo/backend_final_pd_difilippo_pinerua_vilca) |

---

## Descripción general

**PataSana** es una Single Page Application (SPA) para la gestión integral de una clínica veterinaria. Toda la información se obtiene y se modifica a través de la API REST del backend; el frontend no utiliza mocks ni persiste datos de negocio en el navegador.

Cubre cuatro perfiles:

| Rol | Descripción |
|---|---|
| `client` | Cliente y dueño de mascotas: gestiona sus mascotas, turnos, tratamientos, historial y pagos. |
| `veterinarian` | Veterinario: agenda, turnos, tratamientos, sesiones, mascotas e historial. |
| `receptionist` | Recepción: agenda general, turnos, tratamientos, clientes y pagos. |
| `admin` | Administrador: panel, usuarios, turnos, tratamientos, historial, pagos y balance. |

---

## Stack tecnológico

| Categoría | Tecnología |
|---|---|
| UI | React 19 |
| Bundler / dev server | Vite 8 |
| Routing | React Router 7 |
| Calendario | FullCalendar 7 |
| Cliente HTTP | Axios |
| Íconos | Lucide React |
| Fechas | Temporal Polyfill |
| Linting | oxlint |
| Compilador | React Compiler mediante Babel |

Notas:

- El proyecto usa **JavaScript** con `jsconfig.json`; no usa TypeScript.
- Los estilos son **CSS plano colocalizado** por componente.
- El alias `@` apunta a `src/`.
- React Compiler está habilitado en `vite.config.js`.

---

## Requisitos previos

- Node.js 20.19+ o 22.12+.
- npm.
- Git.
- Backend de PataSana funcionando.
- MySQL preparado con el `script.sql` del backend.

---

## Puesta en marcha

### 1. Preparar el backend

```bash
git clone https://github.com/marcosDiFilippo/backend_final_pd_difilippo_pinerua_vilca.git
cd backend_final_pd_difilippo_pinerua_vilca
npm ci
```

Crear `.env` a partir de `.env.example` y completar los datos de MySQL y el secreto JWT.

El usuario de MySQL configurado en `DB_USER` necesita permisos para crear y recrear la base, porque `npm run db:setup` ejecuta un `script.sql` destructivo.

```bash
npm run db:setup
npm run dev
```

La API queda disponible en `http://localhost:3000`.

### 2. Levantar el frontend

```bash
git clone https://github.com/marcosDiFilippo/frontend_final_pd_difilippo_pinerua_vilca.git
cd frontend_final_pd_difilippo_pinerua_vilca
npm ci
```

Crear `.env` a partir de `.env.example`.

```bash
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

El backend debe estar corriendo para poder iniciar sesión y cargar cualquier pantalla protegida.

---

## Variables de entorno

Definidas en `.env` a partir de `.env.example`:

| Variable | Ejemplo | Descripción |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Base de la API. Con el proxy de Vite, `/api` redirige a `http://localhost:3000`. También puede usarse una URL absoluta. |
| `VITE_XSRF_COOKIE_NAME` | `csrf_token` | Nombre de la cookie CSRF. |
| `VITE_XSRF_HEADER_NAME` | `X-CSRF-Token` | Header enviado en las escrituras. |

Recomendación para desarrollo local:

```env
VITE_API_BASE_URL=/api
VITE_XSRF_COOKIE_NAME=csrf_token
VITE_XSRF_HEADER_NAME=X-CSRF-Token
```

`vite.config.js` incluye un proxy de `/api` hacia `http://localhost:3000`, por lo que no hace falta configurar CORS para el flujo local.

Si se usa una URL absoluta en producción, el backend debe permitir el origen del frontend mediante `CORS_ORIGIN`.

> Las variables `VITE_*` se incluyen en el bundle del cliente. No colocar secretos en ellas.

---

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR. |
| `npm run build` | Build de producción en `dist/`. |
| `npm run preview` | Sirve el build de producción localmente. |
| `npm run lint` | Análisis estático con oxlint. |

El frontend no tiene una suite automatizada de tests en esta versión. La validación se realiza con lint, build y pruebas funcionales sobre la API real.

---

## Credenciales de demostración

Los usuarios se cargan desde el `script.sql` del backend:

| Email | Contraseña | Rol | Nombre |
|---|---|---|---|
| `admin@patasana.com` | `Admin1234` | `admin` | Admin PataSana |
| `cliente@patasana.com` | `123456` | `client` | Daniela Piñerua |
| `veterinario@patasana.com` | `123456` | `veterinarian` | Marcos Di Filippo |
| `recepcion@patasana.com` | `123456` | `receptionist` | Gianluca Vilca |

> Son credenciales de demostración. No deben usarse en producción.

El administrador es redirigido a `/dashboard` después del login; el resto de los roles a `/home`.

---

## Roles y rutas

| Ruta | Página | Roles permitidos |
|---|---|---|
| `/` | Landing pública | Pública |
| `/login` | Login | Pública |
| `/register` | Registro de clientes | Pública |
| `/home` | Panel según rol | Todos los roles |
| `/dashboard` | Panel de administración | `admin` |
| `/schedule` | Agenda con FullCalendar | `veterinarian`, `receptionist` |
| `/pets` | Mascotas | `client`, `veterinarian` |
| `/appointments` | Turnos | `client`, `receptionist`, `admin` |
| `/treatments` | Tratamientos | `client`, `veterinarian`, `receptionist`, `admin` |
| `/treatments/:treatmentId` | Detalle del tratamiento | `client`, `veterinarian`, `receptionist`, `admin` |
| `/history` | Historial clínico | `client`, `veterinarian`, `admin` |
| `/payments` | Pagos y balance | `client`, `receptionist`, `admin` |
| `/profile` | Perfil y cambio de contraseña | Todos los roles |
| `/users` | Administración de usuarios | `admin` |
| `/clients` | Clientes y mascotas | `receptionist` |
| `*` | Página no encontrada | — |

### Protección de rutas

- `ProtectedRoute` verifica que exista sesión.
- Si no hay sesión, redirige a `/`.
- Si el rol no está autorizado, redirige a `/home`.
- Las rutas con más de un rol usan componentes de despacho en `App.jsx` para renderizar la página correspondiente.

---

## Arquitectura del proyecto

```text
frontend/
├── index.html
├── vite.config.js
├── jsconfig.json
├── .oxlintrc.json
├── .env.example
├── public/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── api/
    │   ├── api.js          # Axios, cookies, CSRF y normalización de errores
    │   └── session.js      # Detección de sesión expirada y redirección
    ├── css/
    │   ├── variables.css
    │   └── global.css
    ├── utils/
    │   └── dates.js
    ├── components/         # Sistema de diseño compartido
    │   ├── AppLayout/
    │   ├── Sidebar/
    │   ├── Navbar/
    │   ├── NavItem/
    │   ├── BrandMark/
    │   ├── PageHeader/
    │   ├── Button/
    │   ├── EditButton/
    │   ├── DeleteButton/
    │   ├── Card/
    │   ├── Badge/
    │   ├── StatCard/
    │   ├── Table/
    │   ├── ProgressBar/
    │   ├── Input/
    │   ├── Select/
    │   ├── Textarea/
    │   ├── FormField/
    │   ├── FilterBar/
    │   ├── Modal/
    │   ├── ConfirmDialog/
    │   ├── Toast/
    │   ├── EmptyState/
    │   └── Spinner/
    └── features/
        ├── auth/
        ├── landing/
        ├── home/
        ├── pets/
        ├── appointments/
        ├── treatments/
        ├── history/
        ├── payments/
        ├── users/
        └── profile/
```

Cada feature encapsula sus componentes, estilos, constantes y su `api.js`. Los imports externos usan el barrel `index.js` de cada feature.

---

## Capa de datos

### Axios

`src/api/api.js` centraliza la comunicación:

```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: import.meta.env.VITE_XSRF_COOKIE_NAME || 'csrf_token',
  xsrfHeaderName: import.meta.env.VITE_XSRF_HEADER_NAME || 'X-CSRF-Token',
});
```

Todas las features consumen endpoints reales. No hay fixtures JSON, `localStorage` ni modo mock.

### Envelope de respuesta

Las respuestas exitosas usan:

```json
{
  "success": true,
  "data": {}
}
```

Los listados agregan `meta` con paginación. Los errores usan:

```json
{
  "success": false,
  "error": {
    "code": "CODIGO",
    "message": "Descripción",
    "details": [],
    "requestId": "..."
  }
}
```

### Sesión expirada

Si una request devuelve un error de sesión:

- `401 UNAUTHORIZED`
- `401 INVALID_TOKEN`
- `401 TOKEN_REVOKED_OR_EXPIRED`
- `403 ACCOUNT_DISABLED`

el interceptor:

1. Ejecuta `window.location.replace('/')`.
2. Evita que el error llegue a los `catch` de la UI.

El usuario vuelve al inicio sin ver mensajes técnicos de autenticación. Los errores de credenciales incorrectas y de contraseña actual incorrecta sí se muestran en sus formularios.

---

## Autenticación

- El backend emite un JWT propio y lo envía en la cookie `access_token` HttpOnly.
- La cookie CSRF es `csrf_token` y se envía en el header `X-CSRF-Token` en las escrituras.
- El access token dura 15 minutos.
- No hay refresh token.
- `AuthContext` mantiene el usuario en memoria y lo recupera con `GET /auth/me` al cargar la aplicación.
- `ProtectedRoute` protege las rutas.
- El frontend no guarda tokens ni contraseñas en `localStorage`.

La especificación completa está en `backend/AUTH.md`.

---

## Funcionalidades

### Cliente

- Panel con próximos turnos, mascotas, tratamientos y pagos.
- Alta, edición y consulta de sus mascotas.
- Solicitud y cancelación de turnos.
- Consulta de tratamientos e historial clínico.
- Consulta de pagos y saldo.

### Veterinario

- Agenda diaria, semanal y mensual.
- Consulta y gestión de sus turnos.
- Confirmación, atención con notas y edición de turnos propios.
- Creación y seguimiento de tratamientos y sesiones.
- Consulta de mascotas e historial clínico.

### Recepción

- Agenda general con filtro por veterinario.
- Creación, reprogramación, edición y eliminación de turnos.
- Drag & drop y resize de turnos.
- ABM de tratamientos de todos los veterinarios.
- Agendamiento de sesiones, edición de observaciones y cancelación de tratamientos.
- Consulta de clientes y mascotas.
- Registro, edición y eliminación de pagos.
- Confirmación y atención de turnos.

### Administrador

- Panel general.
- Administración de usuarios y roles.
- ABM de tratamientos de todos los veterinarios.
- Supervisión de turnos, tratamientos, historial y pagos.
- Reportes y balance.

---

## Agenda

La agenda de `/schedule` usa FullCalendar 7 e incluye:

- Vistas **Día**, **Semana** y **Mes**.
- Navegación anterior, siguiente, hoy y selector de período.
- Filtro por veterinario para recepción.
- Búsqueda por mascota, cliente, motivo o tratamiento.
- Filtros por estado con contadores:
  - Todos.
  - Pendiente.
  - Confirmado.
  - Realizado.
  - Cancelado.
- Modal de detalles con acciones según rol y estado:
  - Confirmar.
  - Marcar realizado con notas obligatorias.
  - Editar.
  - Eliminar con confirmación.
  - Ver tratamiento para veterinarios.
- Reprogramación mediante **drag & drop** para recepción.
- Cambio de duración mediante **resize** en bloques de 30 minutos.
- Reversión automática y toast si la API rechaza el cambio.
- Ocultamiento de la fila “Todo el día”.
- Horario de atención de 09:00 a 17:30.

---

## Tratamientos

La gestión de tratamientos se adapta al rol:

| Rol | Alcance |
|---|---|
| `client` | Consulta los tratamientos de sus mascotas, sin edición. |
| `veterinarian` | ABM de sus propios tratamientos y sesiones. |
| `receptionist` | ABM de tratamientos de todos los veterinarios. |
| `admin` | ABM de tratamientos de todos los veterinarios. |

La página de gestión permite:

- Listar todos los tratamientos con mascota, propietario, veterinario, sesiones, inicio y estado.
- Crear un tratamiento eligiendo veterinario responsable.
- Ver el detalle.
- Editar nombre, observaciones, cantidad de sesiones y fecha de inicio.
- Agendar sesiones.
- Cancelar el tratamiento.
- Eliminar el tratamiento con confirmación.

El veterinario no ve ni puede operar tratamientos de otros profesionales. El backend refuerza esa restricción aunque se intente acceder por URL o API.

---

## Sistema de diseño

Componentes reutilizables principales:

- Layout: `AppLayout`, `Sidebar`, `Navbar`, `PageHeader`.
- Acciones: `Button`, `EditButton`, `DeleteButton`.
- Formularios: `Input`, `Select`, `Textarea`, `FormField`.
- Datos: `Card`, `Badge`, `Table`, `StatCard`, `ProgressBar`, `EmptyState`.
- Feedback: `Modal`, `ConfirmDialog`, `Toast`, `Spinner`.
- Filtros: `FilterBar`.

Características:

- Tokens de color, espaciado, tipografía, sombras y transiciones en `variables.css`.
- Componentes accesibles con foco, etiquetas y cierre con `Escape`.
- Modales con bloqueo de scroll, focus trap y soporte para modales anidados.
- Botones con íconos alineados horizontalmente.
- Diseño responsive con sidebar off-canvas en pantallas pequeñas.

---

## Reglas de negocio destacadas

- Turnos en bloques de 30 minutos.
- La agenda cierra a las 17:30; el turno completo debe terminar antes o a esa hora.
- Un veterinario no puede tener turnos superpuestos.
- Los turnos cancelados no bloquean horarios.
- Completar un turno requiere notas.
- Un cliente solo puede cancelar sus propios turnos antes del inicio.
- Recepción y administración pueden gestionar turnos de cualquier veterinario.
- El veterinario solo opera sus propios turnos y tratamientos.
- Un turno puede tener varios pagos parciales.
- Los pagos no pueden superar el importe del turno.
- El historial clínico se deriva de turnos completados y tratamientos; no tiene tabla propia.

---

## Calidad

- `npm run lint`: oxlint.
- `npm run build`: build de Vite.
- Backend: 153 tests con `node:test`.
- Pruebas funcionales manuales sobre la API real.

No hay suite automatizada de frontend ni cobertura configurada en esta versión.

---

## Build y despliegue

```bash
npm run build
npm run preview
```

El resultado queda en `dist/`.

Para desplegar:

- Configurar `VITE_API_BASE_URL` con la URL pública de la API.
- Configurar `CORS_ORIGIN` en el backend con el origen del frontend.
- Servir `index.html` para cualquier ruta interna (fallback SPA).
- Usar HTTPS en producción.
- No incluir secretos en variables `VITE_*`.

---

## Limitaciones conocidas

- Sin suite automatizada de tests de frontend.
- Sin refresh token: la sesión expira a los 15 minutos y obliga a volver a iniciar sesión.
- Sin pasarela de pagos online; los pagos se registran manualmente.
- Sin notificaciones en tiempo real.
- Sin carga de fotos de mascotas.
- Sin paginación visible en todas las tablas; los listados usan límites acotados.

---

## Autores

| Nombre | Rol |
|---|---|
| Marcos Di Filippo | Desarrollo full stack |
| Daniela Piñerua | Desarrollo full stack |
| Gianluca Vilca | Desarrollo full stack |

Repositorio del frontend: [marcosDiFilippo/frontend_final_pd_difilippo_pinerua_vilca](https://github.com/marcosDiFilippo/frontend_final_pd_difilippo_pinerua_vilca)

---

**PataSana — Trabajo Integrador Final · Instituto Da Vinci**
