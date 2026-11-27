# Spec: Base del frontend (front-foundation)

| Campo | Valor |
|-------|-------|
| Slug | `front-foundation` |
| Responsable | A — Jhostin |
| Estado | Implementado |
| Última actualización | 2026-11-27 |
| Fuentes | `.claude/memory/prd.md`, `architecture.md`, `conventions.md`; stubs de `src/`; backend: `RestExceptionHandler`, `JwtService`, `SecurityUser`, `JwtAuthenticationFilter`, `WebSecurityConfig`, `CorsConfig`, `data.sql`, `plan/auth-jwt.md`, `plan/user-profile.md` |

## 1. Contexto y objetivo

Deja lista la base sobre la que se construyen `auth` y el resto de features: cómo se guarda y lee la sesión, cómo viaja el token, cómo se leen los errores del API, cómo se decide qué ve cada rol o permiso, y el esqueleto visual (layouts, notificaciones, estados de carga/vacío/error, páginas 403/404 y tema). Cubre los requisitos 1 (componentes reutilizables), 6 (Axios y JWT, parte de la infraestructura), 7 (la parte de `utils/authorities` que usa el wrapper) y 8 (diseño) del taller.

No incluye `AuthProvider`, `ProtectedRoute`, Login ni Registro: son de `auth`.

**Prioridad de entrega** (lo que desbloquea a `auth` y a los compañeros). Un solo slug, dos entregas (C-04):

1. **Entrega 1 — utilidades y piezas sin sesión:** HU-01 (`utils/session`), HU-02 (interceptor de request), HU-03 (`utils/apiError`), HU-04 (`utils/authorities`), HU-05 (notificaciones), HU-09 (componentes de estado) y HU-10 (tema). No dependen de `AuthProvider`.
2. **Entrega 2 — layouts y páginas que leen la sesión:** HU-06 (`AppLayout`), HU-07 (`AuthLayout`) y HU-08 (403/404 según sesión). Se cierran cuando `AuthProvider` de `auth` exponga `user`, `isAuthenticated` y `logout`.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| USER (`laura.perez`, `mateo.rios`) | `ROLE_USER` + `FINANCE_READ`, `FINANCE_WRITE`, `SAVINGS_MANAGE` | Menú «Finanzas» completo (9 ítems), sin la sección «Administración». Menú de usuario con su nombre, Perfil y Cerrar sesión. |
| ADMIN (`admin.sistema`) | `ROLE_ADMIN` + los tres permisos anteriores (y `USER_*`, `ROLES_*`, `PERMISSIONS_WRITE`, que el frontend no usa) | Todo lo del USER más la sección «Administración» (3 ítems). |
| Sin permisos (`sin.permisos@icesi.edu.co`) | Ningún rol: `authorities` = `[]` | Login válido (cuenta activa). Tras el login va a `/profile` (RN-15); no ve ítems de finanzas ni de administración. Cualquier ruta de finanzas la lleva a `/forbidden`, donde puede ir a su perfil o cerrar sesión. |
| Anónimo | — | Solo `AuthLayout`, `/forbidden` y `*`. |

## 3. Historias de usuario

### HU-01: Sesión legible desde cualquier punto de la app
Como integrante del equipo quiero leer, guardar y borrar el token desde un único lugar para que la sesión sea consistente y ningún otro archivo toque `localStorage`.

**Criterios de aceptación**

- **CA-01** — Dado un token válido guardado con la clave `token`, cuando se lee la sesión, entonces se obtienen los claims `sub`, `accountId`, `name`, `authorities`, `iat` y `exp`. *(verificable en las DevTools: Application → Local Storage → `token`, y el JWT en jwt.io)*
- **CA-02** — Dado que no hay token, o el valor no se puede decodificar (texto cualquiera, JWT truncado), cuando se lee la sesión, entonces el resultado es «sin sesión» y no se lanza ninguna excepción ni se rompe la pantalla.
- **CA-03** — Dado un token cuyo `exp` ya pasó, cuando se lee la sesión, entonces el resultado es «sin sesión». *(la validez real la decide el backend; esto solo evita usar un token que se sabe vencido)*
- **CA-04** — Dado que se guarda un token nuevo o se borra el actual, cuando se vuelve a leer la sesión (sin recargar la página), entonces refleja el cambio.
- **CA-53** — Dado un token guardado (vigente o vencido), cuando se pide el token crudo (`getToken`), entonces devuelve el texto guardado; sin token, `null`.

### HU-02: Todas las peticiones llevan el token
Como integrante del equipo quiero que toda petición al API salga con `Authorization: Bearer <token>` sin que cada servicio lo arme, para que auth pueda hacer login y el resto de features consuman endpoints protegidos.

**Criterios de aceptación**

- **CA-05** — Dado que hay sesión, cuando cualquier servicio hace una petición a un endpoint protegido (por ejemplo `GET /me`), entonces la pestaña Network muestra el header `Authorization: Bearer <token>` y el API responde 200.
- **CA-06** — Dado que no hay sesión, cuando se hace una petición (por ejemplo `POST /public/auth/login`), entonces la petición sale **sin** header `Authorization` y el preflight CORS desde `http://localhost:5173` pasa.
- **CA-54** — Dado un token guardado cuyo `exp` ya pasó, cuando se hace una petición a un endpoint protegido, entonces sale **sin** header `Authorization` (RN-16) y el API responde 401 sin cuerpo; el logout y el aviso los hace `AuthProvider`, no este interceptor.
- **CA-07** — Dado que se hace login o logout, cuando se hace la petición siguiente sin recargar la página, entonces usa el token nuevo o ya no manda ninguno (el token se lee en cada petición, no al crear la instancia).
- **CA-08** — Dado que el backend está caído o no responde, cuando se hace una petición, entonces el error llega a quien llamó sin `error.response` (lo traduce HU-03).

### HU-03: Mensajes de error del API consistentes
Como persona usuaria quiero ver mensajes claros y en español cuando algo falla, y como integrante del equipo quiero un solo lugar que lea el `ProblemDetail`, para no repetir ese código en cada formulario.

**Criterios de aceptación**

- **CA-09** — Dado un error con cuerpo `ProblemDetail` (`detail` presente), cuando se pide el mensaje, entonces es el `detail` tal cual (ya viene en español), sin `title`, `status` crudo ni texto de Axios.
- **CA-10** — Dado un 400 de Bean Validation con `errors: { campo: mensaje }`, cuando se piden los errores por campo, entonces se obtiene ese objeto `campo → mensaje`; y el mensaje general es `detail` («La solicitud tiene campos inválidos.»).
- **CA-11** — Dado un error sin `errors`, o sin cuerpo (por ejemplo un 401 de ruta protegida, que el backend emite vacío), cuando se piden los errores por campo, entonces se obtiene un objeto vacío.
- **CA-12** — Dado un error sin `detail` (cuerpo vacío o que no es `ProblemDetail`, como el 404 o 405 por defecto de Spring), cuando se pide el mensaje, entonces se usa el texto genérico del estado (RN-04).
- **CA-13** — Dado un error sin `error.response` (backend apagado, CORS rechazado, sin red), cuando se pide el mensaje, entonces es «No se pudo conectar con el servidor.».
- **CA-14** — Dado un error que no es de Axios (un `Error` de programación o `undefined`), cuando se pide el mensaje, entonces es «Ocurrió un error inesperado.» y no se lanza excepción.
- **CA-15** — Dado el login con credenciales malas, cuando el API responde 401, entonces el mensaje es «Credenciales inválidas.» (viene en `detail`; la misma respuesta para clave errónea, correo inexistente y cuenta inactiva).

### HU-04: La interfaz sabe qué puede hacer cada usuario
Como integrante del equipo quiero helpers `hasRole` y `hasPermission` sobre los claims del token para que menú, rutas y botones oculten lo que el usuario no puede usar.

**Criterios de aceptación**

- **CA-16** — Dado un usuario con `authorities` = `["FINANCE_READ", "FINANCE_WRITE", "ROLE_USER", "SAVINGS_MANAGE"]`, cuando se consulta `hasPermission` con `FINANCE_WRITE`, entonces es verdadero; con un permiso que no tiene, falso.
- **CA-17** — Dado ese mismo usuario, cuando se consulta `hasRole` con `USER`, entonces es verdadero (el claim trae `ROLE_USER`; quien llama escribe `USER`/`ADMIN` con las constantes de `ROLES`); con `ADMIN`, falso.
- **CA-18** — Dado `sin.permisos` (`authorities: []`), cuando se consulta cualquier rol o permiso, entonces es falso.
- **CA-19** — Dado un usuario nulo (sin sesión), o un rol o permiso `undefined`, cuando se consulta, entonces es falso y no se lanza excepción.
- **CA-20** — Dado que un permiso se pide con un texto parecido (`ADMIN` como permiso, `ROLE_ADMIN` con el prefijo ya puesto), cuando se consulta, entonces no coincide: cada helper usa su espacio de nombres (roles con `ROLE_`, permisos sin prefijo).

### HU-05: Avisos de éxito y de error en cualquier pantalla
Como persona usuaria quiero ver un aviso breve después de cada acción para saber si salió bien o qué falló.

**Criterios de aceptación**

- **CA-21** — Dado cualquier componente bajo `NotificationProvider`, cuando llama a `notify('Cuenta creada.', 'success')`, entonces aparece un aviso con ese texto y el color de la severidad, y desaparece solo tras unos segundos.
- **CA-22** — Dado que se usa cada severidad (`success`, `error`, `warning`, `info`), cuando se muestra el aviso, entonces cada una tiene su color del tema (ingreso/éxito en verde, error en rojo, advertencia en ámbar).
- **CA-23** — Dado un aviso visible, cuando la persona pulsa el botón de cerrar, entonces se cierra sin esperar el tiempo.
- **CA-24** — Dado un aviso visible, cuando llega otro, entonces el nuevo reemplaza al anterior (un solo `Snackbar`, C-06); nunca se solapan dos ni se encolan.
- **CA-25** — Dado que el aviso tiene un texto largo o una pantalla de móvil, cuando se muestra, entonces el texto se lee completo, sin cortarse ni salir de la pantalla.

### HU-06: Navegación clara en la zona privada
Como persona usuaria autenticada quiero un menú lateral con mis secciones y un menú de usuario para moverme por la app y cerrar sesión.

**Criterios de aceptación**

- **CA-26** — Dado un USER (`laura.perez`), cuando se abre cualquier ruta privada, entonces el menú muestra «Finanzas» con Inicio, Cuentas, Categorías, Movimientos, Recurrentes, Presupuestos, Deudas, Planes de ahorro y Reportes, el ítem fijo «Perfil» (RN-18) y **no** muestra «Administración».
- **CA-27** — Dado un ADMIN (`admin.sistema`), cuando se abre una ruta privada, entonces ve además «Administración» con Monedas, Programas y Tipos de cuenta.
- **CA-28** — Dado `sin.permisos`, cuando entra a una ruta privada permitida (`/profile`, su destino tras el login, RN-15), entonces el menú lateral muestra solo el ítem fijo «Perfil» (RN-18), sin ítems de finanzas ni de administración y sin encabezados de sección vacíos; la barra superior y el menú de usuario siguen disponibles.
- **CA-29** — Dado la ruta actual, cuando se mira el menú, entonces el ítem de esa ruta está resaltado (`/` solo con la ruta exacta, no con `/accounts`), y las rutas hijas (`/debts/:debtId`) resaltan «Deudas».
- **CA-30** — Dado cualquier ítem del menú, cuando se pulsa, entonces navega a su ruta sin recargar la página; ningún ítem queda sin acción.
- **CA-31** — Dado un usuario autenticado, cuando se mira la barra superior, entonces se ve el nombre (`name` del JWT) y, al abrir su menú, las opciones «Perfil» (navega a `/profile`) y «Cerrar sesión».
- **CA-32** — Dado el menú de usuario abierto, cuando se pulsa «Cerrar sesión», entonces se limpia la sesión, se navega a `/login` sin `state.from` y la siguiente pantalla pública no muestra datos del usuario anterior. *(depende de `logout` de `auth`)*
- **CA-33** — Dado un ancho de pantalla de móvil, cuando se abre la app, entonces el menú lateral no ocupa la pantalla: se abre desde un botón en la barra superior, se cierra al elegir un ítem y el contenido usa todo el ancho.
- **CA-34** — Dado que el nombre del usuario es largo, cuando se muestra en la barra, entonces no rompe el diseño (se recorta con puntos suspensivos).
- **CA-35** — Dado que una página hija se está cargando o falla, cuando se mira el layout, entonces barra y menú siguen visibles; el layout no depende de ninguna llamada al API.

### HU-07: Pantalla de acceso con identidad propia
Como visitante quiero que login y registro compartan una pantalla dividida con una presentación de la app, para saber qué es y qué puedo hacer antes de entrar.

**Criterios de aceptación**

- **CA-36** — Dado un visitante sin sesión, cuando abre `/login` o `/register` en una pantalla ancha, entonces ve dos mitades: a la izquierda, sobre un fondo con la paleta del tema, un icono de MUI, el nombre «Finanzas Personales» (RN-19) y una presentación corta de 3 o 4 puntos de lo que permite hacer (registrar ingresos y gastos, presupuestar el mes, controlar deudas, llevar planes de ahorro, también compartidos); a la derecha, el formulario (`<Outlet />`).
- **CA-37** — Dado un ancho de pantalla pequeño (móvil), cuando abre `/login` o `/register`, entonces la presentación no se muestra, queda solo el formulario ocupando el ancho disponible con margen y sin scroll horizontal; el nombre de la app sigue visible sobre el formulario.
- **CA-38** — Dado una persona con sesión válida, cuando abre `/login` o `/register`, entonces es redirigida a su ruta de inicio (RN-15): `/` si tiene `FINANCE_READ`, `/profile` si no. *(se completa cuando `AuthProvider` exista; ver C-04)*
- **CA-55** — Dado `/login` o `/register`, cuando se pasa de una a otra, entonces el panel izquierdo no se vuelve a pintar de cero ni parpadea (es parte del layout, no de cada página).

### HU-08: Páginas 403 y 404
Como persona usuaria quiero un mensaje claro cuando entro a algo que no existe o no puedo ver.

**Criterios de aceptación**

- **CA-39** — Dado cualquier URL inexistente (`/xyz`), cuando se abre, entonces se ve «404» y «La página que buscas no existe.» con un botón que lleva a `/`.
- **CA-40** — Dado un USER, cuando abre `/admin/currencies`, entonces `ProtectedRoute` lo lleva a `/forbidden` y se ve «403» y «No tienes permiso para ver esta página.» con el botón «Volver al inicio» (`/`). *(la redirección es de `auth`; la pantalla, de este feature)*
- **CA-41** — Dado `/forbidden` o `*` abiertos sin sesión, cuando se cargan, entonces se ven bien (son públicas) y el botón dice «Iniciar sesión» y lleva a `/login`.
- **CA-56** — Dado `sin.permisos` con sesión, cuando abre `/forbidden` o una URL inexistente, entonces ve «Ir a mi perfil» (`/profile`) y «Cerrar sesión» (limpia la sesión y navega a `/login`); no ve «Volver al inicio», así que no hay bucle entre `/` y `/forbidden`.
- **CA-42** — Dado un ancho de móvil, cuando se ven 403 y 404, entonces el texto y el botón caben sin scroll horizontal.

### HU-09: Estados de carga, vacío y error reutilizables
Como integrante del equipo quiero `LoadingButton`, `ErrorAlert` y `EmptyState` listos para que todas las pantallas muestren los mismos estados.

**Criterios de aceptación**

- **CA-43** — Dado un `LoadingButton` con `loading`, cuando se renderiza, entonces muestra un spinner, no se puede pulsar de nuevo y conserva su ancho (no «salta»).
- **CA-44** — Dado un `LoadingButton` sin `loading`, cuando se pasa el cursor o el foco de teclado, entonces muestra el hover/foco del tema; con `disabled` se ve deshabilitado.
- **CA-45** — Dado un `ErrorAlert` con un error de Axios, cuando se renderiza, entonces muestra el mensaje de HU-03 (no el texto fijo «Ocurrió un error.»); sin error no renderiza nada.
- **CA-46** — Dado un `ErrorAlert` con `onRetry`, cuando se pulsa «Reintentar», entonces se invoca `onRetry`; sin `onRetry` no se muestra el botón.
- **CA-47** — Dado un `EmptyState` con mensaje y acción, cuando se renderiza, entonces muestra un icono, el mensaje y el botón; sin acción solo el mensaje.
- **CA-57** — Dado un `ErrorAlert` con un error 403 (por ejemplo, listado cargado con permisos obsoletos del token, RN-03), cuando se renderiza, entonces se muestra con severidad `warning` y **sin** botón «Reintentar» aunque se pase `onRetry`; el mensaje es el de HU-03.
- **CA-48** — Dado que backend apagado (sin respuesta), cuando una pantalla que usa `ErrorAlert` falla al cargar, entonces el aviso dice «No se pudo conectar con el servidor.» y «Reintentar» vuelve a pedir los datos.

### HU-10: Tema y apariencia coherentes
Como persona usuaria quiero una aplicación visualmente coherente, con respuesta visible al interactuar, para saber qué puedo pulsar y qué está pasando.

**Criterios de aceptación**

- **CA-49** — Dado cualquier pantalla, cuando se revisa, entonces todos los colores salen de la paleta del tema (primary azul para la acción principal; success para ingresos y «me deben»; error para gastos y «yo debo»; warning para avisos de presupuesto) y no hay colores sueltos en componentes.
- **CA-50** — Dado cualquier botón, enlace, campo o ítem de menú, cuando se pasa el cursor, se enfoca con teclado, está deshabilitado o está cargando, entonces cada estado se distingue visualmente (el foco no se oculta).
- **CA-51** — Dado un texto sobre un color del tema (botón `warning`, `Alert` de advertencia), cuando se mide, entonces cumple contraste mínimo 4.5:1 (WCAG AA).
- **CA-52** — Dado que se cargan los textos, cuando se mira la tipografía, entonces es Roboto 400/500/700 con jerarquía visible entre títulos de página (`h4`), secciones (`h5`) y cuerpo, y los botones sin mayúsculas forzadas.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | El token es el JWT de `POST /public/auth/login`; claims: `sub` (email), `accountId` (número), `name`, `authorities` (arreglo de textos ordenado alfabéticamente), `iat`, `exp`. Duración por defecto 24 h (`JWT_EXPIRATION_MS`). | backend `JwtService.generateToken`, `auth-jwt` RN-03 |
| RN-02 | `authorities` mezcla roles con prefijo (`ROLE_ADMIN`, `ROLE_USER`) y permisos sin prefijo (`FINANCE_READ`, `FINANCE_WRITE`, `SAVINGS_MANAGE`, y otros que el frontend ignora: `USER_READ`, `USER_WRITE`, `ROLES_*`, `PERMISSIONS_WRITE`). Un usuario sin roles recibe `[]`. | `SecurityUser`, `data.sql` |
| RN-03 | Los claims son una foto del momento del login. Si ADMIN cambia roles o permisos en el MVC, la interfaz sigue mostrando lo del token hasta el siguiente login, pero el backend decide en cada petición (403 siempre se maneja). | `JwtAuthenticationFilter` (recarga el usuario en cada petición), `architecture.md` |
| RN-04 | Mensaje por estado cuando no hay `detail`: 400 «La solicitud no es válida.»; 401 «Tu sesión expiró. Inicia sesión de nuevo.»; 403 «No tienes permiso para realizar esta acción.»; 404 «No encontramos este recurso.»; 409 «La operación no se pudo completar por un conflicto con otros datos.»; 5xx «Ocurrió un error inesperado. Intenta de nuevo más tarde.»; sin respuesta «No se pudo conectar con el servidor.». | `architecture.md` (tabla de errores); textos acordados aquí |
| RN-05 | Formato del error: `{ type, title, status, detail, instance, errors? }` con `errors` como objeto `campo → primer mensaje`. El backend lo emite solo desde `RestExceptionHandler` (400, 403 por `@PreAuthorize`, 404, 409, 500) y 401 del login. El 401 de rutas protegidas (`HttpStatusEntryPoint`), y los 404/405/415 de rutas inexistentes, no traen `ProblemDetail`. | `RestExceptionHandler`, `WebSecurityConfig` |
| RN-06 | 404 del API siempre trae `detail: "Recurso no encontrado."` (no distingue recurso inexistente de ajeno); 409 trae el motivo redactado por el backend; 500, un mensaje genérico. Se muestran tal cual. | `RestExceptionHandler` |
| RN-07 | Nunca se muestra `title`, `status` crudo, ni stack de Axios. | `architecture.md` |
| RN-08 | Solo `utils/session` toca `localStorage['token']`; solo `api/axiosClient` importa `axios`; ningún servicio arma `Authorization`. | `architecture.md`, `conventions.md` |
| RN-09 | El token se lee en cada petición. El interceptor de **response** (401) NO es de este feature: lo registra `AuthProvider`. | `architecture.md#sesión-y-token` |
| RN-10 | El menú declara el mismo `role` o `permission` que su ruta en `router.jsx`; una sección sin ítems visibles no se muestra. Los ítems sin permiso se **ocultan**, no se deshabilitan. | `conventions.md`, `architecture.md` (capa `layouts/`), C-06 |
| RN-11 | Los helpers de autorización solo ocultan o deshabilitan; no son seguridad. | `architecture.md` |
| RN-12 | Los componentes de `components/` son presentacionales: no importan servicios ni `useAuth`. `ErrorAlert` puede importar `utils/apiError` (función pura). | `conventions.md` |
| RN-13 | CORS: solo se permite el origen `http://localhost:5173`, métodos `GET/POST/PUT/PATCH/DELETE/OPTIONS`, headers `Authorization` y `Content-Type`, sin credenciales. Un header propio nuevo en el cliente rompe el preflight. | `CorsConfig` |
| RN-14 | Textos visibles en español con tildes; código en inglés; comentario JSDoc con responsable en cada archivo; colores solo en `theme.js`. | `conventions.md` |
| RN-15 | **Ruta de inicio** de una sesión: `/` si tiene `FINANCE_READ`; si no, `/profile`. La usan el destino tras el login (cuando no hay `state.from`), la redirección de `AuthLayout` con sesión activa y el botón de las páginas 403/404. Tras el login, `sin.permisos` ve en `/profile` el aviso «Tu cuenta aún no tiene permisos asignados.». | C-01 |
| RN-16 | `utils/session` expone además `getToken()` (texto crudo o `null`). El interceptor de request envía `Authorization` solo si `readSession()` no es `null` (token vigente). | C-03 |
| RN-17 | Botones de `/forbidden` y `*` según la sesión: con sesión y `FINANCE_READ` → «Volver al inicio» (`/`); con sesión sin `FINANCE_READ` → «Ir a mi perfil» y «Cerrar sesión»; sin sesión → «Iniciar sesión» (`/login`). Siguen siendo rutas públicas, fuera de `AppLayout`. | C-02 |
| RN-18 | El menú lateral incluye un ítem fijo «Perfil» (`/profile`) visible para toda sesión, sin `role` ni `permission`, para que `sin.permisos` nunca vea un Drawer vacío. Va fuera de las secciones «Finanzas» y «Administración». | C-07 |
| RN-19 | Sin logo de imagen: la identidad es un icono de `@mui/icons-material` más el texto «Finanzas Personales», con colores del tema, en la barra y en el panel de `AuthLayout`. | C-08 |
| RN-20 | `ErrorAlert` con error 403 usa severidad `warning` y no ofrece «Reintentar». | C-09 |
| RN-21 | El `detail` del backend se muestra tal cual aunque su tratamiento (usted) difiera del de los textos propios del frontend (tú). No se pide cambio al backend. | C-10 |

## 5. Datos que se muestran

| Dato | Origen | Formato | HU |
|------|--------|---------|----|
| Nombre de la persona en la barra | claim `name` del JWT | texto, recortado con `…` | HU-06 |
| Ítems del menú | `authorities` del JWT filtradas contra el `role`/`permission` de cada ítem | icono + etiqueta | HU-06 |
| Mensaje de error | `ProblemDetail.detail` (o texto por estado, RN-04) | texto | HU-03, HU-09 |
| Errores por campo | `ProblemDetail.errors` | `helperText` de cada campo (lo pinta `useForm`, de `ui-kit`) | HU-03 |
| Mensaje de aviso | lo pasa quien llama a `notify` | `Snackbar` + `Alert` | HU-05 |

## 6. Pantallas y acciones

| Pantalla / acción | Ruta | Protección | Endpoint (plan del backend) | HU |
|-------------------|------|------------|-----------------------------|----|
| `AuthLayout` (marco de login y registro) | `/login`, `/register` | Públicas; con sesión → `/` | — | HU-07 |
| `AppLayout` (barra, menú, menú de usuario) | rutas hijas de `/` | Sesión válida (`ProtectedRoute`, de `auth`) | — | HU-06 |
| «Perfil» en el menú de usuario | `/profile` | Autenticado | — (la pantalla es de `profile`) | HU-06 |
| «Cerrar sesión» | navega a `/login` | Autenticado | Ninguno (API stateless) | HU-06 |
| Página 403 | `/forbidden` | Pública | — | HU-08 |
| Página 404 | `*` | Pública | — | HU-08 |
| Interceptor de request | todas | — | Todos los endpoints `/rest/**` | HU-02 |

## 7. Dependencias

- **Necesita de:** `auth` — `useAuth` (`user`, `logout`, `isAuthenticated`) para el menú de usuario, el filtrado del menú, la redirección de `AuthLayout` y los botones de 403/404 (Entrega 2). Mientras `AuthProvider` sea stub, esos comportamientos no se pueden verificar de punta a punta.
- **Acuerdo con `auth`:** el destino tras el login (RN-15) y el aviso a `sin.permisos` los aplica el login; la regla de «ruta de inicio» es una sola, compartida.
- **Ofrece a (en orden de entrega):**
  1. `auth`: `readSession`/`saveToken`/`clearToken`, interceptor de request, `getErrorMessage`/`getFieldErrors`, `hasRole`/`hasPermission`, `ROLES`/`PERMISSIONS`, `useNotification`.
  2. `ui-kit`: `getFieldErrors` para `useForm`; `LoadingButton` para `FormDialog`/`ConfirmDialog`; `ErrorAlert` y `EmptyState` para `DataTable`.
  3. `data-display`, `accounts-categories` y siguientes: `ErrorAlert` (con `onRetry`) y `EmptyState` para toda carga de página; `notify` para éxito y errores de acciones.
  4. Todos: `AppLayout` con el menú, tema.
- **Backend:** `auth-jwt` (claims, `401`), `rest-foundation` (`ProblemDetail`), `rest-cors` (origen y headers), `user-profile` (`/me` solo exige estar autenticado: base de «Perfil» para quien no tiene permisos).

## 8. Fuera de alcance

- `AuthProvider`, interceptor de response 401, programación del vencimiento, `ProtectedRoute`, Login y Registro (`auth`).
- Pantalla de perfil (`profile`) y de administración (`admin-catalogs`).
- `useForm`, `useFetch`, `DataTable`, `FormDialog`, `ConfirmDialog`, `PageHeader`, `MoneyText`, `StatCard`, `ChartCard`, `utils/format`, `constants/domainCodes` (otros responsables).
- Modo oscuro, internacionalización, `refresh token`, y gestión de usuarios, roles y permisos (MVC).
- Pruebas automatizadas (decisión del equipo).

## 9. Preguntas abiertas

Ninguna. Resueltas en la Ronda 2 (C-06 a C-10).

## 10. Clarificaciones

### Ronda 2 — 2026-11-25

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-06 | ¿El menú oculta o deshabilita ítems sin permiso? Y ¿los avisos nuevos reemplazan o se encolan (CA-24)? | Ocultar / deshabilitar; reemplazar / encolar | Ocultar (ya lo fijan `architecture.md` y `conventions.md`). Reemplazar: un solo `Snackbar` con `{ open, message, severity }`. | RN-10, CA-24, CA-26 a CA-28 |
| C-07 | ¿Qué muestra el Drawer a `sin.permisos`? | A) Ítem fijo «Perfil» · B) Drawer vacío · C) Ocultar el Drawer | A: ítem fijo «Perfil» para todos, sin `role`/`permission`. | RN-18, CA-26, CA-28 |
| C-08 | ¿Logo o identidad visual? | A) Icono MUI + nombre · B) Logo del equipo | A: icono de MUI y «Finanzas Personales», sin imágenes. | RN-19, CA-36 |
| C-09 | ¿Cómo muestra `ErrorAlert` un 403 al cargar? | A) `warning` sin Reintentar · B) Igual que otros errores | A: severidad `warning`, sin botón «Reintentar». | RN-20, CA-57 |
| C-10 | Tratamiento usted/tú entre el 403 del backend y el texto del frontend. | A) Aceptar ambos · B) Pedir unificar al backend | A: se acepta; se muestra el `detail` tal cual. | RN-21 |

**Cambios aplicados a la spec**

- Estado → `Clarificada`; §9 sin preguntas abiertas.
- CA-24 (reemplazar), CA-26 y CA-28 (ítem fijo «Perfil»), CA-36 (icono) ajustados; CA-57 nuevo.
- Reglas nuevas: RN-18 a RN-21; RN-10 precisa «ocultar».

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `architecture.md` (capa `layouts/`, «Rutas»): documentar el ítem fijo «Perfil» en el menú y la regla de ruta de inicio.
- `conventions.md` (Diseño): `ErrorAlert` con 403 en `warning` sin reintento.
- (Los pendientes de la Ronda 1 siguen vigentes.)

### Ronda 1 — 2026-11-25

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿Qué ve tras el login `sin.permisos` (sin `FINANCE_READ`), si `/` exige ese permiso? | A) Caer en `/forbidden` · B) Ir a `/profile` con aviso · C) `/` como bienvenida para todos | B: va a `/profile` (única ruta privada que puede abrir) con el aviso «Tu cuenta aún no tiene permisos asignados.». Regla única de «ruta de inicio»: `/` con `FINANCE_READ`, si no `/profile`. La misma regla rige la redirección de `AuthLayout` con sesión activa. | RN-15, CA-28, CA-38, §2, §7 |
| C-02 | El botón «Volver al inicio» de `/forbidden` y `*` hace bucle para `sin.permisos` y no hay «Cerrar sesión» fuera de `AppLayout`. | A) Botón según sesión · B) 403 dentro de `AppLayout` · C) Dejarlo | A: sin sesión «Iniciar sesión»; con sesión y `FINANCE_READ` «Volver al inicio»; con sesión sin `FINANCE_READ` «Ir a mi perfil» y «Cerrar sesión». Las páginas siguen públicas y sin layout. | RN-17, CA-40, CA-41, CA-56 |
| C-03 | ¿Cómo lee el interceptor el token si `session.js` solo expone `readSession`, `saveToken` y `clearToken`? | A) Agregar `getToken()` y enviar solo si la sesión es vigente · B) Enviar siempre el token crudo · C) Solo `readSession` | A: `getToken()` nuevo; el header solo sale con `readSession() !== null`. Un token vencido no se envía y el 401 resultante lo maneja `AuthProvider`. | RN-16, CA-53, CA-54 |
| C-04 | `AppLayout` y `AuthLayout` dependen de `useAuth` (de `auth`): ¿cómo se entrega el feature? | A) Un slug, dos entregas · B) Partir en dos slugs · C) Mover `AuthLayout` y menú de usuario a `auth` | A: un slug y un conjunto de tareas en dos entregas. Entrega 1: utilidades, notificaciones, componentes y tema. Entrega 2: layouts y 403/404 según sesión, cuando exista `AuthProvider`. La redirección de `AuthLayout` queda en este feature. | §1, §7, CA-38 |
| C-05 | *(decisión de diseño aportada por Jhostin, no era pregunta)* Pantalla de `AuthLayout` para quien no tiene sesión. | — | Pantalla dividida compartida por login y registro: izquierda con la presentación corta (nombre y 3–4 puntos, paleta del tema); derecha con el formulario. En pantallas pequeñas se oculta la presentación y queda solo el formulario. | HU-07, CA-36, CA-37, CA-55 |

**Cambios aplicados a la spec**

- §1 con las dos entregas; §2 fila de `sin.permisos`; §7 acuerdo con `auth`.
- HU-01: CA-53 (`getToken`). HU-02: CA-54 (token vencido no se envía). HU-07 reescrita (pantalla dividida): CA-36, CA-37, CA-38 modificados; CA-55 nuevo. HU-08: CA-40 y CA-41 ajustados; CA-56 nuevo. CA-28 ajustado.
- Reglas nuevas: RN-15 (ruta de inicio), RN-16 (`getToken` e interceptor), RN-17 (botones de 403/404).
- Preguntas abiertas 1, 3, 5, 6 y 7 del borrador resueltas y retiradas; el resto se renumeró (ahora 1–6).

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `prd.md`: la fila de `sin.permisos` dice «rutas → `/forbidden`»; agregar que tras el login va a `/profile`.
- `architecture.md`: en «Rutas» y «Sesión y token», documentar la regla de ruta de inicio (RN-15) y que `session.js` expone `getToken()`; el destino tras el login sin `state.from` ya no es siempre `/`.
- `auth` (cuando se especifique): el login debe aplicar RN-15 y mostrar el aviso a `sin.permisos`.
- `profile` (cuando se especifique): `/profile` debe funcionar con un usuario sin `FINANCE_READ` (no depender de datos de finanzas).
