# Arquitectura (Frontend)

> Las secciones marcadas **(objetivo)** describen cómo debe quedar el sistema y todavía existen solo como stub (`TODO` en el archivo). Las completa el feature indicado. Al implementarlas, quita la marca.

## Vista general

```
Navegador (http://localhost:5173)
 │
 ├─ RouterProvider ─ router.jsx ─┬─ AuthLayout ─ LoginPage / RegisterPage           (públicas)
 │                               └─ ProtectedRoute ─ AppLayout ─ ProtectedRoute(rol/permiso) ─ <Page>
 │
 │  <Page>  ──usa──►  hooks (useFetch, useForm, …)  ──llaman──►  services/<x>Service.js
 │    │                                                              │
 │    └─ components/ (presentación, sin llamadas al API)             ▼
 │                                                     api/axiosClient.js  (+ Bearer token)
 │                                                              │
 └─ Contextos globales: AuthProvider (sesión) · NotificationProvider (snackbar)
                                                                │  HTTP + JSON, CORS
                                                                ▼
                    Backend: http://localhost:8080/finanzas-personales/rest/**  (Spring Boot, JWT)
```

Flujo de una pantalla: la página pide datos con `useFetch(() => xService.getAll(params), [deps])`, los pinta con componentes reutilizables y, en las acciones, llama al servicio, muestra el resultado con `useNotification` y recarga con `reload()`.

## Stack

| Pieza | Versión | Notas |
|-------|---------|-------|
| React | 19.3 | `use(Context)` y `<Context value>` como Provider (React 19). |
| Vite | 8 | `npm run dev` en el puerto 5173 (único origen permitido por CORS en el backend). Variables con prefijo `VITE_`. |
| React Router | 8.5 (`react-router`) | Modo data: `createBrowserRouter` + `RouterProvider` de `react-router/dom`. **Nunca** `react-router-dom`. |
| Axios | 1.21 | Una sola instancia en `api/axiosClient.js`. |
| jwt-decode | 4 | Solo para leer claims; la validez real la decide el backend. |
| MUI | 9 (`@mui/material`, `@mui/icons-material`, Emotion) | Única librería de UI. `Button` trae la prop `loading`. |
| MUI X Charts | 9 | Gráficas de dashboard y reportes. |
| Roboto | `@fontsource/roboto` 400/500/700 | Importada en `main.jsx`. |
| ESLint | 10 + `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `@eslint-react/eslint-plugin` (preset `strict`) | `eslint-plugin-react` no soporta ESLint 10. |

No se agregan dependencias sin que un plan aprobado lo pida y lo justifique.

## Capas y carpetas (`src/`)

| Carpeta | Contenido | Regla | Feature |
|---------|-----------|-------|---------|
| `api/` | `axiosClient.js`: instancia con `baseURL = VITE_API_URL`, interceptor de request que agrega el token e interceptor de response de 401 (`setUnauthorizedHandler`). | Nadie más importa `axios`. | `front-foundation` |
| `services/` | Un archivo por recurso del backend (`<recurso>Service.js`), una función `async` por endpoint que devuelve `res.data`. | Sin estado, sin `try/catch`, sin UI. Los errores suben a quien llama. | cada feature |
| `context/` | `AuthContext.js` + `AuthProvider.jsx`; `NotificationContext.js` + `NotificationProvider.jsx`. El objeto de contexto va en `.js` aparte por `react-refresh/only-export-components`. | Solo estado realmente global. | `auth`, `front-foundation` |
| `hooks/` | `useAuth`, `useNotification`, `useFetch`, `useForm`, `useDebounce` y los que agregue un plan. | Un hook = una responsabilidad; empieza por `use` y llama a otros hooks. | varios |
| `router/` | `router.jsx` (árbol de rutas) y `ProtectedRoute.jsx` (wrapper). | Toda ruta nueva se registra aquí. | `auth` |
| `layouts/` | `AppLayout` (AppBar + Drawer + `<Outlet />`) con `NavList` (menú filtrado) y `UserMenu` (nombre, Perfil, Cerrar sesión), `AuthLayout` (pantalla dividida) con `AuthBrand`, `navItems.js` (menú con el rol o permiso de cada ítem y el ítem fijo `PROFILE_ITEM`). | El menú oculta lo que el usuario no puede abrir; el ítem fijo «Perfil» (sin rol ni permiso) es visible para toda sesión. | `front-foundation` |
| `components/` | Componentes reutilizables de presentación (`DataTable`, `FormDialog`, `ConfirmDialog`, `StatCard`, `MoneyText`, …). | No llaman servicios ni leen contextos de dominio; todo entra por props. Solo se suben aquí si los usan ≥ 2 features. | `ui-kit`, `data-display`, `front-foundation` |
| `pages/<feature>/` | `<Nombre>Page.jsx` (una por ruta) y, si hace falta, `components/` propios de esa página (`AccountForm.jsx`). | La página orquesta: datos, acciones, permisos y navegación. | cada feature |
| `theme/theme.js` | `createTheme`: paleta, tipografía, `shape` y overrides. | Única fuente de colores. | `front-foundation` |
| `utils/` | `session` (token), `authorities` (`hasRole`, `hasPermission`), `homeRoute` (`getHomeRoute`: ruta de inicio de una sesión, regla única que reutiliza el login), `apiError` (lectura de `ProblemDetail`), `format` (dinero y fechas). | Funciones puras, sin React. | varios **(objetivo: solo `format`)** |
| `constants/` | `domainCodes.js`: códigos del dominio → etiqueta en español y color. | Los códigos no se escriben sueltos en las páginas. | `data-display` **(objetivo: solo `CATEGORY_TYPES`)** |

## Rutas

| Ruta | Página | Protección |
|------|--------|------------|
| `/login`, `/register` | `LoginPage`, `RegisterPage` | Públicas (`AuthLayout`; con sesión activa redirige a `location.state?.from` si existe y, si no, a la ruta de inicio). |
| `/profile` | `ProfilePage` | Autenticado. |
| `/`, `/accounts`, `/categories`, `/transactions`, `/recurring`, `/budgets`, `/debts`, `/debts/:debtId`, `/reports` | Finanzas | `FINANCE_READ`. |
| `/savings-plans`, `/savings-plans/invitations`, `/savings-plans/:planId` | Ahorro | `SAVINGS_MANAGE`. |
| `/admin/currencies`, `/admin/academic-programs`, `/admin/account-types` | Administración | Rol `ADMIN`. |
| `/forbidden`, `*` | 403, 404 | Públicas. Botones según la sesión: sin sesión «Iniciar sesión»; con `FINANCE_READ` «Volver al inicio»; sin `FINANCE_READ` «Ir a mi perfil» y «Cerrar sesión». |

**Ruta de inicio** de una sesión: `/` si tiene `FINANCE_READ`; si no, `/profile`. La usan el destino tras el login (sin `state.from`), la redirección de `AuthLayout` con sesión activa (que antes respeta `state.from`, así el login no navega por su cuenta) y los botones de 403/404. `sin.permisos` ve en `/profile` el aviso «Tu cuenta aún no tiene permisos asignados.».

`ProtectedRoute`, como `element` de una ruta sin `path` o con `path` padre:

- Sin sesión válida → `<Navigate to="/login" replace state={signedOut ? undefined : { from: location }} />`; tras el login se vuelve a `from` (`AuthLayout` redirige a él). Tras un «Cerrar sesión» explícito (`signedOut`) no se guarda `from`.
- Con sesión pero sin el rol (`roles`, basta uno) o sin los permisos (`permissions`, todos) → `<Navigate to="/forbidden" replace />`.
- Con acceso → `<Outlet />`.

Los wrappers se anidan: el exterior exige sesión y los interiores, rol o permiso.

## Sesión y token


| Aspecto | Decisión |
|---------|----------|
| Obtención | `POST /public/auth/login` `{ email, password }` → `{ accessToken }`. |
| Almacenamiento | `localStorage['token']`. Solo `utils/session.js` lo lee o escribe (`readSession`, `getToken`, `saveToken`, `clearToken`). `getToken()` devuelve el texto crudo o `null`. |
| Claims | `sub` (email), `accountId`, `name`, `authorities` (`ROLE_ADMIN`/`ROLE_USER` y permisos), `iat`, `exp`. `readSession()` decodifica con `jwt-decode` y devuelve `null` si falta, no se puede decodificar o `exp * 1000 <= Date.now()`. |
| Estado | `AuthProvider` guarda `user` (claims decodificados) con `useState(readSession)`. Expone `{ user, isAuthenticated, login, logout, signedOut }` con `useMemo`. |
| Envío | Interceptor de **request** en `axiosClient`: lee el token en cada petición (así login y logout aplican sin recargar) y pone `Authorization: Bearer <token>` solo si `readSession()` no es `null` (un token vencido no se envía). Ningún servicio arma ese header. |
| 401 | Interceptor de **response** registrado **una sola vez** en `api/axiosClient.js` (nivel de módulo), que expone `setUnauthorizedHandler(handler)`. `AuthProvider` asigna el handler en un `useEffect` (`() => logout('expired')`; `null` en la limpieza). Ante 401 de cualquier endpoint **excepto** `/public/auth/login` (ahí 401 significa credenciales inválidas y no llama al handler) y solo si hay token guardado: `logout('expired')` y aviso «Tu sesión expiró. Inicia sesión de nuevo.». `AuthProvider` está fuera de `RouterProvider` (ver `main.jsx`) y no puede usar `useNavigate`: la redirección a `/login` la hace `ProtectedRoute` al quedar `user` en `null`. |
| Vencimiento | Además del 401, `AuthProvider` programa un `setTimeout` hasta `exp` que hace `logout('expired')` (mismo aviso que el 401); se limpia al desmontar o al cambiar el token. |
| Logout | `logout(reason?)`: `clearToken()` + `setUser(null)`; `ProtectedRoute` redirige a `/login`. Con `reason = 'expired'` (401 o `exp`) muestra el aviso y conserva `state.from`; sin motivo (botón) activa `signedOut` y no lo conserva. El botón «Cerrar sesión» de `AppLayout` además navega a `/login` sin `state.from`. No hay endpoint de logout (API stateless). |
| Autorización en la UI | `hasRole(user, 'ADMIN')` y `hasPermission(user, 'FINANCE_WRITE')` sobre `user.authorities`. Solo ocultan o deshabilitan; **el backend decide** (403 siempre se maneja). |
| Cuenta desactivada | El backend recarga el usuario en cada petición: el siguiente request responde 401 y aplica la regla de arriba. |

## Estado

- **Global (Context API):** sesión (`AuthProvider`) y notificaciones (`NotificationProvider`). Nada más.
- **Datos del servidor:** locales a cada página, con `useFetch`. No se cachean entre páginas; al volver a una ruta se pide de nuevo.
- **UI efímera** (diálogo abierto, fila seleccionada, filtros): `useState` en la página.
- **Por qué no Redux/Zustand:** el estado compartido es pequeño (sesión y snackbar) y cambia poco; los datos del servidor pertenecen a cada pantalla y su fuente de verdad es el backend. Un store global duplicaría esa fuente y añadiría boilerplate sin resolver un problema real. Si algún plan necesita compartir datos de servidor entre pantallas, lo propone como cambio a este documento.

## Manejo de errores del API

El backend responde `ProblemDetail` (RFC 9457, `application/problem+json`):

```json
{ "type": "about:blank", "title": "Bad Request", "status": 400,
  "detail": "La solicitud tiene campos inválidos.",
  "instance": "/finanzas-personales/rest/transactions",
  "errors": { "amount": "El monto debe ser mayor que cero." } }
```

`utils/apiError.js` es la única lectura de ese formato:

- `getErrorMessage(error)` → `detail` si existe; si no, un mensaje por estado (tabla de abajo); sin `error.response` (backend caído, CORS, red) → «No se pudo conectar con el servidor.».
- `getFieldErrors(error)` → `errors` (objeto `campo → mensaje`) o `{}`.

| Estado | Cuándo | Cómo se muestra |
|--------|--------|-----------------|
| 400 con `errors` | Bean Validation | Cada mensaje en el `helperText` de su campo (`useForm.setFieldErrors`) y `detail` en un `Alert` arriba del formulario. El diálogo sigue abierto. |
| 400 sin `errors` | Regla de negocio, JSON o parámetro inválido | `Alert` en el formulario si viene de un formulario; si no, notificación `error` con `detail`. |
| 401 | Login | Mensaje en el formulario («Credenciales inválidas.», del `detail`). |
| 401 | Cualquier otro endpoint (sin cuerpo) | Interceptor de `axiosClient` (handler de `AuthProvider`): logout + aviso; `ProtectedRoute` lleva a `/login`. Las páginas no lo manejan. |
| 403 | Sin el permiso | En una acción: notificación `warning` con `detail` o «No tienes permiso para realizar esta acción.». Al cargar una página: `ErrorAlert` con severidad `warning` y sin «Reintentar». No cierra sesión. |
| 404 | Recurso inexistente o ajeno | En una página de detalle (`/debts/:debtId`, `/savings-plans/:planId`): `EmptyState` «No encontramos este recurso» con botón para volver al listado. En una acción: notificación `error` y `reload()`. |
| 409 | Duplicado o con dependientes | Notificación `error` (o `Alert` en el formulario) con `detail` tal cual: el backend ya redacta el motivo. |
| 500 / sin respuesta | Error no controlado o red | Notificación `error` con mensaje genérico. En la carga de una página: `ErrorAlert` con «Reintentar» (`reload`). |

Reglas:

- **Carga** de datos (`useFetch`): el error se muestra en la página con `ErrorAlert`, no como notificación.
- **Acciones** (crear, editar, eliminar, confirmar): éxito → notificación `success` con un texto corto («Cuenta creada.»); error → según la tabla.
- Nunca se muestra el `title`, el `status` crudo ni el stack de Axios al usuario.

## Contrato con el backend

| Aspecto | Valor |
|---------|-------|
| Base URL | `VITE_API_URL=http://localhost:8080/finanzas-personales/rest` (`.env`, no versionado; `.env.example` sí). Los servicios escriben rutas **sin** `/rest`: `api.get('/accounts')`. |
| Fuente de verdad | `../finanzas-personales/.claude/plan/<feature>.md` (sección «Contrato de la API»: endpoints `E1…En`, DTOs, códigos) y Swagger en `http://localhost:8080/finanzas-personales/swagger-ui.html`. El frontend **no** inventa endpoints ni campos. |
| JSON | camelCase; fechas `yyyy-MM-dd`; montos numéricos con 2 decimales, siempre positivos (el signo lo da `categoryType`). Relaciones: se envía el id (`categoryId`), se recibe id + datos para pintar (`categoryName`). Nunca se envía `accessAccountId` ni el dueño: sale del token. |
| Paginación | Solo `GET /transactions`: params `page`, `size` (20 por defecto, 100 máx.), `sort=date,desc` o `amount,asc`. Respuesta `{ content: [...], page: { size, number, totalElements, totalPages } }`. El resto de listados son arreglos. |
| Éxitos | `GET` 200, `POST` 201 (cuerpo creado), `PUT` 200, `DELETE` 204 sin cuerpo, acciones `POST`/`PATCH` 200. |
| Zona horaria | El negocio usa `America/Bogota`. «Hoy» y el mes en curso del frontend se calculan en esa zona (`utils/format`), nunca con `new Date().toISOString()` (UTC). |

Mapa de recursos por feature del frontend:

| Feature | Recursos del backend |
|---------|---------------------|
| `auth` | `/public/auth/login`, `/public/auth/register`, `/public/currencies`, `/public/academic-programs` |
| `profile` | `/me`, `/me/settings`, `/me/password` |
| `admin-catalogs` | `/currencies`, `/academic-programs`, `/account-types` |
| `accounts-categories` | `/account-types` (lectura), `/accounts`, `/accounts/{id}/balance`, `/accounts/balance`, `/categories` |
| `transactions` | `/transactions`, `/recurring-transactions`, `/recurring-transactions/{id}/confirm` |
| `budgets` | `/budgets`, `/budgets/{id}/execution`, `/budgets/execution`, `/budgets/suggestions`, `/budgets/suggestions/confirm` |
| `debts` | `/debts`, `/debts/summary`, `/debts/{id}/balance`, `/debts/{debtId}/payments` |
| `savings-plans` | `/savings-plans` y sus sub-recursos `progress`, `close`, `archive`, `invitations`, `participants`, `contributions` |
| `dashboard-reports` | `/reports/monthly-summary`, `/reports/expenses-by-category`, `/reports/income-vs-expenses`, `/reports/savings-evolution` |

## Estructura de carpetas

```
finanzas-personales-front/
├── AGENTS.md / CLAUDE.md        # Índice para agentes (CLAUDE.md importa AGENTS.md)
├── CONTRIBUTING.md              # División del trabajo y flujo en GitHub
├── README.md
├── .claude/                     # memory, skills, specs, plan, tasks (SDD)
├── .env.example                 # VITE_API_URL
├── eslint.config.js
├── index.html
├── vite.config.js
└── src/
    ├── main.jsx                 # ThemeProvider → Notification → Auth → RouterProvider
    ├── index.css                # Solo estilos globales mínimos
    ├── api/  services/  context/  hooks/  router/  layouts/
    ├── components/  pages/  theme/  utils/  constants/
```
