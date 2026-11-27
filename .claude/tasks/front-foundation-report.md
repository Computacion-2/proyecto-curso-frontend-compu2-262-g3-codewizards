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
| T13 | `2493ab7` | 2 (`AuthBrand.jsx`, `AuthLayout.jsx`) | lint + build; Chrome headless con una página temporal (borrada) sobre el router real y el backend: presentación de 4 puntos y formulario en la otra mitad (CA-36); el panel es el mismo nodo del DOM al pasar de `/login` a `/register` (CA-55); con sesión, `laura.perez` en `/login` y `/register` → `/`, `sin.permisos` → `/profile` (CA-38); anónimo en `/accounts?x=1` → login → vuelve a `/accounts?x=1` (`state.from`); capturas a 1280 px (dos mitades con gradiente del tema) y a 500 px (sin presentación, nombre sobre el formulario, sin scroll horizontal, CA-37). Commit en `feature/front-auth` (la rama de foundation ya estaba fusionada). | La redirección usa `location.state?.from ?? getHomeRoute(user)` en vez de solo `getHomeRoute(user)` (plan `auth` R1); texto de la tarea y del plan de foundation actualizados. Chrome headless no baja de 500 px de ancho: el modo móvil se verificó a 500 px (< breakpoint `md`). |
| T11 | `ef54866` | 4 (`navItems.js`, `NavList.jsx`, `AppLayout.jsx`, `theme.js`) | lint + build; Chrome headless con una página temporal (borrada) sobre el router real y el backend, a 1280 y a 500 px: `laura.perez` → «Perfil» + 9 ítems de «Finanzas», sin «Administración» (CA-26); `admin.sistema` → además Monedas, Programas y Tipos de cuenta (CA-27); `sin.permisos` → solo «Perfil», sin encabezados vacíos, barra visible (CA-28); el ítem activo es el correcto en `/`, `/accounts`, `/debts/1` (resalta «Deudas»), `/savings-plans/invitations`, `/profile` y `/admin/currencies` (CA-29); clic en un ítem navega sin recargar (CA-30); móvil: Drawer permanente oculto, el botón abre el temporal, elegir un ítem lo cierra y el contenido ocupa casi todo el ancho sin scroll horizontal (CA-33); la barra no depende del API (CA-35). Capturas revisadas. | Se tocó `theme.js` (T07): el resaltado de `MuiListItemButton` ahora también aplica a `[aria-current="page"]`, porque `NavLink` no pone `Mui-selected` y el ítem activo no se veía. En móvil las animaciones de MUI no avanzan con el reloj virtual de Chrome headless: se verificó por visibilidad y clases, no por geometría. |
| T12 | `2876231` | 2 (`UserMenu.jsx`, `AppLayout.jsx`) | lint + build; misma página temporal a 1280 y 500 px: la barra muestra el nombre del JWT y el menú ofrece «Perfil» y «Cerrar sesión» (CA-31); «Perfil» → `/profile`; «Cerrar sesión» → `/login` sin `state.from`, token borrado, barra ausente y sin recarga (CA-32); «Atrás» no regresa a la zona privada y una ruta privada sin sesión va a `/login` (CA-39); otra persona que entra tras cerrar sesión desde `/accounts` aterriza en `/` y no en `/accounts` (CA-40); con un nombre de 80 caracteres el texto se recorta con «…» y no hay scroll horizontal ni se sale el botón (CA-34). Captura revisada. | Ninguna. |
| T14 | `825d70e` | 3 (`ErrorPageContent.jsx`, `ForbiddenPage.jsx`, `NotFoundPage.jsx`) | lint + build; Chrome headless con una página temporal (borrada) sobre el router real y el backend, a 1280 y a 500 px: anónimo en `/xyz` y `/forbidden` → «404»/«403», su mensaje y solo «Iniciar sesión» → `/login` (CA-39, CA-41); USER en `/admin/currencies` → `/forbidden` con «Volver al inicio» → `/` (CA-40); USER y ADMIN en `/xyz` → «Volver al inicio»; `sin.permisos` en `/forbidden` y `/xyz` → «Ir a mi perfil» y «Cerrar sesión», sin «Volver al inicio»; «Ir a mi perfil» → `/profile` sin bucle (también tras abrir `/accounts`) y «Cerrar sesión» → `/login` con token borrado y sin `state.from` (CA-47, CA-56); sin scroll horizontal y los botones caben en móvil (CA-42). Captura del 403 en móvil revisada. | Ninguna. |

## 3. Verificación final (T15)

Chrome headless sobre páginas temporales (borradas, sin commitear) con el backend real y las cuentas semilla `laura.perez`, `admin.sistema` y `sin.permisos`, a 1280 y a 500 px (Chrome headless no baja de 500 px de ancho):

- **Pasos 1 a 11 (utilidades e interceptor, en navegador):** login sin sesión sale sin `Authorization` y el preflight CORS pasa; con sesión sale `Bearer` y `/me` responde 200; tras el logout la siguiente petición no manda token; un token vencido no se envía (401) y `getToken` devuelve su texto; el 401 de ruta protegida no trae cuerpo (`getFieldErrors` = `{}`, mensaje de sesión); el 400 de Bean Validation da errores por campo y el `detail` general; «Credenciales inválidas.»; 403 con el `detail` del backend; backend apagado → «No se pudo conectar con el servidor.»; errores que no son de Axios → «Ocurrió un error inesperado.» (CA-05 a CA-15, CA-53, CA-54). `session`, `authorities` y `homeRoute` ya se habían verificado con scripts (T01, T03, T04).
- **Paso 12 (notificaciones, antes pendiente en el navegador):** las cuatro severidades con el color del tema, un solo `Snackbar` que se reemplaza, texto largo completo y dentro de la pantalla, cierre con la X y ocultado automático (CA-21 a CA-25).
- **Pasos 13 a 21 (layouts):** verificados en T11 a T14 (menú por rol y permiso, resaltado, Drawer responsive, menú de usuario, cerrar sesión, pantalla dividida con redirección, 403/404 según la sesión).
- **Paso 22 (componentes):** `LoadingButton` con spinner, deshabilitado y ancho constante, foco de teclado visible y estado `disabled`; `ErrorAlert` con detalle, con y sin «Reintentar», 403 como `warning` sin reintento y sin conexión; `EmptyState` con y sin acción e icono personalizado (CA-43 a CA-48, CA-57).
- **Paso 23 (tema):** colores del tema en alertas y botón principal, Roboto 400/500/700 cargada, jerarquía h4 (700, 34 px) > h5 (24 px) > cuerpo (16 px) y botones sin mayúsculas (CA-49, CA-52); contraste calculado en T07 (CA-51). El resaltado del ítem activo del menú se corrigió en T11.
- `npm run lint` (0 warnings) y `npm run build` en verde; `rg` de colores `#hex`/`rgb()` fuera de `theme.js` sin resultados; `main.jsx` sin código temporal; `dist/`, `node_modules/` y `.env` ignorados por git.
- Requisito 8: capturas de login, registro, la zona privada (escritorio y móvil), la barra, el 403 en móvil y los formularios, revisadas.

**Hallazgos fuera de alcance**

- El `detail` del 403 del backend usa «usted» («No tiene permiso para realizar esta acción.») y los textos propios usan «tú»; se acepta (RN-21).
- El 404 de una ruta protegida sin sesión responde 401 antes que 404 (el backend exige token), así que ese caso se ve como sesión expirada.
- `architecture.md` conserva la marca «(objetivo)» solo en `format` (`data-display`) y `constants/` (`domainCodes.js`).
