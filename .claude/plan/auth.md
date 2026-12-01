# Plan: Autenticación y protección de rutas (auth)

| Campo | Valor |
|-------|-------|
| Slug | `auth` |
| Spec | [`specs/auth.md`](../specs/auth.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-auth` |
| Estado | Implementado |
| Última actualización | 2026-11-27 |


> **Revisión 2026-11-27 (`session-simplify`):** las secciones de este plan sobre `state.from`, `signedOut`, `logout(reason)`, `setUnauthorizedHandler` y el temporizador quedaron reemplazadas por el patrón de clase. La fuente vigente es la spec (§11) y `architecture.md` («Sesión y token»). Este plan se conserva como registro de lo implementado en su momento.

## 1. Resumen y trazabilidad

Se completan los stubs existentes sin agregar dependencias ni rutas nuevas (`router.jsx` ya coincide con `architecture.md`): `authService` y `catalogService` (dos funciones públicas), `AuthProvider` (login, logout, vencimiento por `exp`, handler de 401), `api/axiosClient.js` (interceptor de response de 401 y `setUnauthorizedHandler`), `ProtectedRoute`, `LoginPage`, `RegisterPage` y un componente propio `PasswordField`. La sesión, el token, el interceptor de request, `apiError`, `authorities`, `homeRoute`, `LoadingButton`, `ErrorAlert` y `NotificationProvider` ya existen (`front-foundation` E1) y se reutilizan tal cual.

Lo que `auth` exige a `AuthLayout` (E2 de `front-foundation`) está en §13 (R1): sin eso, CA-05 y CA-44 no se cumplen.

| HU | Página / pieza | Componentes | Endpoints (backend) |
|----|----------------|-------------|---------------------|
| HU-01 Login | `LoginPage` | `PasswordField`, `LoadingButton`, `Alert` | `auth-jwt` E1 |
| HU-02 Registro | `RegisterPage` | `RegisterFields`, `PasswordField`, `LoadingButton`, `Alert` | `user-profile` E1 |
| HU-03 Catálogos | `RegisterPage` (`useFetch` ×2) | `RegisterFields`, `ErrorAlert` | `user-profile` E2, E3 |
| HU-04 Persistencia y `exp` | `AuthProvider` (estado inicial + temporizador) | — | — |
| HU-05 401 global | `axiosClient` (interceptor + `setUnauthorizedHandler`) y `AuthProvider` (handler) | — | cualquier endpoint protegido |
| HU-06 Logout | `AuthProvider.logout` (el botón es de `AppLayout`, `front-foundation`) | — | — |
| HU-07 Solo con sesión | `ProtectedRoute` | — | — |
| HU-08 Rol / permiso | `ProtectedRoute` (`roles`, `permissions`) | — | — |

## 2. Rutas y navegación

Sin cambios en `router.jsx`: `/login` y `/register` (bajo `AuthLayout`), `ProtectedRoute` sin props para `/` y `/profile`, `permissions={[FINANCE_READ]}`, `permissions={[SAVINGS_MANAGE]}` y `roles={[ROLES.ADMIN]}` ya están. `navItems.js` no cambia. Se verifica en la tarea que cada wrapper coincide con la tabla de `architecture.md`.

| Ruta | Página | Wrapper | Ítem de menú |
|------|--------|---------|--------------|
| `/login` | `pages/auth/LoginPage.jsx` | `AuthLayout` (pública) | — |
| `/register` | `pages/auth/RegisterPage.jsx` | `AuthLayout` (pública) | — |
| (todas las privadas) | — | `ProtectedRoute` | — |

## 3. Endpoints consumidos

Base: `VITE_API_URL`. Contrato: backend `plan/auth-jwt.md` y `plan/user-profile.md`.

| # (backend) | Verbo y ruta | Request | Response | Éxito | Errores |
|-------------|--------------|---------|----------|-------|---------|
| `auth-jwt` E1 | `POST /public/auth/login` | `{ email, password }` | `{ accessToken }` | 200 | 400 (`errors`), 401 («Credenciales inválidas.») |
| `user-profile` E1 | `POST /public/auth/register` | `{ email, fullName, password, confirmPassword, academicProgramId?, currencyCode? }` | `ProfileResponse` (no se usa) | 201 | 400 (con `errors` o solo `detail`), 404, 409 |
| `user-profile` E2 | `GET /public/currencies` | — | `{ code, name, symbol }[]` | 200 | red / 500 |
| `user-profile` E3 | `GET /public/academic-programs` | — | `{ id, name }[]` | 200 | red / 500 |

## 4. Servicios

| Archivo | Función | Endpoint | Devuelve |
|---------|---------|----------|----------|
| `services/authService.js` | `login(credentials)` | `auth-jwt` E1 | `{ accessToken }` |
| | `register(body)` | `user-profile` E1 | `ProfileResponse` |
| `services/catalogService.js` | `getPublicCurrencies()` | `user-profile` E2 | `CurrencyResponse[]` |
| | `getPublicAcademicPrograms()` | `user-profile` E3 | `AcademicProgramResponse[]` |

Se elimina la línea `eslint-disable no-unused-vars` de ambos archivos al implementar el primer método. `catalogService` conserva el resto de endpoints como comentario para `admin-catalogs`.

## 5. Hooks

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useAuth` | existente | `() → { user, isAuthenticated, login, logout, signedOut }` | `LoginPage`, `ProtectedRoute`, layouts |
| `useNotification` | existente | `() → { notify }` | `AuthProvider`, `RegisterPage` |
| `useFetch` | existente (stub de C) | `useFetch(fetcher, deps)` → `{ data, loading, error, reload }` | catálogos del registro (dos llamadas) |

No se crean hooks nuevos. El estado de los formularios es local con `useState` (RN-22); no se duplica `useForm` de `ui-kit`. Dependencia: `useFetch` debe estar implementado antes de la tarea del registro (R3).

## 6. Componentes

**Reutilizables usados:** `LoadingButton` (`loading`, `type="submit"`, `fullWidth`), `ErrorAlert` (`error`, `onRetry`), `Alert`, `TextField`, `MenuItem`, `Link` de MUI con `component={RouterLink}`.

**Nuevos** (propios de `pages/auth/components/`; se suben a `components/` cuando `profile` también los use)

| Componente | Props | Por qué no basta uno existente |
|------------|-------|--------------------------------|
| `PasswordField` | `name`, `label`, `value`, `onChange`, `error?`, `helperText?`, `disabled?`, `autoComplete?` | `TextField` con `type` alternable y `IconButton` (`Visibility`/`VisibilityOff`, `aria-label` «Mostrar contraseña»/«Ocultar contraseña»). Lo usan login y registro (×3 campos). Guarda su propio `show` con `useState`. |
| `CatalogSelect` | `name`, `label`, `value`, `onChange`, `error?`, `hint`, `disabled?`, `catalog` (`{ data, loading, error, reload }`), `toOption`, `noneLabel?` | Select con estados de carga, vacío y error (`ErrorAlert` con «Reintentar») que usan programas y monedas; separarlo mantiene `RegisterFields` bajo `complexity ≤ 10`. |
| `RegisterFields` | `values`, `errors`, `onChange`, `disabled`, `currencies`, `programs` (`{ data, loading, error, reload }` cada uno) | Mantiene `RegisterPage` bajo el límite de 120 líneas por función. Pinta los seis campos y los dos `ErrorAlert` de catálogos. |

`PasswordField` y `RegisterFields` no importan servicios ni `useAuth` (presentacionales).

## 7. Estado y flujo de datos

### `AuthProvider` (`context/AuthProvider.jsx`)

Estado: `user` (`useState(readSession)`) y `signedOut` (`useState(false)`).

| Pieza | Comportamiento |
|-------|----------------|
| `login(credentials)` | `const { accessToken } = await authService.login(credentials)`; `saveToken(accessToken)`; `const claims = readSession()`; `setUser(claims)`; `setSignedOut(false)`; devuelve `claims`. Los errores suben a la página (sin `try/catch`). |
| `logout(reason?)` (`useCallback`) | `clearToken()`; `setUser(null)`; `setSignedOut(reason !== 'expired')`. Sin argumento es la acción explícita (botón). Con `'expired'` además `notify('Tu sesión expiró. Inicia sesión de nuevo.', 'warning')` y deja `signedOut` en `false`, así `ProtectedRoute` conserva `state.from` (CA-30, CA-33). Lo llaman con `'expired'` el temporizador y el handler de 401. |
| Temporizador (`useEffect`, deps `[user, logout]`) | Si `user`: `setTimeout(() => logout('expired'), Math.min(user.exp * 1000 - Date.now(), MAX_TIMEOUT_MS))` con `MAX_TIMEOUT_MS = 2 ** 31 - 1`; limpia con `clearTimeout` al cambiar `user` o desmontar (CA-31). |
| Handler de 401 (`useEffect`, deps `[logout]`) | `setUnauthorizedHandler(() => logout('expired'))`; limpieza `setUnauthorizedHandler(null)`. El interceptor vive en `axiosClient` (abajo); `AuthProvider` solo le entrega el handler (R2). |
| Valor del contexto | `useMemo` con `{ user, isAuthenticated: Boolean(user), login, logout, signedOut }`. |

### `api/axiosClient.js` (interceptor de response)

| Pieza | Comportamiento |
|-------|----------------|
| `setUnauthorizedHandler(handler)` | Exporta; guarda `handler` (función o `null`) en una variable de módulo. |
| `api.interceptors.response.use(ok => ok, onError)` | Se registra **una sola vez**, a nivel de módulo (sin `eject`). `onError`: si `error.response?.status === 401`, `error.config?.url !== '/public/auth/login'`, `getToken() !== null` y hay handler → `handler()`. Siempre devuelve `Promise.reject(error)`. El 401 del login nunca llama al handler (CA-11, CA-35). `getToken() !== null` hace que varias respuestas 401 simultáneas disparen un solo aviso, porque el primer `logout` ya borró el token (CA-37). |

### `ProtectedRoute` (`router/ProtectedRoute.jsx`)

Props: `roles?`, `permissions?` (sin valores por defecto literales; se usan con `?.`). Usa `useAuth` y `useLocation`.

| Orden | Condición | Resultado |
|-------|-----------|-----------|
| 1 | `!isAuthenticated` | `<Navigate to="/login" replace state={signedOut ? undefined : { from: location }} />` |
| 2 | `roles?.length > 0` y `!roles.some(r => hasRole(user, r))` | `<Navigate to="/forbidden" replace />` |
| 3 | `permissions?.length > 0` y `!permissions.every(p => hasPermission(user, p))` | `<Navigate to="/forbidden" replace />` |
| 4 | si no | `<Outlet />` |

### Páginas

| Página | Carga | Estado local | Después de cada acción |
|--------|-------|--------------|------------------------|
| `LoginPage` | — | `values {email, password}`, `fieldErrors`, `formError`, `submitting`; `email` inicial = `location.state?.email ?? ''` | Éxito: no navega; al cambiar `user`, `AuthLayout` redirige a `state.from ?? getHomeRoute(user)` (R1). Error: `formError`/`fieldErrors`, `password` vacía, `submitting=false`. |
| `RegisterPage` | `useFetch(() => catalogService.getPublicCurrencies(), [])` y `useFetch(() => catalogService.getPublicAcademicPrograms(), [])` | `values`, `fieldErrors`, `formError`, `submitting` | Éxito: `notify('Cuenta creada. Ya puedes iniciar sesión.', 'success')`; `navigate('/login', { state: { email: values.email } })`. Error: `formError`/`fieldErrors`, el formulario conserva lo escrito. |

La moneda por defecto se **deriva** (sin `useEffect`): `const defaultCurrency = currencies.data?.some(c => c.code === 'COP') ? 'COP' : ''` y `currencyValue = values.currencyCode || defaultCurrency` (RN-18).

## 8. Formularios

**Login** (`<form noValidate onSubmit>`)

| Campo (`name`) | Input | Inicial | Validación del cliente | Opciones |
|----------------|-------|---------|------------------------|----------|
| `email` | `TextField type="email"`, `autoComplete="username"` | `location.state?.email ?? ''` | vacío tras `trim()` → «El correo es obligatorio.» | — |
| `password` | `PasswordField`, `autoComplete="current-password"` | `''` | vacío → «La contraseña es obligatoria.» | — |

Se envía `{ email, password }` tal cual (el backend normaliza, CA-07).

**Registro**

| Campo (`name`) | Input | Inicial | Validación del cliente | Opciones |
|----------------|-------|---------|------------------------|----------|
| `fullName` | `TextField` | `''` | vacío → «El nombre completo es obligatorio.» | — |
| `email` | `TextField type="email"` | `''` | vacío → «El correo es obligatorio.» | — |
| `password` | `PasswordField`, `autoComplete="new-password"` | `''` | vacío → «La contraseña es obligatoria.» | — |
| `confirmPassword` | `PasswordField` | `''` | vacío → «La confirmación de la contraseña es obligatoria.»; distinto de `password` → «Las contraseñas no coinciden.» | — |
| `academicProgramId` | `TextField select`, opcional | `''` | ninguna | `getPublicAcademicPrograms()`; primera opción «Ninguno» (`''`); valor = `id` |
| `currencyCode` | `TextField select` | `''` (se muestra `currencyValue`, COP si existe) | ninguna | `getPublicCurrencies()`; etiqueta `Nombre (símbolo)`; valor = `code` |

Cuerpo enviado: `{ email, fullName, password, confirmPassword, academicProgramId: values.academicProgramId === '' ? null : Number(values.academicProgramId), currencyCode: currencyValue || null }`. Nada de campos extra. No se valida en el cliente la política de contraseña ni el dominio del correo (RN-10).

Mientras envía: `LoadingButton loading`, campos, selects y enlace deshabilitados.

## 9. Errores y estados

| Acción / carga | Código | Cómo se ve |
|----------------|--------|------------|
| Login | vacío en el cliente | `helperText` en el campo; no hay llamada (CA-08) |
| Login | 400 con `errors` | `helperText` por campo (`email`, `password`) |
| Login | 401 | `Alert` `error` sobre el formulario con el `detail` («Credenciales inválidas.»); contraseña limpia, correo conservado; **sin** aviso de sesión expirada (el interceptor lo excluye, CA-09, CA-11) |
| Login | sin respuesta | `Alert` «No se pudo conectar con el servidor.» (CA-10) |
| Registro | vacío / contraseñas distintas en el cliente | `helperText` por campo (CA-17, CA-18) |
| Registro | 400 con `errors` | `helperText` por campo + `Alert` con `detail` (CA-20) |
| Registro | 400 solo `detail` (política, dominio, contraseñas) | `Alert` con el `detail` tal cual (CA-18, CA-19) |
| Registro | 409 | `Alert` con el `detail` (CA-21) |
| Registro | 404 | `Alert` con el `detail` (CA-22) |
| Registro | sin respuesta | `Alert` «No se pudo conectar con el servidor.» (CA-23) |
| Catálogos | cargando | select deshabilitado con `helperText` «Cargando…»; «Crear cuenta» sigue habilitado (CA-25) |
| Catálogos | lista vacía | un `MenuItem disabled` «No hay opciones disponibles» (CA-26) |
| Catálogos | error | `ErrorAlert` con «Reintentar» (`reload` de ese `useFetch`) sobre el campo; el formulario sigue enviable (CA-27) |
| Cualquier endpoint protegido | 401 | handler → `logout('expired')`: aviso `warning` + `ProtectedRoute` lleva a `/login` con `from` (CA-33) |
| Cualquier endpoint | 403 | el interceptor no hace nada (CA-36) |
| Token en `exp` | — | `logout('expired')` (CA-30) |

El `Alert` del formulario se vacía (`setFormError('')`) al iniciar un nuevo envío (CA-12).

## 10. Permisos en la interfaz

| Elemento | Condición |
|----------|-----------|
| `/login`, `/register` | públicas; con sesión, `AuthLayout` redirige (R1) |
| Rutas de finanzas | `ProtectedRoute permissions={[FINANCE_READ]}` |
| Rutas de ahorro | `ProtectedRoute permissions={[SAVINGS_MANAGE]}` |
| Rutas de administración | `ProtectedRoute roles={[ROLES.ADMIN]}` |
| `/profile`, `/` raíz del layout | `ProtectedRoute` solo con sesión |

No hay botones de escritura en este feature.

## 11. Diseño

- Estructura: el marco (panel izquierdo, tarjeta, `AuthBrand`) es de `AuthLayout`; cada página pinta solo su contenido: `Typography variant="h4" component="h1"` con el título (no `PageHeader`, que es de `data-display` y trae acciones), `Alert` de error, campos con `Stack spacing={2}`, `LoadingButton variant="contained" fullWidth size="large"` y un `Typography` con el enlace a la otra pantalla.
- Color: acción principal `primary`; errores `error`; sin colores sueltos.
- Iconos: `Visibility` y `VisibilityOff` (`@mui/icons-material`).
- Textos: títulos «Iniciar sesión» y «Crear cuenta»; botones «Iniciar sesión» y «Crear cuenta»; enlaces «¿No tienes cuenta? Regístrate» y «¿Ya tienes cuenta? Inicia sesión»; éxito de registro «Cuenta creada. Ya puedes iniciar sesión.»; expiración «Tu sesión expiró. Inicia sesión de nuevo.»; ayuda del programa «Opcional»; ayuda de moneda «Si no eliges, usaremos COP».
- Accesibilidad: `label` en cada campo, `aria-label` en el botón de contraseña, foco inicial en «Correo» (`autoFocus`) en login.

## 12. Verificación manual

Backend en `dev` con base recién iniciada; frontend en `http://localhost:5173`. Todos con `password123`.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | anónimo | Abrir `/login` | campos, botón y enlace a `/register`; ojo en la contraseña | CA-01, CA-13 |
| 2 | `laura.perez` | Iniciar sesión | navega a `/`; en DevTools `localStorage.token`; barra con su nombre | CA-02, CA-32 |
| 3 | `admin.sistema` | Iniciar sesión | `/` con «Administración» en el menú | CA-03 |
| 4 | `sin.permisos` | Iniciar sesión | navega a `/profile` | CA-04 |
| 5 | anónimo | Abrir `/accounts`; iniciar sesión con `laura.perez` | pasa por `/login` y vuelve a `/accounts` (también con `?x=1`) | CA-05, CA-41, CA-42 |
| 6 | `  LAURA.PEREZ@icesi.edu.co ` | Iniciar sesión | entra igual | CA-07 |
| 7 | anónimo | Enviar vacío; contraseña errónea; correo inexistente; `camilo.inactivo` | mensajes bajo cada campo; `Alert` «Credenciales inválidas.» ×3; sin aviso de sesión expirada | CA-08, CA-09, CA-11 |
| 8 | anónimo | Pestaña Network: login lento (Slow 3G) | botón con spinner y campos deshabilitados | CA-06 |
| 9 | anónimo | Apagar el backend e intentar login | `Alert` «No se pudo conectar con el servidor.» | CA-10 |
| 10 | anónimo | `/register` con `ana.nueva@u.icesi.edu.co`, `Clave12345` | selects llenos (COP preseleccionada); notificación de éxito; `/login` con el correo precargado; sin token guardado | CA-13 a CA-16, CA-24 |
| 11 | anónimo | Registro con contraseñas distintas, vacío, `abc`, correo `@gmail.com`, correo ya registrado, correo de 151 caracteres | mensajes de CA-17 a CA-21 según el caso; el formulario conserva lo escrito | CA-17 a CA-21 |
| 12 | anónimo | Registro con el backend apagado; abrir `/register` con el backend apagado | `Alert` de red; `ErrorAlert` con «Reintentar» en ambos selects, que recarga al volver el backend; «Crear cuenta» sigue habilitado | CA-23, CA-27 |
| 13 | `laura.perez` | Recargar (F5) en `/debts` | sigue en `/debts` autenticada | CA-28 |
| 14 | `laura.perez` | Poner en `localStorage.token` un texto basura y recargar | navega a `/login` sin error en pantalla | CA-29 |
| 15 | `laura.perez` | Reemplazar el token por uno con la firma alterada (cambiar el último carácter) y abrir `/accounts`, y repetir recargando con F5 en esa ruta | 401 → aviso «Tu sesión expiró…», `/login`; al iniciar sesión vuelve a `/accounts` | CA-33, CA-34, CA-37 |
| 16 | `laura.perez` | Reemplazar el token por uno forjado (jwt.io, firma falsa) con `exp` a 1 minuto y esperar | a los 60 s cierra sesión sola con el aviso; sin temporizadores previos tras cerrar sesión manualmente | CA-30, CA-31 |
| 17 | `laura.perez` | «Cerrar sesión»; luego «Atrás»; luego otra persona entra | `/login` sin `from`; «Atrás» no entra; la otra persona va a `/` | CA-38 a CA-40 |
| 18 | `laura.perez` | Con sesión, abrir `/login` | redirige a `/` | CA-44 |
| 19 | `laura.perez` | Abrir `/admin/currencies` | `/forbidden` con «Volver al inicio» | CA-45 |
| 20 | `admin.sistema` | Abrir `/admin/currencies` | se ve | CA-46 |
| 21 | `sin.permisos` | Abrir `/`, `/accounts`, `/savings-plans`, `/admin/currencies`, `/profile` | `/forbidden` con «Ir a mi perfil» y «Cerrar sesión» en las cuatro primeras; `/profile` abre | CA-47 |
| 22 | `laura.perez` | Abrir `/savings-plans`, `/savings-plans/invitations` | se ven | CA-48 |
| 23 | cualquiera | Provocar un 403 de API (cuenta sin `FINANCE_WRITE` con token de otro rol no disponible: se comprueba leyendo el código del interceptor y con la herramienta de red) | la sesión no se cierra | CA-36 |
| 24 | anónimo | Abrir `/forbidden` y `/xyz`; «Atrás» tras redirecciones | se ven sin redirección; «Atrás» no regresa a una pantalla bloqueada | CA-43, CA-51 |
| 25 | — | `npm run lint` y `npm run build` | sin errores ni warnings | — |

CA-49 (lógica de roles/permisos combinados) se verifica en el paso 19 a 22 y revisando que `ProtectedRoute` use `some` para roles y `every` para permisos. CA-12 se ve repitiendo el paso 7. CA-25 y CA-26 (lista vacía) no se pueden forzar con la semilla: se verifican por revisión del código.

## 13. Riesgos y decisiones

- **R1 — Contrato con `AuthLayout` (E2 de `front-foundation`).** Al terminar `login()`, `user` cambia y `AuthLayout` redirige a la ruta de inicio *antes* de que la página navegue. Para respetar `state.from` (CA-05), el destino de esa redirección debe ser `location.state?.from ?? getHomeRoute(user)`. La página de login **no** navega tras el éxito. Se propone ajustar el plan de `front-foundation` (HU-07/CA-38) con esa regla; hasta que `AuthLayout` la cumpla, CA-05 y CA-44 no se pueden cerrar.
- **R2 — Interceptor único en `axiosClient` con `setUnauthorizedHandler` (decisión de la persona).** El interceptor se registra una vez a nivel de módulo y `AuthProvider` le asigna el handler en un `useEffect` normal. Alternativa descartada: registrarlo y retirarlo en `AuthProvider` con `useLayoutEffect`. Límite conocido: los `useEffect` de las páginas hijas corren antes que el del padre, así que un 401 en la primera carga, antes de que `AuthProvider` asigne el handler, no cerraría la sesión en ese instante; el siguiente 401 sí. Se verifica en el paso 15 recargando con el token alterado.
- **R3 — Dependencia de `useFetch` (C).** El registro usa `useFetch` para los catálogos (convención: nada de `useEffect` + `useState` sueltos). Si no está entregado al llegar a esa tarea, se coordina con C o se deja la tarea al final; no se duplica el hook.
- **R4 — `signedOut` en el contexto.** Con «Cerrar sesión», el cambio de `user` re-renderiza `ProtectedRoute` (que redirige con `from`) antes de que termine `navigate('/login')`, y el `from` de la persona anterior llegaría a la siguiente (CA-40). Alternativa descartada: navegar antes de cerrar sesión (entonces `AuthLayout` redirige de vuelta al inicio porque aún hay sesión). Se agrega `signedOut` al valor del contexto (el `architecture.md` lista solo `{ user, isAuthenticated, login, logout }`); `logout('expired')` no lo activa, así el `from` se conserva en vencimiento y 401. Cambio propuesto a `architecture.md`.
- **R5 — Doble mensaje en 401.** El interceptor muestra el aviso y rechaza el error; una página que haga su propio `notify` de error mostraría el mismo texto, porque el mensaje por defecto del 401 es «Tu sesión expiró. Inicia sesión de nuevo.»; el Snackbar único lo reemplaza sin duplicar (CA-34). Sin cambios de código.
- **R6 — Reloj del equipo.** `readSession` y el temporizador usan `Date.now()` del navegador; con el reloj adelantado el token se descarta antes de tiempo y con el reloj atrasado el temporizador tarda: el 401 cubre ese caso.
- **R7 — Contraseña y dominio solo en el backend (RN-10, C-07).** El mensaje cae en el `Alert` general, no en el campo. Aceptado.
- **Alternativas descartadas:** `useForm` de `ui-kit` (aún stub; RN-22); login automático tras el registro (C-01); aviso de `sin.permisos` desde el login (C-03, va en `profile`); `PageHeader` como título de login (es de `data-display`).
- **Cambios que se proponen a la memoria (a confirmar):** `architecture.md` («Sesión y token»: interceptor único con `setUnauthorizedHandler`, `logout(reason)`, `signedOut`, aviso también al llegar a `exp`; «Rutas»: destino de `AuthLayout` con `from`).
- **Backend:** sin cambios.
