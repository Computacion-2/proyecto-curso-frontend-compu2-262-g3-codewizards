# Informe de implementación: Autenticación y protección de rutas (auth)

| Campo | Valor |
|-------|-------|
| Slug | `auth` |
| Rama | `feature/front-auth` |
| Fecha de inicio | 2026-11-27 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `api` (instancia Axios + interceptor de request) | `src/api/axiosClient.js` | todas las llamadas; T03 le agrega el interceptor de response |
| `readSession`, `getToken`, `saveToken`, `clearToken` | `src/utils/session.js` | estado inicial, login, logout, temporizador e interceptor |
| `getErrorMessage`, `getFieldErrors` | `src/utils/apiError.js` | errores de login y registro |
| `hasRole`, `hasPermission`, `ROLES`, `PERMISSIONS` | `src/utils/authorities.js` | `ProtectedRoute` |
| `getHomeRoute` | `src/utils/homeRoute.js` | destino por defecto (lo usa `AuthLayout`) |
| `NotificationProvider` / `useNotification` | `src/context/`, `src/hooks/` | aviso de sesión expirada y éxito del registro |
| `LoadingButton`, `ErrorAlert` | `src/components/` | botones de envío y error de carga de catálogos |
| `AuthContext`, `useAuth` | `src/context/AuthContext.js`, `src/hooks/useAuth.js` | contrato ya listo; no cambian |
| `router.jsx` | `src/router/router.jsx` | ya declara `ProtectedRoute` con `roles`/`permissions` según `architecture.md`; sin cambios |
| `main.jsx` | `src/main.jsx` | orden Theme → Notification → Auth → Router correcto (el `AuthProvider` puede usar `useNotification`) |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `authService` | `src/services/authService.js` | `login`, `register` (T01) |
| `catalogService` | `src/services/catalogService.js` | `getPublicCurrencies`, `getPublicAcademicPrograms` (T02) |
| `axiosClient` | `src/api/axiosClient.js` | interceptor de response y `setUnauthorizedHandler` (T03) |
| `AuthProvider` | `src/context/AuthProvider.jsx` | login, logout, temporizador, handler (T04) |
| `ProtectedRoute` | `src/router/ProtectedRoute.jsx` | lógica completa (T05) |
| `LoginPage`, `RegisterPage` | `src/pages/auth/` | formularios (T07, T09) |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `PasswordField` | No hay campo de contraseña con mostrar/ocultar; lo usan login y registro. Propio de `pages/auth/components/` hasta que `profile` también lo use. |
| `RegisterFields` | Mantiene `RegisterPage` bajo el límite de 120 líneas por función. |

### Contradicciones entre el código, la memoria y el backend

- `useFetch` (`src/hooks/useFetch.js`) sigue siendo un stub con `TODO` (responsable C): bloquea T09, como ya anota el plan (R3).
- `AuthLayout` sigue siendo el stub original (sin redirección con sesión): `front-foundation` T13 está pendiente y su texto no menciona `state.from`; bloquea T07 (plan R1).
- `front-foundation` T11 a T15 siguen pendientes (menú, barra de usuario con «Cerrar sesión», 403/404 según sesión): el botón de cerrar sesión que cubre CA-38 a CA-40 aún no existe.
- `useForm` (`ui-kit`) sigue en stub: se usa estado local, como decidió la persona (C-05).
- Rama: la rama `feature/front-auth` se creó desde el estado posterior al merge de `front-foundation` (PR #1); las modificaciones de documentos (`specs/`, `plan/`, `tasks/auth.md`, `architecture.md`, `AGENTS.md`) siguen sin commitear.

### Impacto en el plan

- Ninguno que cambie el plan. Recomendado (fuera de este feature): añadir a `front-foundation` T13 la regla «redirigir a `location.state?.from ?? getHomeRoute(user)`» antes de implementarla.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `a4b1662` | `src/services/authService.js` | `npm run lint` y `npm run build` en verde. Verificado contra el backend real (script de Node que carga los módulos del proyecto con Vite): `login` devuelve solo `{ accessToken }`; clave errónea → 401 con `detail` «Credenciales inválidas.» (CA-09); la petición sale sin `Authorization`. | Verificado por script, no desde la consola del navegador (sin DevTools/CORS). |
| T02 | `17b288e` | `src/services/catalogService.js` | Lint y build en verde. Ambos listados responden sin sesión: monedas `{ code, name, symbol }` con COP, programas `{ id, name }` (CA-24). | Ídem. |
| T03 | `0aa1f33` | `src/api/axiosClient.js` | Lint y build en verde. Con token alterado: `/me` → 401 rechazado a quien llama y handler llamado 1 vez; el 401 del login, el 401 sin token guardado y la ausencia de handler no lo llaman; con sesión válida `/me` → 200 con Bearer (CA-11, CA-35, CA-36). Con 3 peticiones simultáneas el handler de prueba (que no borra el token) se llamó 3 veces: CA-37 (un solo aviso) se comprueba en T04 con el `logout` real, que borra el token. | Ídem. |
| T04 | `fbade7a` | `src/context/AuthProvider.jsx` | Lint y build en verde. Verificado en Chrome headless con una página temporal (borrada, no commiteada) que monta `NotificationProvider` + `AuthProvider` reales contra el backend: token basura y vencido → sin sesión (CA-29); login con clave errónea rechaza con 401 sin cerrar sesión ni avisar (CA-09, CA-11); login válido devuelve los claims y actualiza `user`/token sin recargar (CA-32); remontar con sesión vigente la conserva (CA-28); token con firma alterada + 3 peticiones simultáneas → sesión cerrada, aviso «Tu sesión expiró…», `signedOut=false` y un solo `logout` (CA-33, CA-37); token con `exp` a 3 s → cierra sola con aviso (CA-30); `logout()` antes de `exp` → `signedOut=true` y sin aviso tardío (CA-31). | Verificado con página temporal, no con la UI final (aún no hay login ni botón de cerrar sesión). |
| T05 | `c8eb6e2` | `src/router/ProtectedRoute.jsx` | Lint y build en verde. Verificado en Chrome headless con una página temporal (borrada, no commiteada) que monta el `router` real con `NotificationProvider` + `AuthProvider` y tokens reales de `laura.perez`, `admin.sistema` y `sin.permisos`: anónimo → `/accounts`, `/profile` y `/` van a `/login` y `/forbidden` y `/xyz` se ven sin redirección (CA-41, CA-43); `state.from` conserva ruta y query (`/accounts?x=1`, CA-42); la redirección usa `replace` (CA-51); USER → `/admin/*` a `/forbidden`, y `/savings-plans`, `/savings-plans/invitations`, `/accounts`, `/debts/1`, `/profile` abren (CA-45, CA-48); ADMIN abre las tres rutas `/admin/*` (CA-46); `sin.permisos` → `/`, `/accounts`, `/savings-plans` y `/admin/currencies` a `/forbidden`, `/profile` abre (CA-47); `logout()` explícito → `/login` sin `state.from` y `logout('expired')` → `/login` con `from=/accounts` (CA-33, CA-38, CA-40). Revisado en código: roles con `some`, permisos con `every` (CA-49); `router.jsx` coincide con `architecture.md` sin cambios. | Verificado con página temporal, no con la UI final. |
| T06 | `773c6b7` | `src/pages/auth/components/PasswordField.jsx` | Lint y build en verde. Misma página temporal: inicia oculto con `aria-label` «Mostrar contraseña»; el click muestra el texto y cambia a «Ocultar contraseña»; otro click lo oculta; `name`, `label`, `helperText`, estado de error, `autoComplete` y `disabled` (campo y botón) correctos. | Hover y foco visuales (los da MUI) se revisan en T07 con la pantalla real. |
| T07 | `bd8a6b4` | `src/pages/auth/LoginPage.jsx` | Lint y build en verde. Verificado en Chrome headless con una página temporal (borrada) que monta el router real, los providers reales y el backend: campos, botón, enlace a `/register`, ojo, h1, foco inicial y `autoComplete` (CA-01); vacío → mensajes bajo cada campo y sin petición, y escribir limpia el error del campo (CA-08); clave errónea, correo inexistente y `camilo.inactivo` → `Alert` «Credenciales inválidas.», contraseña limpia, correo conservado, sin aviso de sesión expirada (CA-09, CA-11) y el error desaparece al reenviar (CA-12); con la petición ralentizada: botón y campos deshabilitados, spinner y un solo envío aunque se pulse varias veces (CA-06); `laura.perez`, `admin.sistema` y `sin.permisos` inician sesión y su ruta de inicio es `/`, `/` y `/profile` (CA-02 a CA-04); `  LAURA.PEREZ@icesi.edu.co ` entra (CA-07); correo precargado desde `location.state.email`; con la URL de la API apuntando a un puerto cerrado → «No se pudo conectar con el servidor.» (CA-10). | Resuelto con `front-foundation` T13: tras el login la navegación a `/`, `/profile` y `state.from` (CA-05, CA-02 a CA-04) se verificó con `AuthLayout` real; `sin.permisos` con `from=/accounts` termina en `/forbidden`. Captura visual del formulario revisada (hover/foco los da MUI). |
| T08 | `28cc61f` | `src/pages/auth/components/RegisterFields.jsx`, `src/pages/auth/components/CatalogSelect.jsx` | Lint y build en verde. Chrome headless con una página temporal (borrada) que renderiza los campos con catálogos reales del backend: los seis `name` del backend, dos botones de mostrar contraseña y `autoComplete` (CA-13); COP preseleccionada y ayudas (CA-15); programas con «Ninguno» + los del backend y monedas «Nombre (símbolo)» (CA-24); elegir una opción dispara `onChange` con su `name`; cargando → «Cargando…» y selects deshabilitados con los campos de texto habilitados (CA-25); vacío → «No hay opciones disponibles» y «Sin seleccionar» en moneda (CA-26); error de carga → `ErrorAlert` con el mensaje de red, «Reintentar» llama a `reload` y el resto del formulario sigue usable (CA-27); errores por campo bajo cada campo (CA-17, CA-20); `disabled` deshabilita todo (CA-16). Captura revisada (etiquetas y «Ninguno» sin encimarse). | Se agregó `CatalogSelect` (no estaba en el plan) porque `RegisterFields` superaba `complexity ≤ 10` (17); plan y tarea actualizados. |
| T08b | `a80afa5` | `src/hooks/useFetch.js` | Lint y build en verde. Chrome headless con una página temporal (borrada), 18 chequeos contra el backend real y con promesas controladas: estado inicial (`loading`, `data` y `error` en `null`); datos reales de los catálogos; StrictMode termina con datos; error de red de Axios sin `response` y `reload` que lo recupera; `reload` pone `loading` y conserva `data` anterior; cambio de `deps` pide de nuevo y cancela la petición anterior (`AbortSignal`); un objeto de `deps` nuevo pero igual no vuelve a pedir; una respuesta tardía de una petición reemplazada no pisa a la vigente; desmontar cancela y un rechazo tardío no deja warnings; error no Axios y recuperación. | Tarea no prevista en el plan: `useFetch` era un stub de C (`data-display`) y bloqueaba T09; implementada con visto bueno de la persona. Avisar a C para evitar un conflicto. |
| T09 | `a9d2bba` | `src/pages/auth/RegisterPage.jsx` | Lint y build en verde. Chrome headless con una página temporal (borrada) sobre el router real y el backend real: título, botón, enlace y COP preseleccionada (CA-13, CA-24); vacío → 4 mensajes y sin petición (CA-17); contraseñas distintas → «Las contraseñas no coinciden.» sin petición (CA-18); contraseña `abc` → `Alert` «La contrasena debe tener al menos 8 caracteres.» y correo `@gmail.com` → «El correo institucional debe pertenecer al dominio @u.icesi.edu.co o @icesi.edu.co.», conservando lo escrito (CA-19); correo de 150+ caracteres → `helperText` «El correo no puede superar 150 caracteres.» + `Alert` «La solicitud tiene campos inválidos.» (CA-20); correo ya registrado → `Alert` 409 «El correo ya se encuentra registrado: …» (CA-21); enviando: botón y campos deshabilitados con spinner y un solo envío (CA-16); éxito → `/login` con el correo precargado, notificación «Cuenta creada. Ya puedes iniciar sesión.» y sin token (CA-14); la cuenta creada con USD y «Ingeniería de Sistemas» tiene esas preferencias en `GET /me`, y la creada sin elegir tiene COP y sin programa (CA-15); sin conexión → «No se pudo conectar con el servidor.» (CA-23); catálogos caídos → dos `ErrorAlert` con «Reintentar», formulario usable y «Reintentar» recarga ambos (CA-25 a CA-27). | Se crearon 2 cuentas de prueba en la base `dev` (`auth.t09.full.*` y `auth.t09.min.*@u.icesi.edu.co`). CA-22 (404) y CA-26 con la semilla real no se pueden forzar en el flujo completo (CA-26 sí se verificó en T08). El mensaje de contraseña débil llega del backend sin la «ñ» («contrasena»): se muestra tal cual (RN-21 de foundation). |

## 3. Verificación final (T10, parcial)

Hecho con Chrome headless (páginas temporales, borradas) sobre el router, los providers y el backend reales:

- **Plan §12, pasos 13 a 16 y flujo completo:** recargar en `/debts` conserva la sesión (CA-28); token basura → `/login` sin errores (CA-29); token con firma alterada → 401, `/login` con el aviso «Tu sesión expiró. Inicia sesión de nuevo.» y `state.from=/accounts`, y al iniciar sesión vuelve a `/accounts` (CA-33, CA-05); también cuando el token alterado estaba desde el primer render; token con `exp` a 4 s → cierra solo con aviso y `from=/debts` (CA-30); registro → `/login` con correo precargado → login por la UI de la cuenta nueva → `/` con `FINANCE_READ`, `FINANCE_WRITE`, `SAVINGS_MANAGE` y `ROLE_USER`.
- **Pasos 1 a 12, 17 (lógica), 18 a 22 y 24:** cubiertos en T01 a T09 y en `front-foundation` T13 (ver bitácora).
- **Requisito 8:** capturas de `/login` y `/register` a 1280 px y a 500 px: estilos del tema, colores semánticos, `LoadingButton` con spinner, botones y enlaces con acción, foco y hover de MUI, navegación entre ambas pantallas. Sin colores hex, `rgb()`, `style=` ni `console`/`alert` en el código del feature; `eslint-disable` solo en los stubs de otros features.
- `npm run lint` (0 warnings) y `npm run build` en verde.

**Pendiente (no se puede cerrar todavía):**

- `front-foundation` T11, T12 y T14 (menú, barra con «Cerrar sesión», 403/404 según la sesión): faltan CA-38 a CA-40 con el botón real, el botón «Cerrar sesión» y «Ir a mi perfil» para `sin.permisos` (CA-47), «Volver al inicio» (CA-45) y el ítem de «Administración» (CA-03). La lógica de fondo (`logout`, `signedOut`, `state.from`, `ProtectedRoute`) sí está verificada.
- Confirmar las propuestas a `architecture.md` (interceptor único con `setUnauthorizedHandler`, `logout(reason)`, `signedOut`, destino de `AuthLayout` con `from`): ya hay cambios en el archivo sin commitear.
- Estados `Implementado` de spec, plan y tasks, y fila de `auth` en `AGENTS.md`, cuando se cierre T10.

**Hallazgos fuera de alcance**

- El backend devuelve «La contrasena debe tener al menos 8 caracteres.» sin la «ñ»; se muestra tal cual (RN-21 de foundation).
- Se crearon 3 cuentas de prueba en la base `dev` (`auth.t09.full.*`, `auth.t09.min.*` y `auth.t10.*@u.icesi.edu.co`, contraseña `Clave12345`).

## 4. Cierre

- Spec, plan y tasks de `auth` → `Implementado` (2026-11-27). T01 a T10 hechas; incluye T08b (`useFetch`, no prevista) y, fuera del feature, `front-foundation` T11 a T14.
- `architecture.md` actualizado con lo confirmado por la persona: interceptor único de 401 con `setUnauthorizedHandler`, `logout(reason)` y aviso también al llegar `exp`, `signedOut` en el contexto, `ProtectedRoute` sin `from` tras un cierre explícito, destino de `AuthLayout` con `state.from`; se quitaron las marcas «(objetivo)» de `ProtectedRoute` y de «Sesión y token».
- Pendiente fuera de este feature: `front-foundation` T15 (verificación final) y avisar a C de que `useFetch` ya está implementado.
