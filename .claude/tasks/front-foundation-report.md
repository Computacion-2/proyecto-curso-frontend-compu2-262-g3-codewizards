# Informe de implementación: Base del frontend (front-foundation)

| Campo | Valor |
|-------|-------|
| Slug | `front-foundation` |
| Rama | `feature/front-foundation` |
| Fecha de inicio | 2026-11-25 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `useAuth` | `hooks/useAuth.js` | `user`, `isAuthenticated`, `logout` en las tareas de la Entrega 2 |
| `NotificationContext` | `context/NotificationContext.js` | contexto del `NotificationProvider` |
| `ROLES`, `PERMISSIONS` | `utils/authorities.js` | constantes de rol y permiso |
| `NAV_SECTIONS` | `layouts/navItems.js` | ítems del menú, con su `role`/`permission` |
| `router.jsx` | `router/` | ya coincide con `architecture.md`; no se toca |
| `jwt-decode`, `@mui/*` | `package.json` | ya instaladas; no se agregan dependencias |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `session.js` | `utils/` | `getToken()` y `readSession()` real |
| `apiError.js` | `utils/` | lectura de `ProblemDetail` |
| `authorities.js` | `utils/` | `hasRole` y `hasPermission` reales |
| `axiosClient.js` | `api/` | interceptor de request |
| `NotificationProvider.jsx`, `useNotification.js` | `context/`, `hooks/` | estado, `notify` y `Snackbar`; error fuera del provider |
| `LoadingButton`, `ErrorAlert`, `EmptyState` | `components/` | estados y props del plan |
| `theme.js` | `theme/` | contraste, tipografía y overrides |
| `AppLayout`, `AuthLayout`, `navItems.js`, `ForbiddenPage`, `NotFoundPage` | `layouts/`, `pages/errors/` | Entrega 2 |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `utils/homeRoute.js` | La regla de «ruta de inicio» (RN-15) no existía y la comparten login, `AuthLayout` y 403/404 |
| `layouts/NavList.jsx`, `layouts/UserMenu.jsx`, `layouts/AuthBrand.jsx` | Partes privadas de los layouts, extraídas para respetar `max-lines-per-function` |
| `pages/errors/components/ErrorPageContent.jsx` | 403 y 404 repiten estructura |

No hay en `src/` nada más reutilizable: `useFetch`, `useForm`, `PageHeader`, `DataTable`, etc. siguen siendo stubs de otros responsables y este feature no los necesita.

### Contradicciones entre el código, la memoria y el backend

- `conventions.md` (Git) dice que las ramas `feature/*` salen de `develop`, pero el repositorio usa `dev` (y `main`). La rama se creó desde `dev`. **Resuelto (2026-11-25):** `conventions.md` y `CONTRIBUTING.md` corregidos a `dev`; la rama se renombró a `feature/front-foundation`.
- `src/theme/theme.js` tenía un cambio sin commitear (solo el comentario `TODO`); se deja para el commit de T07, que reescribe el archivo.
- Ninguna otra: `localStorage` solo aparece en `utils/session.js`, `axios` solo en `api/axiosClient.js`, y no hay imports de `react-router-dom`.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| — | `ff1c8bf` | 8 (docs) | — | Commit previo de specs, plan y tasks, creado al preparar la rama |
| T01 | `1ab288b` | 1 (`utils/session.js`) | lint + build + script de Node contra `session.js` real con JWT generados (CA-01 a CA-04, CA-53 OK); sin recorrido contra el backend | Ninguna. Falta confirmar CA-01 con el token real de `laura.perez` en las DevTools |
| T02 | `856b0db` | 1 (`utils/apiError.js`) | lint + build + script de Node con Axios real contra un servidor HTTP local de prueba (CA-09 a CA-15, RN-04 OK); backend apagado, sin recorrido real | Ninguna. Falta repetir CA-10 y CA-15 contra el backend real |
| T03 | `8cbddf1` | 1 (`utils/authorities.js`) | lint + build + script de Node con claims de las tres cuentas semilla modelados a mano (CA-16 a CA-20 OK) | Ninguna. Falta repetir con `readSession()` de los tokens reales |
| T04 | `18920aa` | 2 (`utils/homeRoute.js`, `architecture.md`) | lint + build + script de Node (`/` con FINANCE_READ; `/profile` sin él y con `null`) | Ninguna |
| T05 | `a4f0dad` | 2 (`api/axiosClient.js`, `architecture.md`) | lint + build + script de Node con Axios contra el backend real (login 200 sin header; `/me` 200 con Bearer; tras logout 401 sin header; tras login 200 con header; token vencido sin header y 401) + preflight CORS desde `http://localhost:5173` OK | El script usó una copia de `axiosClient.js` con la URL fija, no el navegador. CA-08 (backend apagado) cubierto por T02 (error sin `response`); falta ver el header en Network del navegador |
| T06 | `912a6ca` | 2 (`NotificationProvider.jsx`, `useNotification.js`) | lint + build; **pendiente en el navegador:** colores por severidad, cierre automático y con la X, reemplazo de avisos y texto largo en móvil (CA-21 a CA-25) | Ninguna |
| T07 | `8779df4` | 1 (`theme.js`) | lint + build; contraste calculado (WCAG): primary 5.12, secondary 5.28, success 5.35, error 5.46 con blanco; warning 8.02 con texto `#1A1A1A`; `grep` de hex fuera de `theme.js`: ninguno (CA-49, CA-51). **Pendiente en el navegador:** hover/foco y tipografía (CA-50, CA-52) | Colores finales: secondary `#007A67`, success `#1F7A45`, error `#C62F2F` (antes `#00A389`, `#2E9E5B`, `#D64545`). Pesos 500 en `h5` y botones (Roboto solo carga 400/500/700) en lugar de 600 |
| T08 | `aa6827c` | 1 (`LoadingButton.jsx`) | lint + build + render en servidor con el tema real: con `loading` → `disabled`, spinner y texto transparente (ancho conservado); sin `loading` activo; `disabled` respetado (CA-43, CA-44). **Pendiente en el navegador:** hover y foco | No agrega `minWidth`: MUI mantiene el texto invisible bajo el spinner, lo que ya conserva el ancho |
| T09 | `cdfbd07` | 1 (`EmptyState.jsx`) | lint + build + render en servidor: icono + mensaje + acción, y sin acción (CA-47) | Ninguna |
| T10 | `05edb9d` | 1 (`ErrorAlert.jsx`) | lint + build + render en servidor con errores de Axios de forma real: sin error no renderiza; `detail`; Reintentar con y sin `onRetry`; sin conexión; 403 `warning` sin Reintentar (CA-45, CA-46, CA-48, CA-57) | Ninguna. Falta verlo con un 403 real del backend |
