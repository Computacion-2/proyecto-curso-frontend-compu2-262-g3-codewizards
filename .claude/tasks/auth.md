# Tasks: Autenticación y protección de rutas (auth)

| Campo | Valor |
|-------|-------|
| Slug | `auth` |
| Plan | [`plan/auth.md`](../plan/auth.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-auth` |
| Estado | Implementado |
| Bloqueos externos | **`front-foundation` T13** (`AuthLayout`): debe redirigir con sesión a `location.state?.from ?? getHomeRoute(user)` (plan R1); sin eso T07 no puede cerrar CA-02 a CA-05 en pantalla. **`data-display` (`useFetch`)**: resuelto con T08b (el hook lo implementó `auth` con acuerdo de la persona; avisar a C). **`front-foundation` T12** (botón «Cerrar sesión») debe llamar `logout()` sin argumento; depende de T04. |

**Nota de verificación (tareas sin pantalla: T03 a T05):** para comprobar desde la consola del navegador, agrega **temporalmente** en `src/main.jsx` `import.meta.env.DEV && Object.assign(window, { api, session, ... })` con los módulos que pruebes y **no lo incluyas en el commit** (`git restore src/main.jsx` antes de commitear). Backend real (`dev`, base recién iniciada), contraseña `password123` en las cuentas semilla. Para un 401 sin tocar el backend, usa un token con la firma alterada (cambia el último carácter del JWT en `localStorage.token`).

## Progreso

- [x] T01 — `authService`: login y registro [P]
- [x] T02 — `catalogService`: monedas y programas públicos [P]
- [x] T03 — `axiosClient`: interceptor de 401 y `setUnauthorizedHandler` [P]
- [x] T04 — `AuthProvider`: login, logout, vencimiento y handler de 401
- [x] T05 — `ProtectedRoute`: sesión, rol y permiso
- [x] T06 — `PasswordField` con mostrar y ocultar [P]
- [x] T07 — `LoginPage`
- [x] T08 — `RegisterFields` [P]
- [x] T08b — `useFetch` (hook de `data-display`, requisito de T09)
- [x] T09 — `RegisterPage` con catálogos públicos
- [x] T10 — Verificación final

---

## T01 — `authService`: login y registro [P]

**Cubre:** plan §3 (`auth-jwt` E1, `user-profile` E1), §4; RN-01, RN-02, RN-06
**Depende de:** —

**Archivos**

- `[modificar]` `src/services/authService.js`

**Cambios**

- Quitar la línea `eslint-disable no-unused-vars` del stub.
- `login(credentials)`: `async`, `api.post('/public/auth/login', credentials)` → `res.data` (`{ accessToken }`).
- `register(body)`: `async`, `api.post('/public/auth/register', body)` → `res.data`.
- Sin `try/catch`, sin UI. Actualizar el JSDoc (quitar el `TODO`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Consola (nota de verificación): `authService.login({ email: 'laura.perez@icesi.edu.co', password: 'password123' })` devuelve `{ accessToken }`; con clave errónea rechaza con 401 y `detail` «Credenciales inválidas.» (CA-09); la petición sale sin `Authorization` en Network (CA-06 de foundation).

**Commit:** `feat(auth): add login and register service functions (auth T01)`

---

## T02 — `catalogService`: monedas y programas públicos [P]

**Cubre:** plan §3 (`user-profile` E2, E3), §4; HU-03, CA-24
**Depende de:** —

**Archivos**

- `[modificar]` `src/services/catalogService.js`

**Cambios**

- Quitar la línea `eslint-disable no-unused-vars`.
- `getPublicCurrencies()`: `GET /public/currencies` → `res.data`.
- `getPublicAcademicPrograms()`: `GET /public/academic-programs` → `res.data`.
- El resto de endpoints de administración queda como comentario del JSDoc (los implementa `admin-catalogs`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Consola: ambas funciones responden sin sesión; monedas con `{ code, name, symbol }` (incluye `COP`) y programas con `{ id, name }` (CA-24).

**Commit:** `feat(auth): add public currency and academic program services (auth T02)`

---

## T03 — `axiosClient`: interceptor de 401 y `setUnauthorizedHandler` [P]

**Cubre:** plan §7 (`api/axiosClient.js`), R2; HU-05; RN-05, CA-11, CA-35, CA-36, CA-37
**Depende de:** —

**Archivos**

- `[modificar]` `src/api/axiosClient.js`

**Cambios**

- Variable de módulo `unauthorizedHandler = null` y `export function setUnauthorizedHandler(handler)` que la asigna (función o `null`).
- `api.interceptors.response.use(response => response, onError)` registrado **una sola vez** a nivel de módulo, sin `eject`. `onError`: si `error.response?.status === 401`, `error.config?.url !== '/public/auth/login'`, `getToken() !== null` y hay handler → llamar `unauthorizedHandler()`. Siempre `return Promise.reject(error)`.
- Actualizar el JSDoc: el interceptor de response ya vive aquí; `AuthProvider` solo entrega el handler.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Consola: `setUnauthorizedHandler(() => console.error('401'))`. Con token alterado en `localStorage`, `api.get('/me')` imprime `401` **una vez** y la promesa se rechaza igual (CA-37). Con `authService.login` y clave errónea **no** imprime (CA-11, CA-35). Con sesión válida, un 403 (o cualquier otro código) no lo imprime (CA-36). Sin token guardado, un 401 no lo imprime.

**Commit:** `feat(auth): add 401 interceptor with unauthorized handler (auth T03)`

---

## T04 — `AuthProvider`: login, logout, vencimiento y handler de 401

**Cubre:** plan §7 (`AuthProvider`), R4; HU-01 (parte), HU-04, HU-05, HU-06; RN-02, RN-13, RN-14, CA-28 a CA-32, CA-38
**Depende de:** T01, T03 (y `NotificationProvider`, ya existente)

**Archivos**

- `[modificar]` `src/context/AuthProvider.jsx`

**Cambios**

- Estado: `user` (`useState(readSession)`) y `signedOut` (`useState(false)`).
- `login(credentials)` (`useCallback`): `authService.login` → `saveToken(accessToken)` → `const claims = readSession()` → `setUser(claims)`, `setSignedOut(false)` → devuelve `claims`. Sin `try/catch`.
- `logout(reason)` (`useCallback`): `clearToken()`, `setUser(null)`, `setSignedOut(reason !== 'expired')`; con `'expired'` además `notify('Tu sesión expiró. Inicia sesión de nuevo.', 'warning')` (`useNotification`).
- `useEffect` (deps `[user, logout]`): si hay `user`, `setTimeout(() => logout('expired'), Math.min(user.exp * 1000 - Date.now(), 2 ** 31 - 1))`; limpia con `clearTimeout`.
- `useEffect` (deps `[logout]`): `setUnauthorizedHandler(() => logout('expired'))`; limpieza `setUnauthorizedHandler(null)`.
- Valor del contexto con `useMemo`: `{ user, isAuthenticated: Boolean(user), login, logout, signedOut }`. Actualizar JSDoc (quitar `TODO`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Consola/UI temporal: con `login` expuesto, `login({ email: 'laura.perez@icesi.edu.co', password: 'password123' })` guarda el token y devuelve los claims; `useAuth().user` refleja el cambio sin recargar (CA-32).
- Recargar con sesión vigente: `user` sigue presente (CA-28); con basura en `localStorage.token`: `user` es `null` sin error (CA-29).
- Token forjado en jwt.io (firma falsa) con `exp` a ~1 minuto: a los 60 s `user` pasa a `null`, `localStorage.token` queda vacío y aparece el aviso `warning` «Tu sesión expiró. Inicia sesión de nuevo.» (CA-30); `logout()` antes del vencimiento no deja ningún temporizador (se comprueba que a los 60 s no aparece el aviso, CA-31).
- Token con firma alterada y `api.get('/me')`: cierra la sesión y muestra el aviso una sola vez (CA-33, CA-37).

**Commit:** `feat(auth): implement AuthProvider with expiry and 401 handling (auth T04)`

---

## T05 — `ProtectedRoute`: sesión, rol y permiso

**Cubre:** plan §7 (`ProtectedRoute`), §2, §10; HU-07, HU-08; RN-08, RN-11, CA-39, CA-41, CA-43, CA-45 a CA-49, CA-51
**Depende de:** T04

**Archivos**

- `[modificar]` `src/router/ProtectedRoute.jsx`

**Cambios**

- Props `roles`, `permissions` (sin literales por defecto); `useAuth` (`user`, `isAuthenticated`, `signedOut`) y `useLocation`.
- Orden: sin sesión → `<Navigate to="/login" replace state={signedOut ? undefined : { from: location }} />`; si `roles?.length > 0` y ninguno cumple `hasRole(user, role)` → `<Navigate to="/forbidden" replace />`; si `permissions?.length > 0` y no cumple todos con `hasPermission` → `/forbidden`; si no, `<Outlet />`.
- Actualizar JSDoc con los usos del router (quitar `TODO`).
- Revisar `src/router/router.jsx`: coincide con la tabla de rutas de `architecture.md` (sin cambios esperados).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Sin sesión: abrir `/accounts`, `/profile`, `/` → `/login` con `state.from` (se ve en las DevTools de React Router o al volver tras T07); `/forbidden` y `/xyz` se ven sin redirección (CA-41, CA-43). «Atrás» no regresa a una pantalla bloqueada (CA-51).
- Con el token de `laura.perez` guardado (consola, nota): `/admin/currencies` → `/forbidden` (CA-45); `/savings-plans`, `/savings-plans/invitations` y `/accounts` se abren (CA-48).
- Con el de `admin.sistema`: `/admin/currencies` se abre (CA-46).
- Con el de `sin.permisos`: `/`, `/accounts`, `/savings-plans`, `/admin/currencies` → `/forbidden`; `/profile` abre (CA-47).
- Revisar en el código que roles usa `some` y permisos `every` (CA-49).

**Commit:** `feat(auth): protect routes by session, role and permission (auth T05)`

---

## T06 — `PasswordField` con mostrar y ocultar [P]

**Cubre:** plan §6 (`PasswordField`), §11; RN-20; CA-01, CA-13 (parte)
**Depende de:** —

**Archivos**

- `[nuevo]` `src/pages/auth/components/PasswordField.jsx`

**Cambios**

- Componente presentacional. Props: `name`, `label`, `value`, `onChange`, `error?`, `helperText?`, `disabled?`, `autoComplete?`. `show` con `useState(false)`.
- `TextField` (`type` según `show`, `fullWidth`, `error={Boolean(error)}`, `helperText`) con `InputAdornment` + `IconButton` (`Visibility` / `VisibilityOff`) con `aria-label` «Mostrar contraseña» / «Ocultar contraseña».
- JSDoc con responsable y props. Sin servicios ni `useAuth`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Se comprueba visualmente en T07: el ojo alterna el texto, se alcanza con teclado, tiene hover y foco, y se deshabilita con `disabled`.

**Commit:** `feat(auth): add PasswordField with show/hide toggle (auth T06)`

---

## T07 — `LoginPage`

**Cubre:** plan §7, §8 (login), §9, §11; HU-01; RN-03, RN-04, RN-09, RN-15; CA-01 a CA-12
**Depende de:** T04, T06; **bloqueada por `front-foundation` T13** para ver la redirección (R1)

**Archivos**

- `[modificar]` `src/pages/auth/LoginPage.jsx`

**Cambios**

- Estado local: `values { email, password }` (con `email` inicial `location.state?.email ?? ''`), `fieldErrors`, `formError`, `submitting`.
- Título `Typography variant="h4" component="h1"` «Iniciar sesión»; `Alert severity="error"` con `formError`; `TextField` `email` (`autoFocus`, `autoComplete="username"`) y `PasswordField` `password`; `LoadingButton variant="contained" fullWidth size="large"` «Iniciar sesión»; texto «¿No tienes cuenta? Regístrate» con `Link component={RouterLink} to="/register"`.
- `handleSubmit`: `preventDefault`; limpiar `formError`/`fieldErrors`; validar vacíos con «El correo es obligatorio.» / «La contraseña es obligatoria.» (sin llamar al API); `submitting=true`; `await login(values)` con `try/catch/finally`. Éxito: **no navega** (R1). Error: `setFieldErrors(getFieldErrors(error))`, `setFormError(getErrorMessage(error))`, `password` a `''`. `finally` → `submitting=false`.
- Campos, selects y enlace deshabilitados mientras `submitting`. Actualizar JSDoc (quitar `TODO`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Anónimo en `/login`: ve campos, botón, enlace a `/register` y el ojo (CA-01). Enviar vacío → mensajes bajo cada campo, sin petición (CA-08).
- `laura.perez` → `/` con su nombre en la barra y `localStorage.token` (CA-02, CA-32); `admin.sistema` → `/` con «Administración» (CA-03); `sin.permisos` → `/profile` (CA-04); `  LAURA.PEREZ@icesi.edu.co ` entra igual (CA-07).
- Abrir `/accounts` sin sesión, iniciar sesión → vuelve a `/accounts` (también con `?x=1`) (CA-05).
- Clave errónea, correo inexistente y `camilo.inactivo` → `Alert` «Credenciales inválidas.» ×3, contraseña vacía, correo conservado, **sin** aviso de sesión expirada (CA-09, CA-11); el error desaparece al reenviar (CA-12).
- Network lento: spinner, campos deshabilitados, un solo envío (CA-06). Backend apagado → `Alert` «No se pudo conectar con el servidor.» (CA-10).

**Commit:** `feat(auth): add login page (auth T07)`

---

## T08 — `RegisterFields` [P]

**Cubre:** plan §6 (`RegisterFields`), §8 (registro), §9 (catálogos); HU-03; RN-18; CA-13, CA-24 a CA-27
**Depende de:** T06

**Archivos**

- `[nuevo]` `src/pages/auth/components/RegisterFields.jsx`
- `[nuevo]` `src/pages/auth/components/CatalogSelect.jsx` (select de catálogo reutilizado por programas y monedas; añadido para respetar el límite de complejidad de ESLint)

**Cambios**

- Props: `values`, `errors`, `onChange`, `disabled`, `currencyValue`, `currencies`, `programs` (`{ data, loading, error, reload }` cada uno).
- Campos con `name` igual al del backend: `fullName`, `email` (`type="email"`), `password`, `confirmPassword` (`PasswordField`, `autoComplete="new-password"`), `academicProgramId` (`TextField select`, primera opción «Ninguno» con valor `''`, `helperText` «Opcional» o «Cargando…» mientras `loading`), `currencyCode` (`TextField select`, valor `currencyValue`, etiqueta `Nombre (símbolo)`, valor `code`, ayuda «Si no eliges, usaremos COP»).
- Lista vacía: un `MenuItem disabled` «No hay opciones disponibles». Error de carga: `ErrorAlert` (`error`, `onRetry={reload}`) encima del campo respectivo; los campos siguen usables.
- Presentacional: sin servicios ni `useAuth`. JSDoc con props.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Se comprueba visualmente en T09.

**Commit:** `feat(auth): add register form fields (auth T08)`

---

## T08b — `useFetch` (hook de `data-display`, requisito de T09)

**Cubre:** plan §5 (hooks), R3; no estaba en el plan original (se agregó por decisión de la persona)
**Depende de:** —

**Archivos**

- `[modificar]` `src/hooks/useFetch.js` (responsable original: C)

**Cambios**

- `useFetch(fetcher, deps = [])` → `{ data, loading, error, reload }`; cancela con `AbortController` (el `signal` se pasa al fetcher), compara `deps` por contenido, descarta respuestas de peticiones reemplazadas y conserva `data` durante una recarga. Sin `setState` síncrono en efectos.

**Validación**

- `npm run lint` y `npm run build` en verde; comportamiento verificado en Chrome headless (ver informe).

**Commit:** `feat(data-display): implement useFetch hook (auth T08b)`

---

## T09 — `RegisterPage` con catálogos públicos

**Cubre:** plan §7, §8 (registro), §9, §11; HU-02, HU-03; RN-06, RN-07, RN-10, RN-18, RN-21, RN-22; CA-13 a CA-27
**Depende de:** T02, T08; **bloqueada por `data-display` (`useFetch`)**

**Archivos**

- `[modificar]` `src/pages/auth/RegisterPage.jsx`

**Cambios**

- `useFetch(() => catalogService.getPublicCurrencies(), [])` y `useFetch(() => catalogService.getPublicAcademicPrograms(), [])`.
- Estado local: `values` (`fullName`, `email`, `password`, `confirmPassword`, `academicProgramId: ''`, `currencyCode: ''`), `fieldErrors`, `formError`, `submitting`. `currencyValue = values.currencyCode || (currencies.data?.some(c => c.code === 'COP') ? 'COP' : '')` (derivado, sin `useEffect`).
- Título «Crear cuenta», `Alert` de `formError`, `RegisterFields`, `LoadingButton` «Crear cuenta» (nunca bloqueado por los catálogos), enlace «¿Ya tienes cuenta? Inicia sesión» a `/login`.
- Validación del cliente: vacíos con los mensajes del backend («El nombre completo es obligatorio.», «El correo es obligatorio.», «La contraseña es obligatoria.», «La confirmación de la contraseña es obligatoria.») y «Las contraseñas no coinciden.». Sin llamar al API si falla.
- Envío: `authService.register({ email, fullName, password, confirmPassword, academicProgramId: values.academicProgramId === '' ? null : Number(values.academicProgramId), currencyCode: currencyValue || null })`. Éxito: `notify('Cuenta creada. Ya puedes iniciar sesión.', 'success')` y `navigate('/login', { state: { email: values.email } })`. Error: `setFieldErrors(getFieldErrors(error))`, `setFormError(getErrorMessage(error))`, el formulario conserva lo escrito. Todo deshabilitado mientras `submitting`.
- Si la función supera 120 líneas, mover lógica a `RegisterFields` o a un helper local.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Anónimo en `/register`: selects llenos, COP preseleccionada (CA-13, CA-24). Crear `ana.nueva@u.icesi.edu.co` / `Clave12345` → notificación de éxito, `/login` con el correo precargado, sin token guardado (CA-14); sin programa se completa (CA-15).
- Vacío, contraseñas distintas → mensajes por campo sin petición (CA-17, CA-18). Contraseña `abc` y correo `@gmail.com` → `Alert` con el `detail` (CA-19). Correo de 151 caracteres → `helperText` + `Alert` «La solicitud tiene campos inválidos.» (CA-20). Correo ya registrado → `Alert` 409 con el `detail` (CA-21). Spinner y campos deshabilitados al enviar (CA-16).
- Backend apagado: `Alert` de red al enviar (CA-23); al abrir `/register`, `ErrorAlert` con «Reintentar» en ambos selects, que recarga al volver el backend, y «Crear cuenta» sigue habilitado (CA-27). Cargando: «Cargando…» (CA-25). CA-22 (404) y CA-26 (lista vacía) se verifican por revisión del código.

**Commit:** `feat(auth): add register page with public catalogs (auth T09)`

---

## T10 — Verificación final

**Cubre:** todo el feature
**Depende de:** T01 a T09; `front-foundation` T11 a T14 para las partes de layout

**Validación**

- [x] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde. Sin colores sueltos, `style`, `console`, `alert`, `react-router-dom` ni `axios` fuera de `axiosClient` en lo de este feature.
- [x] Recorrido completo del plan (§12, pasos 1 a 25) sobre una base recién iniciada del backend, con `laura.perez`, `admin.sistema` y `sin.permisos`.
- [x] Errores del API vistos en pantalla según `architecture.md` (400 por campo y solo `detail`, 401, 404, 409, red).
- [x] CA-38 a CA-40 (cerrar sesión con el botón de `AppLayout`, «Atrás», otra persona inicia sesión) y CA-44 (con sesión, `/login` redirige a la ruta de inicio).
- [x] CA-33: tras un 401 con `state.from`, volver a la ruta original al iniciar sesión; tras «Cerrar sesión» **no** hay `from`.
- [x] Requisito 8 del taller en `/login` y `/register`: estilos del tema, colores semánticos, todo botón y enlace con acción, hover/foco/deshabilitado/carga, navegación clara.
- [x] Toda HU y RN de la spec está cubierta (tabla de trazabilidad del plan §1); CA-22, CA-25 y CA-26 por revisión de código.
- [x] Propuestas a la memoria aplicadas (confirmadas por la persona): `architecture.md` (destino de `AuthLayout` con `from`).
- [x] Estados actualizados: spec, plan y tasks → `Implementado`; fila de `auth` en `AGENTS.md`.

**Commit:** `chore(auth): verify feature (auth T10)` (solo si hubo cambios)
