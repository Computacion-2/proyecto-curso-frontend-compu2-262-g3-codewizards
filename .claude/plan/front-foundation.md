# Plan: Base del frontend (front-foundation)

| Campo | Valor |
|-------|-------|
| Slug | `front-foundation` |
| Spec | [`specs/front-foundation.md`](../specs/front-foundation.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-foundation` |
| Estado | Implementado |
| Última actualización | 2026-11-27 |


> **Revisión 2026-11-27 (`session-simplify`):** `AuthLayout` ya no usa `state.from`; tras el login redirige siempre a `getHomeRoute(user)`. Ver `auth` §11.

## 1. Resumen y trazabilidad

Se completan los stubs existentes sin agregar dependencias: `utils/*` (sesión, errores, autorización) como funciones puras; interceptor de request en `axiosClient`; `NotificationProvider` con un solo `Snackbar`; componentes `LoadingButton`, `ErrorAlert` y `EmptyState`; tema; y los layouts y páginas 403/404 que leen la sesión. Dos entregas (C-04): **E1** = HU-01…05, 09, 10 (sin `AuthProvider`); **E2** = HU-06…08 (necesitan `useAuth` de `auth`).

Este feature no llama endpoints propios: el interceptor afecta a todos. `GET /me` (backend `user-profile` E4) y `POST /public/auth/login` (backend `auth-jwt` E1) solo sirven para verificar.

| HU | Entrega | Archivos | Endpoints |
|----|---------|----------|-----------|
| HU-01 | E1 | `utils/session.js` | — |
| HU-02 | E1 | `api/axiosClient.js` | todos (verificación: `auth-jwt` E1, `user-profile` E4) |
| HU-03 | E1 | `utils/apiError.js` | — |
| HU-04 | E1 | `utils/authorities.js` | — |
| HU-05 | E1 | `NotificationProvider.jsx`, `useNotification.js` | — |
| HU-06 | E2 | `AppLayout.jsx`, `navItems.js`, `utils/homeRoute.js` (nuevo) | — |
| HU-07 | E2 | `AuthLayout.jsx`, `AuthBrand.jsx` (nuevo) | — |
| HU-08 | E2 | `ForbiddenPage.jsx`, `NotFoundPage.jsx`, `ErrorPageContent.jsx` (nuevo) | — |
| HU-09 | E1 | `LoadingButton.jsx`, `ErrorAlert.jsx`, `EmptyState.jsx` | — |
| HU-10 | E1 | `theme/theme.js` | — |

## 2. Rutas y navegación

No se agregan rutas; `router.jsx` ya coincide con `architecture.md`. Cambios:

| Ruta | Página | Wrapper | Ítem de menú |
|------|--------|---------|--------------|
| `/profile` | `ProfilePage` (de `profile`) | `ProtectedRoute` (solo sesión) | Ítem fijo «Perfil», icono `PersonIcon`, sin `role`/`permission` (RN-18) |
| `/forbidden`, `*` | `ForbiddenPage`, `NotFoundPage` | ninguno (públicas, sin layout) | — |
| `/login`, `/register` | de `auth` | `AuthLayout` (con redirección si hay sesión) | — |

`navItems.js`: exporta `PROFILE_ITEM` (`{ to: '/profile', label: 'Perfil', icon: PersonIcon }`) además de `NAV_SECTIONS`. `AppLayout` lo pinta primero, fuera de toda sección. Los ítems de `NAV_SECTIONS` no cambian (ya declaran el mismo `role`/`permission` que el router).

## 3. Endpoints consumidos

Ninguno propio. El interceptor (HU-02) aplica a todo `/rest/**`; CORS (backend `rest-cors`) solo admite `Authorization` y `Content-Type`, por lo que **no se agrega ningún header propio** (RN-13).

## 4. Servicios

Ninguno nuevo. `axiosClient.js` (no es servicio) recibe el interceptor:

| Pieza | Firma | Comportamiento |
|-------|-------|----------------|
| `api.interceptors.request.use(config)` | — | Si `readSession() !== null`, `config.headers.Authorization = \`Bearer ${getToken()}\``; si no, no toca el header. Se lee en cada petición (CA-07). Devuelve `config`. Sin `catch`: el error de red llega tal cual (CA-08). |

## 5. Hooks

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useNotification` | existente (completar contrato) | `() → { notify(message, severity = 'info') }`; lanza `Error` fuera del provider, igual que `useAuth` | todas las páginas |
| `useAuth` | existente (de `auth`) | `() → { user, isAuthenticated, logout }` | `AppLayout`, `AuthLayout`, 403/404 (E2) |

No se crean hooks nuevos. `useMediaQuery` de MUI cubre el responsive del Drawer.

## 6. Componentes

**Reutilizables usados:** `Snackbar`, `Alert`, `Button`, `CircularProgress`, `AppBar`, `Drawer`, `Menu` de MUI.

**Nuevos / completados**

| Componente | Ubicación | Props | Por qué |
|------------|-----------|-------|---------|
| `LoadingButton` | `components/` (existe) | `loading = false`, `children`, `...props` de `Button` | Hoy pasa `loading` a MUI y deshabilita; agrega `sx` de ancho mínimo para no «saltar» (CA-43). Ya cubre hover/foco/disabled por el tema (CA-44). |
| `ErrorAlert` | `components/` (existe) | `error`, `onRetry?` | Usa `getErrorMessage`; si `error?.response?.status === 403` → `severity="warning"` y sin botón; si no, `error` y botón «Reintentar» solo con `onRetry` (CA-45, 46, 57). Sin `error`, `null`. |
| `EmptyState` | `components/` (existe) | `message`, `action?`, `icon?` (componente de icono, por defecto `InboxOutlinedIcon`) | Agrega icono (CA-47). `icon` como componente (no nodo) para no crear elementos como default. |
| `AuthBrand` | `layouts/` | `variant?: 'panel' \| 'inline'` | Icono `AccountBalanceWalletIcon` + «Finanzas Personales» (RN-19). `panel` en el lado izquierdo (con los puntos de presentación), `inline` sobre el formulario en móvil (CA-37). Propio de layouts: lo usan `AuthLayout` y `AppLayout` (en la barra, versión corta). Si solo lo usa `AuthLayout`, queda ahí y la barra pinta su propio `Typography`. |
| `ErrorPageContent` | `pages/errors/components/` | `code`, `message`, `children` (botones) | `ForbiddenPage` y `NotFoundPage` repiten estructura; se comparte para cumplir CA-42. |

**Propios de layout (en el mismo archivo si caben en 120 líneas, si no en `layouts/components/`):** `UserMenu` (Avatar/nombre + `Menu` con «Perfil» y «Cerrar sesión») y `NavList` (lista filtrada, usada por Drawer permanente y temporal). Son privados de `AppLayout`; se extraen para respetar `max-lines-per-function`.

## 7. Estado y flujo de datos

| Pieza | Estado | Flujo |
|-------|--------|-------|
| `NotificationProvider` | `useState({ open: false, message: '', severity: 'info' })` | `notify` (con `useCallback`) hace `setState({ open: true, message, severity })`: reemplaza el aviso (C-06). `onClose` (excepto `reason === 'clickaway'`) pone `open: false`. `autoHideDuration={5000}`. Valor con `useMemo`. |
| `AppLayout` | `mobileOpen` (Drawer temporal), `anchorEl` (menú de usuario) | `user` de `useAuth`. Menú filtrado con `useMemo` por `user`. Elegir ítem en móvil → `setMobileOpen(false)`. «Perfil» → `navigate('/profile')`. «Cerrar sesión» → `logout()` y `navigate('/login', { replace: true })`. No carga datos (CA-35). |
| `AuthLayout` | ninguno | Si `isAuthenticated` → `<Navigate to={location.state?.from ?? getHomeRoute(user)} replace />` (respeta la ruta de la que venía la persona, plan `auth` R1); si no, panel + `<Outlet />`. El panel vive en el layout, no en las páginas (CA-55). |
| `ForbiddenPage` / `NotFoundPage` | ninguno | Botones según sesión (RN-17), con `getHomeRoute`. |

`utils/homeRoute.js` (nuevo, función pura): `getHomeRoute(user) → '/' si hasPermission(user, FINANCE_READ), si no '/profile'` (RN-15). Es la regla única que reutilizará el login de `auth`. Se pone en `utils/` y no en `authorities.js` para no mezclar rutas con autorización.

**`utils/session.js`:**

| Función | Comportamiento |
|---------|----------------|
| `getToken()` | `localStorage.getItem(TOKEN_KEY)` en `try/catch` (almacenamiento bloqueado → `null`). |
| `readSession()` | Sin token → `null`. `jwtDecode(token)` dentro de `try/catch` → `null` si falla. `null` si `!claims.exp` o `claims.exp * 1000 <= Date.now()`. Devuelve los claims. |
| `saveToken(token)` / `clearToken()` | Sin cambios. |

**`utils/authorities.js`:**

| Función | Comportamiento |
|---------|----------------|
| `hasRole(user, role)` | `Boolean(user && role && user.authorities?.includes(\`ROLE_${role}\`))` |
| `hasPermission(user, permission)` | `Boolean(user && permission && !permission.startsWith('ROLE_') && user.authorities?.includes(permission))`. `ADMIN` como permiso no coincide (el claim trae `ROLE_ADMIN`) y `ROLE_ADMIN` se rechaza por prefijo (CA-20, ver R-2). |

**`utils/apiError.js`:**

| Función | Comportamiento |
|---------|----------------|
| `getErrorMessage(error)` | 1) `error?.isAxiosError !== true` → «Ocurrió un error inesperado.»; 2) sin `error.response` → «No se pudo conectar con el servidor.»; 3) `data?.detail` (texto no vacío) → `detail`; 4) si no, `STATUS_MESSAGES[status]` (RN-04) y, para 5xx, el mensaje de 5xx; otros estados → «Ocurrió un error inesperado.». Nunca `title` ni `status`. |
| `getFieldErrors(error)` | `error?.response?.data?.errors` si es objeto plano; si no, `{}`. |

`STATUS_MESSAGES` es una constante del archivo con los textos de RN-04 (400, 401, 403, 404, 409). Nota: 401 de login trae `detail` («Credenciales inválidas.», CA-15) y se muestra antes que el texto por estado.

## 8. Formularios

Ninguno. `getFieldErrors` y `LoadingButton` los consumirán los formularios de otros features.

## 9. Errores y estados

| Situación | Cómo se ve |
|-----------|------------|
| Petición sin respuesta | El error llega sin `response`; `getErrorMessage` → «No se pudo conectar con el servidor.» (CA-08, 13, 48). |
| 400 con `errors` | `getFieldErrors` → objeto; `getErrorMessage` → `detail` (CA-10). |
| 401 de ruta protegida sin cuerpo | `getErrorMessage` → «Tu sesión expiró. Inicia sesión de nuevo.»; el logout lo hace `AuthProvider` (CA-11, 54). |
| 404/405 de Spring sin `detail` | Texto por estado (CA-12). |
| 403 al cargar página | `ErrorAlert` `warning` sin «Reintentar» (CA-57). 403 de acción: notificación `warning` (de cada feature). |
| Carga fallida con otro error | `ErrorAlert` rojo; «Reintentar» solo con `onRetry`. |
| Notificación | `Snackbar` abajo a la izquierda en escritorio, ancho completo en móvil; `Alert` con `variant="filled"`, `onClose`, `sx` con `width: 100%` y `whiteSpace: 'pre-line'`/`wordBreak` para textos largos (CA-25). |

## 10. Permisos en la interfaz

| Elemento | Condición |
|----------|-----------|
| Ítem de `NAV_SECTIONS` | `item.role ? hasRole(user, item.role) : item.permission ? hasPermission(user, item.permission) : true` (sin ternario anidado: función `canSee(user, item)` con `if`) |
| Sección | Se muestra solo si tiene al menos un ítem visible (RN-10) |
| «Perfil» fijo | Siempre, con sesión (RN-18) |
| Botones 403/404 | Según RN-17: sin sesión → «Iniciar sesión»; con `FINANCE_READ` → «Volver al inicio»; sin él → «Ir a mi perfil» + «Cerrar sesión» |

## 11. Diseño

- **Tema (`theme.js`):** mantiene la paleta y la completa con `contrastText` explícitos; tipografía Roboto con `h4: 700`, `h5: 600`, cuerpo 400, botones sin mayúsculas; `shape.borderRadius: 10`. Overrides de `MuiButton` (`disableElevation`), `MuiCard`, `MuiListItemButton` (estado `Mui-selected` con `primary` translúcido y foco visible), `MuiTextField` (`variant="outlined"`, `size="medium"`) y `MuiAlert`. **Contraste (CA-51):** con el cálculo aproximado, texto blanco sobre `success #2E9E5B` (~3.4:1), `error #D64545` (~4.4:1) y `secondary #00A389` (~3.2:1) **no llega a 4.5:1**. Se oscurecen los `main` (o se fija `contrastText`) hasta superar 4.5:1, verificándolo con una calculadora de contraste y anotando los valores finales en la tarea. `warning` usa texto oscuro (≈7:1 sobre `#E8A317`). Los colores salen solo de aquí (CA-49).
- **`AppLayout`:** `AppBar` con botón de menú (`MenuIcon`, solo `< md`), título, y a la derecha `UserMenu` (nombre con `noWrap`/`textOverflow: ellipsis`, `maxWidth`, CA-34). `Drawer` `permanent` en `md` o más y `temporary` (`ModalProps keepMounted`) en pantallas menores (CA-33). Ítem activo con `NavLink` y `end={to === '/'}`; para `/debts/:debtId` resalta «Deudas» porque `NavLink` ya marca activo por prefijo (CA-29). Contenido `main` con `p: { xs: 2, md: 3 }` y `minWidth: 0` (sin scroll horizontal).
- **`AuthLayout`:** `Box` en grid `{ xs: '1fr', md: '1fr 1fr' }`. Izquierda (solo `md`): fondo `primary.main` → `primary.dark` (gradiente con tokens del tema), `AuthBrand variant="panel"` y 4 puntos con icono: registrar ingresos y gastos, presupuestar el mes, controlar deudas, llevar planes de ahorro (también compartidos). Derecha: `AuthBrand variant="inline"` (visible solo `< md`) y `Paper` con `<Outlet />`, `maxWidth: 420`, margen `p: 2`.
- **403/404:** `ErrorPageContent` centrado: `Typography h3` con el código, mensaje, botones `contained` / `outlined`. Textos: «403» / «No tienes permiso para ver esta página.»; «404» / «La página que buscas no existe.». Botones: «Volver al inicio», «Iniciar sesión», «Ir a mi perfil», «Cerrar sesión» (este llama `logout()` y navega a `/login`, CA-56).
- Iconos: `MenuIcon`, `PersonIcon`, `LogoutIcon`, `AccountBalanceWalletIcon`, `InboxOutlinedIcon` y uno por punto de presentación (`SwapHoriz`, `PieChart`, `CreditCard`, `Savings`, ya usados en `navItems`).
- Éxitos: ninguno propio (los textos los pone cada feature).

## 12. Verificación manual

Backend en `dev` con base recién iniciada; frontend en `http://localhost:5173`. Las utilidades sin UI se comprueban desde una página temporal local o la consola del navegador, **sin commitear** el código de prueba.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `laura.perez` | Login (Postman o stub de auth), guardar el token con `saveToken` desde la consola e inspeccionar `readSession()` | claims `sub`, `accountId`, `name`, `authorities`, `iat`, `exp` | CA-01 |
| 2 | — | Guardar `abc` y un JWT truncado; leer sesión | `null` sin excepción; luego `clearToken()` y leer → `null` | CA-02, 04 |
| 3 | — | Guardar un token con `exp` pasado; `readSession()` y `getToken()` | `null` y texto crudo | CA-03, 53 |
| 4 | `laura.perez` | `api.get('/me')` con sesión | Network muestra `Authorization: Bearer …`, 200 | CA-05 |
| 5 | — | `api.post('/public/auth/login', …)` sin sesión | sin header `Authorization`; preflight pasa | CA-06 |
| 6 | — | Token vencido + `api.get('/me')` | sin header, 401 sin cuerpo | CA-54 |
| 7 | — | Login y logout sin recargar, luego otra petición | usa el token nuevo y luego ninguno | CA-07 |
| 8 | — | Apagar el backend y pedir `/me` | `getErrorMessage` → «No se pudo conectar con el servidor.» | CA-08, 13, 48 |
| 9 | `laura.perez`, `sin.permisos` | Login malo (clave errónea, `camilo.inactivo`) y `POST /transactions` con monto vacío | «Credenciales inválidas.»; `getFieldErrors` con `errors`, `detail` general | CA-09, 10, 15 |
| 10 | `laura.perez` | 401 de ruta protegida, 404 de ruta inexistente de la API, `undefined` | `{}` de errores; texto por estado; «Ocurrió un error inesperado.» | CA-11, 12, 14 |
| 11 | las 3 cuentas | `hasRole` / `hasPermission` con `user = readSession()` | ver CA-16 a 20 (incluye `null`, `undefined`, `ADMIN` como permiso) | CA-16…20 |
| 12 | — | `notify` con las 4 severidades, textos largos, dos seguidos, cerrar con la X | color por severidad, reemplazo, sin solapes, texto completo en móvil | CA-21…25 |
| 13 | `laura.perez` | Abrir una ruta privada (E2) | menú con 9 ítems + «Perfil», sin «Administración» | CA-26 |
| 14 | `admin.sistema` | Idem | además «Administración» con 3 ítems | CA-27 |
| 15 | `sin.permisos` | Login y abrir `/profile` | solo «Perfil»; barra y menú de usuario | CA-28 |
| 16 | `laura.perez` | Navegar a `/`, `/accounts`, `/debts/1` | ítem resaltado correcto; sin recarga | CA-29, 30 |
| 17 | `laura.perez` | Menú de usuario → «Perfil» y «Cerrar sesión» | navega a `/profile`; a `/login` sin `state.from`, sin datos previos | CA-31, 32 |
| 18 | `laura.perez` | Ancho móvil (DevTools) | Drawer oculto, se abre con el botón y se cierra al elegir; nombre largo recortado; barra visible aunque la página falle | CA-33, 34, 35 |
| 19 | anónimo | `/login` y `/register` en escritorio y móvil | dos mitades / solo formulario con el nombre; sin parpadeo del panel | CA-36, 37, 55 |
| 20 | `laura.perez`, `sin.permisos` | Con sesión abrir `/login` | `/` y `/profile` respectivamente | CA-38 |
| 21 | anónimo, `laura.perez`, `sin.permisos` | `/xyz` y `/forbidden`; USER abre `/admin/currencies` | botones según RN-17, sin bucle; 403 con «Volver al inicio» | CA-39…42, 56 |
| 22 | — | `LoadingButton` en carga/hover/foco/disabled; `ErrorAlert` con error Axios, con 403 y con/sin `onRetry`; `EmptyState` con/sin acción | según CA-43…47, 57 | CA-43…47, 57 |
| 23 | — | Revisar colores y contraste (calculadora, Lighthouse) y tipografía | sin colores sueltos; ≥ 4.5:1; Roboto | CA-49…52 |

Los pasos 13 a 21 requieren `AuthProvider` y `ProtectedRoute` de `auth` (E2); hasta entonces se verifican parcialmente con un `user` simulado **solo en local**.

## 13. Riesgos y decisiones

- **R-1 Contraste del tema:** los colores actuales de `success`, `error` y `secondary` no cumplen 4.5:1 con texto blanco; se oscurecen en la tarea de tema. Alternativa descartada: texto oscuro sobre ellos (queda peor con el diseño de botones).
- **R-2 `hasPermission` y prefijos (CA-20):** como `authorities` mezcla `ROLE_*` y permisos sin prefijo, `hasPermission(user, 'ROLE_ADMIN')` sería verdadero si se buscara el texto tal cual. Para cumplir CA-20, `hasPermission` rechaza permisos que empiezan con `ROLE_` y `hasRole` siempre antepone `ROLE_`. Es un detalle que se cierra al implementar.
- **R-3 `useNotification` fuera del provider:** hoy devuelve `null`; se hace que lance error como `useAuth`. No hay llamadas todavía.
- **R-4 `AuthBrand`:** se deja en `layouts/` en vez de `components/` porque solo lo usan los layouts (regla: subir a `components/` con ≥ 2 features).
- **R-5 Interceptor y token vencido:** si el token vence entre el chequeo y la respuesta, el 401 lo resuelve `AuthProvider` (RN-09). No se duplica la lógica aquí.
- **R-6 `localStorage` bloqueado:** `getToken`/`readSession` capturan la excepción y devuelven `null`; `saveToken`/`clearToken` quedan como están (si fallan, el login lo reporta).
- **Descartado:** `react-router` `redirect` en un `loader` para la redirección de `AuthLayout`; se usa `<Navigate>` porque la sesión vive en contexto (`AuthProvider` está fuera de `RouterProvider`).
- **Cambios a la memoria:** ninguno nuevo; ya se actualizaron `architecture.md`, `conventions.md` y `prd.md`. Al implementar, quitar las marcas **(objetivo)** de `api/`, `utils/` y `layouts/` y registrar `homeRoute.js` en la tabla de `utils/`.
- **Backend:** sin cambios.
