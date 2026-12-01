# Tasks: Base del frontend (front-foundation)

| Campo | Valor |
|-------|-------|
| Slug | `front-foundation` |
| Plan | [`plan/front-foundation.md`](../plan/front-foundation.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-foundation` |
| Estado | Implementado |
| Bloqueos externos | T11 a T14 (Entrega 2) necesitan `AuthProvider` con `user`, `isAuthenticated` y `logout` (`auth`). T01 a T10 (Entrega 1) no tienen bloqueos. |

**Nota de verificación (utilidades sin pantalla):** para comprobar T01 a T05 desde la consola del navegador, agrega **temporalmente** en `src/main.jsx` `import.meta.env.DEV && Object.assign(window, { session, api, ... })` con los módulos que pruebes y **no lo incluyas en el commit** (`git restore src/main.jsx` antes de commitear). Usa el backend real (`dev`, base recién iniciada) y la contraseña `password123` de las cuentas semilla.

## Progreso

**Entrega 1 — sin sesión**

- [x] T01 — `utils/session`: leer, validar y guardar el token [P]
- [x] T02 — `utils/apiError`: mensajes y errores por campo [P]
- [x] T03 — `utils/authorities`: `hasRole` y `hasPermission` [P]
- [x] T04 — `utils/homeRoute`: ruta de inicio de una sesión
- [x] T05 — Interceptor de request en `axiosClient`
- [x] T06 — Notificaciones: `NotificationProvider` y `useNotification` [P]
- [x] T07 — Tema: paleta con contraste, tipografía y overrides [P]
- [x] T08 — `LoadingButton` [P]
- [x] T09 — `EmptyState` [P]
- [x] T10 — `ErrorAlert`

**Entrega 2 — layouts y páginas que leen la sesión**

- [x] T11 — Menú: `navItems.js` con «Perfil» fijo y `AppLayout` con Drawer responsive
- [x] T12 — Barra superior: menú de usuario y «Cerrar sesión»
- [x] T13 — `AuthLayout` con pantalla dividida y redirección
- [x] T14 — Páginas 403 y 404 según la sesión
- [x] T15 — Verificación final

---

## T01 — `utils/session`: leer, validar y guardar el token

**Cubre:** plan §7 (`utils/session.js`), HU-01, RN-01, RN-08, RN-16, CA-01 a CA-04, CA-53
**Depende de:** —

**Archivos**

- `[modificar]` `src/utils/session.js`

**Cambios**

- Agregar `getToken()`: `localStorage.getItem(TOKEN_KEY)` dentro de `try/catch`; si el almacenamiento falla, devuelve `null`.
- Implementar `readSession()`: sin token → `null`; `jwtDecode(token)` dentro de `try/catch` → `null` si no decodifica; `null` si no hay `exp` o `exp * 1000 <= Date.now()`; si no, devuelve los claims.
- `saveToken` y `clearToken` sin cambios. Actualizar el JSDoc (quitar el `TODO`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Consola (nota de verificación): guardar el token de `laura.perez` (login por Postman o `api.post`) con `saveToken` → `readSession()` devuelve `sub`, `accountId`, `name`, `authorities`, `iat`, `exp` (CA-01).
- `saveToken('abc')` y un JWT cortado a la mitad → `readSession()` da `null` sin excepción (CA-02); `clearToken()` → `null` sin recargar (CA-04).
- Token con `exp` pasado → `readSession()` es `null` y `getToken()` devuelve el texto guardado; sin token, `getToken()` es `null` (CA-03, CA-53).

**Commit:** `feat(foundation): read and validate the session token (front-foundation T01)`

---

## T02 — `utils/apiError`: mensajes y errores por campo

**Cubre:** plan §7 (`utils/apiError.js`), §9, HU-03, RN-04, RN-05, RN-07, CA-09 a CA-15
**Depende de:** —

**Archivos**

- `[modificar]` `src/utils/apiError.js`

**Cambios**

- Constante `STATUS_MESSAGES` con los textos de RN-04 (400, 401, 403, 404, 409) y un texto para 5xx.
- `getErrorMessage(error)`: error que no es de Axios (`error?.isAxiosError !== true`) → «Ocurrió un error inesperado.»; sin `error.response` → «No se pudo conectar con el servidor.»; `data?.detail` (texto no vacío) → `detail`; si no, el texto por estado; estado desconocido → «Ocurrió un error inesperado.». Nunca `title`, `status` ni texto de Axios.
- `getFieldErrors(error)`: devuelve `data.errors` si es un objeto plano; si no, `{}`.
- Respetar `complexity ≤ 10` (extraer una función auxiliar si hace falta).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Consola, con backend encendido: `POST /public/auth/login` con clave errónea → `getErrorMessage` = «Credenciales inválidas.» (CA-15). `POST /public/auth/login` con cuerpo vacío → `getFieldErrors` devuelve el objeto `campo → mensaje` y `getErrorMessage` = «La solicitud tiene campos inválidos.» (CA-09, CA-10).
- `GET /me` sin token → `getFieldErrors` = `{}` y mensaje «Tu sesión expiró. Inicia sesión de nuevo.» (CA-11). `GET /ruta-que-no-existe` → texto por estado (CA-12).
- Backend apagado → «No se pudo conectar con el servidor.» (CA-13). `getErrorMessage(new Error('x'))` y `getErrorMessage(undefined)` → «Ocurrió un error inesperado.» sin excepción (CA-14).

**Commit:** `feat(foundation): read ProblemDetail errors in apiError (front-foundation T02)`

---

## T03 — `utils/authorities`: `hasRole` y `hasPermission`

**Cubre:** plan §7 (`utils/authorities.js`), §10, HU-04, RN-02, RN-11, R-2, CA-16 a CA-20
**Depende de:** —

**Archivos**

- `[modificar]` `src/utils/authorities.js`

**Cambios**

- `hasRole(user, role)`: `Boolean(user && role && user.authorities?.includes(\`ROLE_${role}\`))`.
- `hasPermission(user, permission)`: `Boolean(user && permission && !permission.startsWith('ROLE_') && user.authorities?.includes(permission))`.
- Mantener `ROLES` y `PERMISSIONS`; actualizar el JSDoc (quitar el `TODO`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Consola con `readSession()` de cada cuenta: `laura.perez` → `hasPermission(u, 'FINANCE_WRITE')` verdadero y `hasRole(u, 'USER')` verdadero, `hasRole(u, 'ADMIN')` falso (CA-16, CA-17). `admin.sistema` → `hasRole(u, 'ADMIN')` verdadero. `sin.permisos` → todo falso (CA-18).
- `hasRole(null, 'USER')`, `hasPermission(null, 'X')`, `hasRole(u, undefined)` → falso sin excepción (CA-19). `hasPermission(u, 'ADMIN')` y `hasPermission(u, 'ROLE_ADMIN')` → falso (CA-20).

**Commit:** `feat(foundation): add role and permission helpers (front-foundation T03)`

---

## T04 — `utils/homeRoute`: ruta de inicio de una sesión

**Cubre:** plan §7 (`utils/homeRoute.js`), RN-15, CA-38, CA-56
**Depende de:** T03

**Archivos**

- `[nuevo]` `src/utils/homeRoute.js`
- `[modificar]` `.claude/memory/architecture.md` (registrar `homeRoute` en la tabla de `utils/`)

**Cambios**

- `getHomeRoute(user)`: `'/'` si `hasPermission(user, PERMISSIONS.FINANCE_READ)`; si no, `'/profile'`. Función pura con JSDoc y responsable.
- En `architecture.md`, agregar `homeRoute` a la fila `utils/` y nombrarla como la regla única que reutilizará el login de `auth`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Consola: `getHomeRoute(readSession())` da `'/'` para `laura.perez` y `admin.sistema`, y `'/profile'` para `sin.permisos` y para `null`.

**Commit:** `feat(foundation): add home route helper (front-foundation T04)`

---

## T05 — Interceptor de request en `axiosClient`

**Cubre:** plan §4, HU-02, RN-08, RN-09, RN-13, RN-16, CA-05 a CA-08, CA-54
**Depende de:** T01

**Archivos**

- `[modificar]` `src/api/axiosClient.js`
- `[modificar]` `.claude/memory/architecture.md` (quitar **(objetivo: interceptor)** de `api/`)

**Cambios**

- Importar `getToken` y `readSession` de `../utils/session`.
- `api.interceptors.request.use((config) => { ... return config; })`: si `readSession() !== null`, asignar `config.headers.Authorization = \`Bearer ${getToken()}\``; si no, no tocar el header. Se lee en cada petición, no al crear la instancia.
- No agregar ningún header propio (RN-13) ni interceptor de response (es de `auth`). Actualizar el JSDoc: quedan como `TODO` solo los de `auth`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Con sesión de `laura.perez`: `api.get('/me')` → Network muestra `Authorization: Bearer …` y responde 200 (CA-05).
- Sin sesión: `api.post('/public/auth/login', …)` sale sin `Authorization` y el preflight CORS pasa (CA-06).
- Token vencido guardado: `api.get('/me')` sale sin `Authorization` y responde 401 sin cuerpo (CA-54).
- `saveToken` / `clearToken` y otra petición sin recargar → usa el token nuevo y luego ninguno (CA-07). Backend apagado → el error llega sin `response` (CA-08).

**Commit:** `feat(foundation): send bearer token from the request interceptor (front-foundation T05)`

---

## T06 — Notificaciones: `NotificationProvider` y `useNotification`

**Cubre:** plan §5, §7, §9, §11, HU-05, RN-12, R-3, CA-21 a CA-25
**Depende de:** — (usa los colores del tema; cualquier valor de T07 sirve)

**Archivos**

- `[modificar]` `src/context/NotificationProvider.jsx`
- `[modificar]` `src/context/NotificationContext.js` (si hace falta ajustar el valor por defecto)
- `[modificar]` `src/hooks/useNotification.js`

**Cambios**

- `NotificationProvider`: `useState({ open: false, message: '', severity: 'info' })`; `notify(message, severity = 'info')` con `useCallback` que **reemplaza** el aviso (C-06); `handleClose(_event, reason)` ignora `reason === 'clickaway'`; valor con `useMemo`.
- Renderizar un único `<Snackbar autoHideDuration={5000}>` con `<Alert variant="filled" severity onClose>`; anclaje abajo-izquierda en escritorio y ancho completo en móvil (`sx` con breakpoints); `Alert` con `width: '100%'` y `wordBreak: 'break-word'` para textos largos.
- `useNotification`: lanzar `Error('useNotification debe usarse dentro de <NotificationProvider>')` si el contexto es `null`, como `useAuth`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Desde una página temporal local (no commitear) o la consola: `notify('Cuenta creada.', 'success')` → aviso verde con ese texto, se cierra solo en unos 5 s (CA-21).
- Cada severidad (`success`, `error`, `warning`, `info`) muestra su color del tema (CA-22). Pulsar la X lo cierra al instante (CA-23).
- Dos `notify` seguidos → el segundo reemplaza al primero; nunca dos a la vez (CA-24). Texto de 200 caracteres en ancho móvil → se lee completo sin salir de la pantalla (CA-25).

**Commit:** `feat(foundation): add global notifications (front-foundation T06)`

---

## T07 — Tema: paleta con contraste, tipografía y overrides

**Cubre:** plan §11 (Tema), R-1, HU-10, RN-14, CA-49 a CA-52
**Depende de:** —

**Archivos**

- `[modificar]` `src/theme/theme.js`
- `[modificar]` `src/index.css` (solo si hay estilos globales que lo requieran; sin colores)

**Cambios**

- Paleta: oscurecer `success`, `error` y `secondary` (y fijar `contrastText` en todos los colores) hasta que el texto sobre ellos supere **4.5:1**; `warning` con texto oscuro. Medir con una calculadora de contraste y anotar en esta tarea los valores finales y las razones obtenidas.
- Añadir `primary.dark` utilizable por `AuthLayout` (lo calcula MUI) y mantener `background.default/paper`.
- Tipografía: Roboto 400/500/700; `h4: 700`, `h5: 600`, `button: { textTransform: 'none' }` (CA-52).
- `components`: `MuiButton` (`disableElevation`), `MuiListItemButton` (estado `Mui-selected` visible y foco con contorno), `MuiTextField` (`variant: 'outlined'`), `MuiCard`/`MuiPaper` (borde/sombra suave) y `MuiAlert`. No se oculta el foco (CA-50).
- Los hex solo viven en este archivo (RN-14).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Navegador: botón `primary`, `success`, `error` y `warning`, y `Alert` de cada severidad → contraste ≥ 4.5:1 con la calculadora o Lighthouse (CA-51). Hover, foco con Tab y `disabled` de botón, campo e ítem de menú se distinguen (CA-50). Se ve Roboto con jerarquía `h4` > `h5` > cuerpo y botones sin mayúsculas (CA-52).
- `rg "#[0-9a-fA-F]{3,6}" src` solo encuentra `theme.js` (CA-49).

**Commit:** `feat(foundation): complete theme palette, typography and overrides (front-foundation T07)`

---

## T08 — `LoadingButton`

**Cubre:** plan §6, HU-09, RN-12, CA-43, CA-44
**Depende de:** —

**Archivos**

- `[modificar]` `src/components/LoadingButton.jsx`

**Cambios**

- Mantener `loading = false`, `children`, `...props` de `Button`; `disabled={loading || props.disabled}` (sin pisar el `disabled` recibido). Con `loading`, el botón conserva su ancho (por ejemplo `sx` con `minWidth` y el spinner de la prop `loading` de MUI, que mantiene el texto invisible) y no se puede volver a pulsar.
- Actualizar el JSDoc (quitar el `TODO`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Página temporal local: botón con `loading` → spinner, no responde al clic y el ancho no cambia al alternar `loading` (CA-43). Sin `loading`: hover y foco de teclado visibles; con `disabled` se ve deshabilitado (CA-44).

**Commit:** `feat(foundation): complete LoadingButton states (front-foundation T08)`

---

## T09 — `EmptyState`

**Cubre:** plan §6, HU-09, RN-12, CA-47
**Depende de:** —

**Archivos**

- `[modificar]` `src/components/EmptyState.jsx`

**Cambios**

- Props `message`, `action?` y `icon?` (componente de icono; por defecto `InboxOutlinedIcon` importado, sin arreglos ni objetos literales como default).
- Renderizar el icono (`color: 'text.disabled'`, tamaño grande), el mensaje y, solo si hay `action`, el nodo de acción. Actualizar el JSDoc.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Página temporal local: con mensaje y botón → icono + mensaje + botón; sin acción → solo icono y mensaje (CA-47).

**Commit:** `feat(foundation): add icon to EmptyState (front-foundation T09)`

---

## T10 — `ErrorAlert`

**Cubre:** plan §6, §9, HU-09, RN-12, RN-20, CA-45, CA-46, CA-48, CA-57
**Depende de:** T02

**Archivos**

- `[modificar]` `src/components/ErrorAlert.jsx`

**Cambios**

- Props `error`, `onRetry?`. Sin `error` → `null`.
- Mensaje con `getErrorMessage(error)` (importa solo `utils/apiError`, función pura).
- Si `error?.response?.status === 403` → `severity="warning"` y sin botón; si no, `severity="error"` y botón «Reintentar» solo si hay `onRetry`, que lo invoca.
- Actualizar el JSDoc (quitar el `TODO`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Página temporal local: con un error de Axios real (por ejemplo `api.get('/me')` sin sesión) → muestra el mensaje de T02, no «Ocurrió un error.»; sin `error` no pinta nada (CA-45).
- Con `onRetry` → «Reintentar» lo invoca; sin `onRetry` no hay botón (CA-46). Backend apagado → «No se pudo conectar con el servidor.» y «Reintentar» vuelve a pedir los datos (CA-48).
- Con un 403 (por ejemplo `laura.perez` pidiendo `GET /currencies`, si el backend responde 403) → `warning` y sin «Reintentar» aunque haya `onRetry` (CA-57).

**Commit:** `feat(foundation): show API errors in ErrorAlert with 403 handling (front-foundation T10)`

---

## T11 — Menú: `navItems.js` con «Perfil» fijo y `AppLayout` con Drawer responsive

**Cubre:** plan §2, §6 (`NavList`), §10, §11 (`AppLayout`), HU-06, RN-10, RN-18, CA-26 a CA-30, CA-33, CA-35
**Depende de:** T03; **Bloqueada por:** `auth` (`useAuth` con `user`) y T07 (tema) [no bloqueante visualmente]

**Archivos**

- `[modificar]` `src/layouts/navItems.js`
- `[modificar]` `src/layouts/AppLayout.jsx`
- `[nuevo]` `src/layouts/NavList.jsx`

**Cambios**

- `navItems.js`: exportar `PROFILE_ITEM` (`{ to: '/profile', label: 'Perfil', icon: PersonIcon }`) sin `role` ni `permission`; mantener `NAV_SECTIONS`.
- `NavList.jsx`: props `user`, `onNavigate`. Función `canSee(user, item)` con `if` (sin ternarios anidados): `role` → `hasRole`, `permission` → `hasPermission`, ninguno → `true`. Filtrar secciones con `useMemo` y omitir las que queden sin ítems (RN-10). Pintar primero `PROFILE_ITEM`, después las secciones; `ListItemButton component={NavLink}` con `end={to === '/'}` y `onClick={onNavigate}`.
- `AppLayout.jsx`: `useAuth()` para `user`; `mobileOpen` con `useState`; `Drawer variant="permanent"` desde `md` y `variant="temporary"` (`ModalProps={{ keepMounted: true }}`) en pantallas menores, ambos con `NavList`; en móvil, `AppBar` con botón `MenuIcon` que abre el Drawer, y elegir un ítem lo cierra. `main` con `p: { xs: 2, md: 3 }` y `minWidth: 0`. El layout no llama al API (CA-35).
- Mantener el título «Finanzas Personales» en la barra (la identidad completa queda en T13).

**Validación**

- `npm run lint` y `npm run build` en verde.
- `laura.perez` → cualquier ruta privada: «Perfil» + «Finanzas» con 9 ítems; sin «Administración» (CA-26).
- `admin.sistema` → además «Administración» con Monedas, Programas y Tipos de cuenta (CA-27).
- `sin.permisos` → `/profile`: solo «Perfil»; sin encabezados vacíos (CA-28).
- Navegar entre `/`, `/accounts` y `/debts/1`: el ítem correcto se resalta (`/` solo en la raíz; `/debts/1` resalta «Deudas»), sin recarga y todo ítem navega (CA-29, CA-30).
- Ancho móvil: el Drawer no ocupa la pantalla, se abre con el botón, se cierra al elegir ítem y el contenido usa todo el ancho (CA-33). Con una página hija que falla o carga, barra y menú siguen visibles (CA-35).

**Commit:** `feat(foundation): add role-aware navigation menu with responsive drawer (front-foundation T11)`

---

## T12 — Barra superior: menú de usuario y «Cerrar sesión»

**Cubre:** plan §6 (`UserMenu`), §7 (`AppLayout`), §11, HU-06, CA-31, CA-32, CA-34
**Depende de:** T11; **Bloqueada por:** `auth` (`logout`)

**Archivos**

- `[nuevo]` `src/layouts/UserMenu.jsx`
- `[modificar]` `src/layouts/AppLayout.jsx`

**Cambios**

- `UserMenu.jsx`: props `name`, `onProfile`, `onLogout`. Botón con `Avatar`/`AccountCircleIcon` y el nombre (`noWrap`, `maxWidth`, `textOverflow: 'ellipsis'`) y un `Menu` con «Perfil» (`PersonIcon`) y «Cerrar sesión» (`LogoutIcon`); `anchorEl` con `useState`.
- `AppLayout.jsx`: usar `UserMenu` con `user?.name`; «Perfil» → `navigate('/profile')`; «Cerrar sesión» → `logout()` y `navigate('/login', { replace: true })` (sin `state.from`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- `laura.perez` → la barra muestra su nombre; al abrir el menú aparecen «Perfil» y «Cerrar sesión» (CA-31). «Perfil» navega a `/profile`.
- «Cerrar sesión» → llega a `/login` sin datos del usuario anterior; el botón Atrás no regresa a la zona privada (CA-32).
- Cambiar el `name` a un texto largo (en el token de prueba) → se recorta con `…` sin romper la barra (CA-34).

**Commit:** `feat(foundation): add user menu with profile and logout (front-foundation T12)`

---

## T13 — `AuthLayout` con pantalla dividida y redirección

**Cubre:** plan §6 (`AuthBrand`), §7, §11, HU-07, RN-15, RN-19, CA-36 a CA-38, CA-55
**Depende de:** T04, T07; **Bloqueada por:** `auth` (`isAuthenticated`, `user`)

**Archivos**

- `[nuevo]` `src/layouts/AuthBrand.jsx`
- `[modificar]` `src/layouts/AuthLayout.jsx`

**Cambios**

- `AuthBrand.jsx`: prop `variant` (`'panel'` | `'inline'`); icono `AccountBalanceWalletIcon` + «Finanzas Personales» con colores del tema. En `panel`, además 4 puntos con icono (registrar ingresos y gastos, presupuestar el mes, controlar deudas, llevar planes de ahorro, también compartidos).
- `AuthLayout.jsx`: `useAuth()`; si `isAuthenticated` → `<Navigate to={location.state?.from ?? getHomeRoute(user)} replace />` (con `useLocation`; así el login de `auth` vuelve a la ruta original, plan `auth` R1). Grid `{ xs: '1fr', md: '1fr 1fr' }`: izquierda solo `md` o más (fondo `primary.main`→`primary.dark`, `AuthBrand panel`); derecha con `AuthBrand inline` (solo móvil) y `Paper` `maxWidth: 420` con `<Outlet />`. Margen `p: 2` y sin scroll horizontal. El panel es parte del layout, no de las páginas.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Anónimo en `/login` y `/register`, escritorio: dos mitades; izquierda con la presentación de 4 puntos, derecha con el formulario (CA-36).
- Ancho móvil: sin presentación, solo el nombre y el formulario con margen, sin scroll horizontal (CA-37).
- Pasar de `/login` a `/register` → el panel izquierdo no parpadea ni se repinta (CA-55).
- Con sesión: `laura.perez` abre `/login` → va a `/`; `sin.permisos` → va a `/profile` (CA-38). Anónimo en `/accounts` → `/login` → tras iniciar sesión vuelve a `/accounts` (`state.from`).

**Commit:** `feat(foundation): add split auth layout with session redirect (front-foundation T13)`

---

## T14 — Páginas 403 y 404 según la sesión

**Cubre:** plan §6 (`ErrorPageContent`), §10, §11, HU-08, RN-17, CA-39 a CA-42, CA-56
**Depende de:** T04; **Bloqueada por:** `auth` (`useAuth`)

**Archivos**

- `[nuevo]` `src/pages/errors/components/ErrorPageContent.jsx`
- `[modificar]` `src/pages/errors/ForbiddenPage.jsx`
- `[modificar]` `src/pages/errors/NotFoundPage.jsx`

**Cambios**

- `ErrorPageContent.jsx`: props `code`, `message`; renderiza el layout centrado con `Typography h3` (código), el mensaje y los botones según la sesión (`useAuth`, `getHomeRoute`, `hasPermission`). Es un componente propio de las páginas de error (no vive en `components/`), por eso puede usar `useAuth`; RN-12 aplica solo a los reutilizables.
- Botones (RN-17): sin sesión → «Iniciar sesión» (`/login`); con sesión y `FINANCE_READ` → «Volver al inicio» (`/`); con sesión sin `FINANCE_READ` → «Ir a mi perfil» (`/profile`) y «Cerrar sesión» (`logout()` + `navigate('/login', { replace: true })`).
- `ForbiddenPage`: «403» / «No tienes permiso para ver esta página.». `NotFoundPage`: «404» / «La página que buscas no existe.». Siguen públicas y fuera de `AppLayout`; todo botón con acción y texto/botones que caben en móvil (CA-42).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Anónimo: `/xyz` → «404», «La página que buscas no existe.» y «Iniciar sesión» → `/login` (CA-39, CA-41). Idem `/forbidden`.
- `laura.perez` (USER) abre `/admin/currencies` → llega a `/forbidden` con «403», «No tienes permiso para ver esta página.» y «Volver al inicio» → `/` (CA-40).
- `sin.permisos` abre `/forbidden` y `/xyz` → «Ir a mi perfil» y «Cerrar sesión»; sin «Volver al inicio»; «Cerrar sesión» lleva a `/login` (CA-56). Ancho móvil: sin scroll horizontal (CA-42).

**Commit:** `feat(foundation): add session-aware 403 and 404 pages (front-foundation T14)`

---

## T15 — Verificación final

**Cubre:** todo el feature

**Validación**

- [x] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [x] Recorrido completo del plan (§12, pasos 1 a 23) sobre una base recién iniciada del backend, con `laura.perez`, `admin.sistema` y `sin.permisos`.
- [x] Errores del API vistos en pantalla según `architecture.md` (400 por campo con `getFieldErrors`, 401, 403 en `ErrorAlert` `warning`, 404, backend apagado).
- [x] Requisito 8 del taller en las pantallas del feature: estilos del tema, colores semánticos, todo botón con acción, hover/foco/deshabilitado/carga, navegación clara.
- [x] Ningún código temporal de verificación en `main.jsx` ni en otras páginas; `rg "#[0-9a-fA-F]{3,6}" src` solo en `theme.js`.
- [x] Toda HU, RN y CA de la spec está cubierta (tabla de trazabilidad del plan §1).
- [x] `architecture.md`: quitar las marcas **(objetivo)** de `api/`, `utils/` y `layouts/`, registrar `homeRoute`, `AuthBrand`, `NavList` y `UserMenu`.
- [x] Estados actualizados: spec, plan y tasks → `Implementado`; `AGENTS.md` al día.

**Commit:** `chore(foundation): verify feature (front-foundation T15)` (solo si hubo cambios)
