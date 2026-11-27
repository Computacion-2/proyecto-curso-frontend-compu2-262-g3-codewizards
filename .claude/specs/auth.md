# Spec: Autenticación y protección de rutas (auth)

| Campo | Valor |
|-------|-------|
| Slug | `auth` |
| Responsable | A — Jhostin |
| Estado | Implementado |
| Última actualización | 2026-11-27 |
| Fuentes | `.claude/memory/prd.md`, `architecture.md`, `conventions.md`; `.claude/specs/front-foundation.md`; backend: `specs/auth-jwt.md`, `plan/auth-jwt.md` (E1 login), `specs/user-profile.md`, `plan/user-profile.md` (E1 registro, E2 monedas, E3 programas) |

## 1. Contexto y objetivo

Permite a la persona entrar y salir de la aplicación y garantiza que cada pantalla solo la abra quien debe. Incluye el inicio de sesión, el registro (con monedas y programas académicos públicos), el estado global de sesión (`AuthProvider`: login, logout, vencimiento del token, reacción al 401) y el wrapper `ProtectedRoute` (autenticación, rol y permiso). Cubre los requisitos 6 (Axios y JWT), 7 (protección de rutas por autenticación y por rol) y 2 (páginas Login y Registro) del taller.

Completa la **Entrega 2** de `front-foundation`: cuando `AuthProvider` expone `user`, `isAuthenticated` y `logout`, se cierran `AppLayout`, `AuthLayout` y las páginas 403/404 (ver §7).

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| Anónimo | — | `/login`, `/register`, `/forbidden` y `*`. Cualquier otra ruta lo lleva a `/login` y, tras entrar, vuelve a donde iba. |
| USER (`laura.perez`, `mateo.rios`) | `ROLE_USER` + `FINANCE_READ`, `FINANCE_WRITE`, `SAVINGS_MANAGE` | Inicia sesión y llega a `/`. Rutas de finanzas y ahorro permitidas; `/admin/**` → `/forbidden`. |
| ADMIN (`admin.sistema`) | `ROLE_ADMIN` + los tres permisos | Todo lo del USER más `/admin/**`. |
| Sin permisos (`sin.permisos@icesi.edu.co`) | `authorities` = `[]` | Inicia sesión y llega a `/profile` (RN-09). Rutas de finanzas, ahorro y administración → `/forbidden`. |
| Cuenta inactiva (`camilo.inactivo@icesi.edu.co`) | — | No puede iniciar sesión: ve «Credenciales inválidas.». |

## 3. Historias de usuario

### HU-01: Iniciar sesión
Como persona con cuenta activa quiero ingresar mi correo y contraseña en `/login` para entrar a la aplicación.

**Criterios de aceptación**

- **CA-01** — Dado un visitante en `/login`, cuando se abre la pantalla, entonces ve los campos «Correo» y «Contraseña» (con botón de mostrar u ocultar, RN-20), el botón «Iniciar sesión» y un enlace «¿No tienes cuenta? Regístrate» que navega a `/register`, dentro del marco de `AuthLayout`.
- **CA-02** — Dado `laura.perez@icesi.edu.co` con `password123`, cuando pulsa «Iniciar sesión», entonces el token queda guardado, la barra muestra su nombre y navega a `/` (RN-09).
- **CA-03** — Dado `admin.sistema@icesi.edu.co`, cuando inicia sesión, entonces navega a `/` y el menú muestra la sección «Administración».
- **CA-04** — Dado `sin.permisos@icesi.edu.co`, cuando inicia sesión, entonces navega a `/profile` y se ve el aviso «Tu cuenta aún no tiene permisos asignados.» (RN-09). El aviso lo pinta la página de perfil como `Alert` persistente (RN-17); este feature solo lleva a `/profile`.
- **CA-05** — ~~Volver a la ruta de origen (`state.from`).~~ **Retirado en §11:** tras iniciar sesión siempre se llega a la ruta de inicio (RN-09).
- **CA-06** — Dado que se está enviando la petición, cuando se espera la respuesta, entonces el botón muestra el spinner (`LoadingButton`), los campos quedan deshabilitados y no se puede enviar dos veces. *(estado de carga)*
- **CA-07** — Dado un correo con mayúsculas o espacios alrededor y la contraseña correcta, cuando inicia sesión, entonces entra igual (el backend normaliza; el cliente envía el texto tal cual).
- **CA-08** — Dados correo o contraseña vacíos, cuando pulsa «Iniciar sesión», entonces el formulario no se envía y cada campo muestra «El correo es obligatorio.» / «La contraseña es obligatoria.» (mismo texto que el backend, `conventions.md`). Si aun así el API responde 400 con `errors`, cada mensaje cae en el `helperText` de su campo (`email`, `password`). *(error 400)*
- **CA-09** — Dada una contraseña incorrecta, un correo inexistente o `camilo.inactivo` con la clave correcta, cuando el API responde 401, entonces se ve en el formulario, sin cerrar nada ni navegar, un `Alert` con «Credenciales inválidas.» (igual en los tres casos), la contraseña se limpia y el correo se conserva. *(error 401; RN-04)*
- **CA-10** — Dado que el backend está apagado, cuando intenta iniciar sesión, entonces el `Alert` dice «No se pudo conectar con el servidor.» y puede reintentar. *(error de red)*
- **CA-11** — Dado un 401 del login, cuando se muestra el error, entonces **no** aparece el aviso «Tu sesión expiró.» ni se dispara el cierre de sesión global (RN-05).
- **CA-12** — Dado un `Alert` de error visible, cuando la persona vuelve a escribir y envía, entonces el error anterior desaparece al enviar.

### HU-02: Registrarme
Como visitante con correo institucional quiero crear una cuenta en `/register` para empezar a usar la aplicación.

**Criterios de aceptación**

- **CA-13** — Dado un visitante en `/register`, cuando se abre, entonces ve los campos «Nombre completo», «Correo», «Contraseña», «Confirmar contraseña» (ambos de contraseña con botón de mostrar u ocultar, RN-20), «Programa académico» (opcional) y «Moneda», el botón «Crear cuenta» y un enlace «¿Ya tienes cuenta? Inicia sesión» a `/login`.
- **CA-14** — Dado el formulario completo y válido (por ejemplo `ana.nueva@u.icesi.edu.co`, `Clave12345`), cuando pulsa «Crear cuenta», entonces el API responde 201, aparece la notificación `success` «Cuenta creada. Ya puedes iniciar sesión.» y navega a `/login` (sin correo precargado). *(revisado en §11)*
- **CA-15** — Dado que no se elige programa, cuando se envía, entonces el registro se completa (programa opcional, RN-07). La moneda llega preseleccionada con COP si está en la lista (RN-18); si se deja vacía, el backend usa COP (RN-07).
- **CA-16** — Dado que se envía, cuando se espera la respuesta, entonces «Crear cuenta» muestra el spinner y los campos y enlaces quedan deshabilitados. *(carga)*
- **CA-17** — Dados nombre, correo, contraseña o confirmación vacíos, cuando se envía, entonces cada campo vacío muestra el mensaje del backend («El nombre completo es obligatorio.», «El correo es obligatorio.», «La contraseña es obligatoria.», «La confirmación de la contraseña es obligatoria.») y no se llama al API.
- **CA-18** — Dado que «Contraseña» y «Confirmar contraseña» no coinciden, cuando se envía, entonces se ve «Las contraseñas no coinciden.» (el backend responde 400 con ese `detail`, sin `errors`; se muestra en un `Alert` del formulario). *(error 400 sin `errors`)*
- **CA-19** — Dada una contraseña que no cumple la política (mínimo 8 caracteres, mayúscula, minúscula y número) o un correo que no es `@u.icesi.edu.co` / `@icesi.edu.co`, cuando el API responde 400 con `detail`, entonces el `Alert` del formulario muestra ese `detail` tal cual y el formulario conserva lo escrito. *(error 400; RN-10)*
- **CA-20** — Dado un campo que supera su largo (correo o nombre > 150, contraseña > 72), cuando el API responde 400 con `errors`, entonces cada mensaje aparece en el `helperText` de su campo y el `detail` («La solicitud tiene campos inválidos.») en un `Alert` arriba. *(error 400 con `errors`)*
- **CA-21** — Dado un correo ya registrado, cuando el API responde 409, entonces el `Alert` muestra el `detail` del backend tal cual y el formulario sigue abierto. *(error 409)*
- **CA-22** — Dado un programa o moneda que el backend ya no encuentra, cuando responde 404, entonces el `Alert` muestra el `detail` («Recurso no encontrado.») y el formulario sigue abierto. *(error 404)*
- **CA-23** — Dado que el backend está apagado, cuando se envía, entonces el `Alert` dice «No se pudo conectar con el servidor.». *(error de red)*

### HU-03: Elegir moneda y programa desde catálogos públicos
Como visitante quiero elegir mi moneda y mi programa académico de listas reales para que mi cuenta nazca con mis preferencias.

**Criterios de aceptación**

- **CA-24** — Dado `/register`, cuando se abre, entonces los selectores «Moneda» y «Programa académico» se llenan con `GET /public/currencies` (muestran nombre y símbolo; valor = `code`) y `GET /public/academic-programs` (muestran `name`; valor = `id`) sin necesidad de sesión.
- **CA-25** — Dado que los catálogos se están cargando, cuando se ve la pantalla, entonces los selectores muestran un estado de carga y el botón «Crear cuenta» no se bloquea por ello. *(carga; RN-18)*
- **CA-26** — Dado que una de las dos listas llega vacía, cuando se abre el selector, entonces dice «No hay opciones disponibles» y el resto del formulario sigue usable. *(vacío)*
- **CA-27** — Dado que una de las cargas falla (red o 500), cuando se ve el formulario, entonces aparece un `ErrorAlert` con el mensaje del error y «Reintentar» que vuelve a pedir las listas; el formulario sigue visible y «Crear cuenta» sigue habilitado (RN-18). *(error de carga)*

### HU-04: Mantener la sesión al recargar y reaccionar a su vencimiento
Como persona con sesión quiero seguir autenticada al recargar la página y que la aplicación me saque cuando el token ya no sirve, para no ver pantallas rotas.

**Criterios de aceptación**

- **CA-28** — Dada una sesión vigente, cuando se recarga la página (F5) en cualquier ruta privada, entonces la persona sigue autenticada, ve la misma ruta y su nombre, sin pasar por `/login`.
- **CA-29** — Dado que el token guardado ya venció o está dañado al abrir la app, cuando se carga una ruta privada, entonces se trata como sin sesión: navega a `/login` sin errores en pantalla. *(revisado en §11)*
- **CA-30** — Dada una sesión cuyo token llega a `exp` mientras la app está abierta, cuando se hace la siguiente petición a un endpoint protegido, entonces el token no se envía, el backend responde 401 y aplica CA-33. No hay temporizador. *(revisado en §11)*
- **CA-31** — ~~Sin temporizadores activos tras cerrar sesión.~~ **Retirado en §11:** ya no hay temporizador.
- **CA-32** — Dado el token guardado en `localStorage['token']`, cuando se inicia o se cierra sesión, entonces solo ese valor cambia (RN-02) y la petición siguiente usa el token nuevo o ninguno sin recargar.

### HU-05: Reacción global a un 401
Como persona con sesión quiero que, si el servidor rechaza mi token, la aplicación me lleve a iniciar sesión con un aviso claro, sin tener que manejarlo pantalla por pantalla.

**Criterios de aceptación**

- **CA-33** — Dada una sesión aparentemente vigente, cuando cualquier endpoint protegido responde 401 (token vencido o con firma inválida, cuenta desactivada por un ADMIN desde el MVC), entonces se borra el token, la app se recarga en `/login?expired=1` y se ve el aviso `warning` «Tu sesión expiró. Inicia sesión de nuevo.». *(revisado en §11)*
- **CA-34** — Dado un 401 de un endpoint protegido, cuando se muestra el aviso, entonces la pantalla de origen **no** muestra además su propio `ErrorAlert` ni notificación de error por ese mismo 401. *(sin doble mensaje)*
- **CA-35** — Dado un 401 de `POST /public/auth/login`, cuando se recibe, entonces el interceptor lo ignora (es «Credenciales inválidas.», lo maneja HU-01, RN-05).
- **CA-36** — Dado un 403 de cualquier endpoint, cuando se recibe, entonces **no** se cierra la sesión (lo maneja cada pantalla según `architecture.md`).
- **CA-37** — Dado que varias peticiones fallan con 401 a la vez, cuando se procesan, entonces el aviso aparece una sola vez y no hay bucle de redirecciones.

### HU-06: Cerrar sesión
Como persona con sesión quiero cerrar sesión desde la barra para salir de la aplicación de forma segura.

**Criterios de aceptación**

- **CA-38** — Dada una sesión, cuando pulsa «Cerrar sesión» en el menú de usuario (o en las páginas 403/404 de una cuenta sin permisos), entonces se borra el token, navega a `/login` sin `state.from` y ya no se muestran datos de la persona anterior. *(botón de `front-foundation`; la acción es `logout` de este feature)*
- **CA-39** — Dado que cerró sesión, cuando pulsa «Atrás» del navegador o escribe una ruta privada, entonces `ProtectedRoute` la lleva a `/login`.
- **CA-40** — Dado que cerró sesión, cuando otra persona inicia sesión en el mismo navegador, entonces no ve datos ni avisos de la sesión anterior.

### HU-07: Rutas privadas solo con sesión
Como persona usuaria quiero que las pantallas privadas exijan haber iniciado sesión para que nadie vea mis finanzas sin entrar.

**Criterios de aceptación**

- **CA-41** — Dado un visitante sin sesión, cuando abre `/accounts`, `/profile`, `/`, o cualquier ruta privada, entonces navega a `/login`; la pantalla privada nunca se llega a pintar ni a pedir datos. *(revisado en §11)*
- **CA-42** — Dado que inició sesión tras esa redirección, cuando el login termina, entonces vuelve a la URL original con su query string (CA-05).
- **CA-43** — Dado un visitante, cuando abre `/forbidden` o una ruta inexistente, entonces las ve sin redirección (públicas).
- **CA-44** — Dada una persona con sesión, cuando abre `/login` o `/register`, entonces navega a su ruta de inicio (RN-09). *(lo implementa `AuthLayout` de `front-foundation` con `useAuth`)*

### HU-08: Rutas por rol y por permiso
Como persona usuaria quiero que las pantallas de ahorro y administración solo se abran si tengo el permiso o rol correspondiente, y ver un mensaje claro si no.

**Criterios de aceptación**

- **CA-45** — Dado un USER, cuando abre `/admin/currencies`, `/admin/academic-programs` o `/admin/account-types`, entonces navega a `/forbidden` y se ve «403» con «Volver al inicio».
- **CA-46** — Dado un ADMIN, cuando abre cualquiera de esas rutas, entonces la ve (rol `ADMIN`).
- **CA-47** — Dado `sin.permisos`, cuando abre `/`, `/accounts`, `/savings-plans` o `/admin/...`, entonces navega a `/forbidden` y ve «Ir a mi perfil» y «Cerrar sesión» (sin «Volver al inicio», sin bucle). Sí puede abrir `/profile`.
- **CA-48** — Dado un USER, cuando abre `/savings-plans`, `/savings-plans/invitations` o `/savings-plans/:planId`, entonces las ve (`SAVINGS_MANAGE`); las rutas de finanzas (`FINANCE_READ`) también.
- **CA-49** — Dado el wrapper con `roles` y `permissions`, cuando la persona tiene al menos uno de los roles y todos los permisos pedidos, entonces entra; si falta alguno → `/forbidden` (RN-11).
- **CA-50** — Dado que el rol o permiso de la persona cambió en el MVC después de emitir su token, cuando navega, entonces la interfaz sigue usando los claims del token hasta el siguiente login, y si el backend responde 403 en una pantalla, esta lo muestra según `architecture.md` (no cierra sesión). *(RN-12)*
- **CA-51** — Dado cualquier ruta privada, cuando se resuelve la protección, entonces la redirección no deja entradas «intermedias» en el historial (`replace`): «Atrás» no devuelve a una pantalla bloqueada.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | El login es `POST /public/auth/login` `{ email, password }` → `{ accessToken }` (único campo). El token trae `sub`, `accountId`, `name`, `authorities`, `iat`, `exp`; dura 24 h por defecto. | backend `auth-jwt` E1, RN-03, RN-11 |
| RN-02 | Solo `utils/session` toca `localStorage['token']`; solo `api/axiosClient` importa `axios`; ningún servicio arma `Authorization`. `AuthProvider` usa `saveToken` / `clearToken` / `readSession`. | `architecture.md`; `front-foundation` RN-08 |
| RN-03 | Cualquier fallo de login (correo inexistente, clave incorrecta, cuenta inactiva) responde el mismo 401 «Credenciales inválidas.»; la interfaz no distingue entre ellos. | backend `auth-jwt` RN-02 |
| RN-04 | El 401 del login se muestra en el formulario con el `detail` tal cual; no es una sesión expirada. | `architecture.md` (tabla de errores) |
| RN-05 | El interceptor de response de 401 vive en `AuthProvider` (necesita `logout`), se registra en un `useEffect` y se retira en la limpieza; **excluye** `/public/auth/login`. `AuthProvider` está fuera de `RouterProvider`: la redirección a `/login` la hace `ProtectedRoute` al quedar `user` en `null`. | `architecture.md#sesión-y-token` |
| RN-06 | El registro es `POST /public/auth/register` y responde 201 con el perfil; **no** devuelve token ni abre sesión. | backend `user-profile` RN-04, E1 |
| RN-07 | Campos del registro: `email`, `fullName`, `password`, `confirmPassword` (obligatorios); `academicProgramId` (opcional); `currencyCode` (opcional, COP por defecto). Largos: correo y nombre ≤ 150, contraseña ≤ 72, moneda 3 caracteres. | backend `user-profile` RN-05, plan §3 |
| RN-08 | `ProtectedRoute` como `element` de una ruta sin `path` o con `path` padre: sin sesión → `/login`; sin rol (`roles`, basta uno) o sin permisos (`permissions`, todos) → `/forbidden`; con acceso → `<Outlet />`. Los wrappers se anidan. *(revisado en §11)* | `architecture.md#rutas` |
| RN-09 | **Ruta de inicio:** `/` si la sesión tiene `FINANCE_READ`; si no, `/profile`. El login (sin `state.from`) y `AuthLayout` con sesión activa la usan; la regla vive en un único helper compartido. `sin.permisos` ve en `/profile` el aviso «Tu cuenta aún no tiene permisos asignados.». | `front-foundation` RN-15, C-01 |
| RN-10 | La contraseña debe tener mínimo 8 caracteres con mayúscula, minúscula y número; el correo, ser `@u.icesi.edu.co` o `@icesi.edu.co`; el correo no puede estar ya registrado. Las valida el backend; el cliente muestra su `detail` y no las duplica (salvo lo obvio: campos obligatorios y confirmación igual). | backend `user-profile` RN-03, RN-07, RN-18; `conventions.md` |
| RN-11 | Reglas de autorización de la interfaz: `ROLES`/`PERMISSIONS` de `utils/authorities`; no se escriben strings como `'ROLE_ADMIN'` en páginas. Solo ocultan o redirigen; **el backend decide** (403 siempre se maneja). | `conventions.md`; `front-foundation` RN-11 |
| RN-12 | Los claims son una foto del momento del login; un cambio de rol o permisos en el MVC se refleja en la interfaz hasta el siguiente login. | `front-foundation` RN-03 |
| RN-13 | `AuthProvider` expone `{ user, isAuthenticated, login, logout }` con `useMemo`/`useCallback`; `user` son los claims decodificados (o `null`). Un token vencido o ilegible equivale a «sin sesión». | `architecture.md#sesión-y-token` |
| RN-14 | ~~Temporizador hasta `exp`.~~ **Retirada en §11:** el vencimiento se detecta con el 401 de la siguiente petición. | §11 |
| RN-15 | Registro y login comparten el marco de `AuthLayout`; los formularios usan `useForm` (`ui-kit`), `name` igual al campo del backend y `LoadingButton` para el envío. Textos visibles en español con tildes. | `conventions.md` |
| RN-16 | El registro por API no usa los validadores de `@icesi`: el MVC y la API tienen registros separados; no se redirige al MVC. | backend `auth-jwt` C-02 |
| RN-17 | El aviso «Tu cuenta aún no tiene permisos asignados.» es un `Alert` persistente que pinta `profile` en `/profile` cuando la sesión no tiene `FINANCE_READ`. `auth` no lanza notificación para eso. | C-03 |
| RN-18 | Registro: moneda con COP preseleccionada si existe en la lista; el registro nunca se bloquea porque los catálogos carguen o fallen (ambos son opcionales en el backend). | C-04 |
| RN-19 | El aviso de sesión vencida lo muestra `LoginPage` cuando la URL trae `?expired=1` (lo agrega el interceptor de 401). *(revisado en §11)* | §11 |
| RN-20 | Los campos de contraseña de login y registro tienen botón para mostrar u ocultar el texto (icono de MUI, accesible por teclado, con `aria-label`). | C-06 |
| RN-21 | Tras un registro exitoso se navega a `/login` con una notificación `success`; no se precarga el correo ni se guarda o reenvía la contraseña. *(revisado en §11)* | C-01, §11 |
| RN-22 | Login y Registro se implementan con estado local de formulario y migran a `useForm` cuando `ui-kit` lo entregue; el contrato (`name` = campo del backend, errores por campo) no cambia. | C-05 |

## 5. Datos que se muestran

| Dato | Origen | Formato | HU |
|------|--------|---------|----|
| Mensaje de credenciales inválidas | `ProblemDetail.detail` de `POST /public/auth/login` | `Alert` del formulario | HU-01 |
| Errores de campo del registro | `ProblemDetail.errors` de `POST /public/auth/register` | `helperText` por campo | HU-02 |
| Monedas | `GET /public/currencies` → `code`, `name`, `symbol` | opción «Nombre (símbolo)» | HU-03 |
| Programas académicos | `GET /public/academic-programs` → `id`, `name` | opción con el nombre | HU-03 |
| Nombre de la persona | claim `name` | texto en la barra (de `front-foundation`) | HU-01 |
| Aviso de cuenta sin permisos | texto fijo (RN-17) | `Alert` persistente en `/profile` (de `profile`) | HU-01 |
| Aviso de sesión expirada | texto fijo | notificación `warning` | HU-04, HU-05 |

## 6. Pantallas y acciones

| Pantalla / acción | Ruta | Protección | Endpoint (plan del backend) | HU |
|-------------------|------|------------|-----------------------------|----|
| Login | `/login` | Pública (con sesión → ruta de inicio) | `auth-jwt` E1 `POST /public/auth/login` | HU-01 |
| Registro | `/register` | Pública (con sesión → ruta de inicio) | `user-profile` E1 `POST /public/auth/register` | HU-02 |
| Cargar monedas | `/register` | Pública | `user-profile` E2 `GET /public/currencies` | HU-03 |
| Cargar programas | `/register` | Pública | `user-profile` E3 `GET /public/academic-programs` | HU-03 |
| Cerrar sesión | (acción, navega a `/login`) | Autenticado | Ninguno (API stateless) | HU-06 |
| Cierre por 401 / por `exp` | (global) | — | Cualquier endpoint protegido | HU-04, HU-05 |
| Protección de rutas | todas las privadas | Sesión / rol / permiso (RN-08) | — | HU-07, HU-08 |

## 7. Dependencias

- **Necesita de `front-foundation`:** `utils/session`, `utils/authorities`, `utils/apiError`, interceptor de request de `axiosClient`, `NotificationProvider`/`useNotification`, `LoadingButton`, `ErrorAlert`, `AuthLayout`, páginas 403/404 y tema.
- **Necesita de `ui-kit`:** `useForm` (`values`, `errors`, `handleChange`, `setFieldErrors`). Hasta que exista se usa estado local y se migra después (RN-22).
- **Ofrece a:**
  - `front-foundation` (Entrega 2): `useAuth` con `user`, `isAuthenticated`, `logout` para `AppLayout`, `AuthLayout` y 403/404.
  - Todos los features: `ProtectedRoute` y el helper de ruta de inicio; reacción global al 401.
  - `profile`: `/profile` debe abrirse sin `FINANCE_READ` (la protección solo pide sesión) y pintar el `Alert` de RN-17.
- **Backend:** `auth-jwt` (login, claims, 401) y `user-profile` (registro y catálogos públicos), más `rest-cors` (origen `http://localhost:5173`).

## 8. Fuera de alcance

- Pantalla de perfil y cambio de contraseña (`profile`).
- Refresh tokens, revocación en servidor, recuperación de contraseña, verificación de correo.
- «Recordarme» / sesiones de distinta duración; sincronización entre pestañas.
- Gestión de usuarios, roles y permisos (MVC).
- Bloqueo por intentos fallidos (el backend no lo ofrece).
- Pruebas automatizadas (decisión del equipo); la verificación es lint + build + recorrido manual contra el backend real.
- Cualquier cambio en el backend; si hace falta uno, se propone en su SDD.

## 9. Preguntas abiertas

Ninguna. Resueltas en la Ronda 1 (C-01 a C-07).

## 10. Clarificaciones

### Ronda 1 — 2026-11-27

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿Qué pasa tras registrarse? | A) Ir a `/login` con correo precargado · B) Login automático | A: una sola llamada y sin retener la contraseña. | CA-14, RN-21 |
| C-02 | ¿Aviso al vencer `exp` por temporizador? | A) Mismo aviso que el 401 · B) Solo logout | A: mismo aviso `warning`. | CA-30, RN-19 |
| C-03 | ¿Dónde va el aviso de `sin.permisos`? | A) `Alert` persistente en `/profile` · B) Notificación tras el login | A: lo pinta `profile`; `auth` solo lleva a `/profile`. | CA-04, RN-17 |
| C-04 | ¿Moneda y catálogos en el registro? | A) COP preseleccionada, sin bloqueo · B) Vacía · C) Bloquear hasta cargar | A. | CA-15, CA-25, CA-27, RN-18 |
| C-05 | ¿Esperar `useForm` de `ui-kit`? | A) Estado local y migrar después · B) Esperar el hook | A: no bloquea a `auth`. | §7, RN-22 |
| C-06 | ¿Botón mostrar/ocultar contraseña? | A) No · B) Sí | B: sí, en login y registro. | CA-01, CA-13, RN-20 |
| C-07 | ¿Contraseña débil o correo no institucional solo en el `Alert` general? | A) Aceptar · B) Pedir cambio al backend | A: se muestra el `detail` tal cual; sin cambios al backend. | CA-19, RN-10 |

**Cambios aplicados a la spec**

- Estado → `Clarificada`; §9 sin preguntas abiertas.
- CA-01 y CA-13 (botón de mostrar contraseña), CA-04, CA-14, CA-15, CA-25, CA-27 y CA-30 ajustados.
- Reglas nuevas: RN-17 a RN-22. §5 y §7 ajustadas.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `profile` (cuando se especifique): pintar el `Alert` persistente de RN-17 en `/profile` para quien no tiene `FINANCE_READ`.
- `architecture.md` («Sesión y token»): precisar que el cierre por `exp` también muestra el aviso «Tu sesión expiró.».

## 11. Revisión posterior — `session-simplify` (2026-11-27)

**Motivo:** alinear la sesión con lo visto en clase (S15 y S16) para que sea más fácil de explicar en la sustentación. Clase no ve `useLocation`, `<Navigate state>` ni `state.from`, y su interceptor de 401 borra el token y redirige con `window.location.href`.

**Decisión de Jhostin:** adoptar el patrón de clase.

| Antes | Ahora |
|-------|-------|
| Tras el login se vuelve a la ruta de origen (`state.from`). | Siempre a la ruta de inicio (`getHomeRoute`). |
| `signedOut` en el contexto para no conservar `from` tras «Cerrar sesión». | Eliminado: sin `from` no hace falta. |
| `logout(reason)`; con `'expired'` avisa con una notificación. | `logout()` sin argumentos y sin aviso. |
| Interceptor de 401 con `setUnauthorizedHandler` y handler de `AuthProvider`. | El interceptor borra el token y recarga en `/login?expired=1`; `LoginPage` muestra el aviso (`useSearchParams`). |
| Temporizador hasta `exp`. | Eliminado: el token vencido no se envía y el 401 resultante cierra la sesión. |
| Correo precargado en el login tras registrarse (`state.email`). | Eliminado. |

**Criterios y reglas afectados:** CA-05 y CA-31 retirados; CA-14, CA-29, CA-30, CA-33 y CA-41 reescritos; RN-14 retirada; RN-08, RN-19 y RN-21 reescritas. CA-11 (el 401 del login no cierra sesión) y CA-37 (varios 401 a la vez) siguen vigentes: el interceptor excluye el login y varios 401 terminan en una sola recarga.

**Costo aceptado:** tras una sesión vencida no se vuelve a la página donde se estaba, y la recarga completa pierde lo escrito en un formulario sin guardar (el backend lo habría rechazado igual).
