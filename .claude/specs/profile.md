# Spec: Perfil propio

| Campo | Valor |
|-------|-------|
| Slug | `profile` |
| Responsable | A — Jhostin |
| Estado | Implementado |
| Última actualización | 2026-11-30 |
| Fuentes | `.claude/memory/prd.md`; `.claude/specs/auth.md` (RN-09, RN-17, C-03); backend: `specs/user-profile.md` y `plan/user-profile.md` (E2–E7) |

## 1. Contexto y objetivo

Cualquier persona con sesión podrá ver y mantener su propia cuenta desde `/profile`: consultar sus datos, cambiar su nombre y foto, elegir su moneda y programa académico, y cambiar su contraseña. Además, `/profile` es la pantalla a la que llega quien inicia sesión sin permisos (`sin.permisos`), por lo que debe mostrarle el aviso «Tu cuenta aún no tiene permisos asignados.». Cubre «todos los endpoints» de la condición de aprobación (`/me`, `/me/settings`, `/me/password`) y los requisitos de páginas, hooks y servicios.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| USER | solo sesión | Ve y edita sus datos, preferencias y contraseña. |
| ADMIN | solo sesión | Igual, pero las preferencias solo existen si conserva el rol `USER` (el ADMIN semilla no las tiene). |
| Sin permisos (`sin.permisos@icesi.edu.co`) | — | Entra a `/profile` y ve el aviso persistente; puede editar su perfil y su contraseña. |
| Sin sesión | — | `/login`. |

## 3. Historias de usuario

### HU-01: Ver mi perfil
Como persona con sesión quiero ver mis datos para confirmar que mi cuenta es la correcta.

**Criterios de aceptación**

- **CA-01** — Dado una sesión válida, cuando abre `/profile`, entonces ve su correo, nombre, foto (o sus iniciales si no tiene), fecha de registro, roles, programa académico y moneda.
- **CA-02** — Dado que la carga está en curso, entonces se ve un indicador de carga. *(estado)*
- **CA-03** — Dado que el API falla al cargar, entonces se ve `ErrorAlert` con «Reintentar». *(error)*
- **CA-04** — Dada una sesión sin `FINANCE_READ` (`sin.permisos`), cuando abre `/profile`, entonces ve arriba el `Alert` persistente «Tu cuenta aún no tiene permisos asignados.»; con `FINANCE_READ` no se ve.
- **CA-05** — Dada una cuenta sin preferencias (el ADMIN semilla), entonces programa y moneda se ven como «Sin definir» y no aparece el formulario de preferencias (RN-04).
- **CA-06** — Dado que el rol viene como código (`USER`, `ADMIN`), entonces se ve como etiqueta en español, no el código crudo.

### HU-02: Editar mi nombre y mi foto
Como persona con sesión quiero cambiar mi nombre y mi foto para mantener mi perfil al día.

**Criterios de aceptación**

- **CA-07** — Dado el formulario «Mis datos» con el nombre y la foto actuales, cuando cambia el nombre y guarda, entonces ve «Perfil actualizado.», los datos nuevos en la pantalla y un aviso en la tarjeta: «El cambio se verá en todo el sitio al iniciar sesión de nuevo.» (el menú toma el nombre del token; C-01).
- **CA-08** — Dada una URL `http` o `https` en «Foto», cuando guarda, entonces el avatar muestra esa imagen.
- **CA-09** — Dado que deja «Foto» vacía, cuando guarda, entonces la foto se quita y el avatar muestra sus iniciales.
- **CA-10** — Dado que el correo no es editable, entonces se muestra de solo lectura.
- **CA-11** — Dado que el envío está en curso, entonces el botón queda deshabilitado con indicador de carga. *(estado)*
- **CA-12** — Dado un nombre vacío, de más de 150 caracteres, o una foto que no es URL `http(s)` o de más de 1024 caracteres, cuando guarda, entonces el API responde 400 y cada mensaje se ve bajo su campo, con el `detail` en un `Alert` del formulario. *(error)*

### HU-03: Cambiar mi moneda y mi programa académico
Como persona con preferencias quiero elegir mi moneda y mi programa académico para que mi perfil refleje mi situación.

**Criterios de aceptación**

- **CA-13** — Dada una cuenta con preferencias, cuando abre el formulario «Preferencias», entonces ve selects de moneda y programa con las opciones de los catálogos y los valores actuales seleccionados.
- **CA-14** — Dado que elige otra moneda y otro programa y guarda, entonces ve «Preferencias actualizadas.» y los valores nuevos en el perfil.
- **CA-15** — Dado que elige «Sin programa» y guarda, entonces el programa se quita (queda «Sin definir»).
- **CA-16** — Dado que la moneda es obligatoria, entonces el select de moneda no ofrece «sin moneda».
- **CA-17** — Dado que el catálogo de monedas o programas falla al cargar, entonces el formulario muestra el `ErrorAlert` con «Reintentar» y no se puede guardar. *(error)*
- **CA-18** — Dado que el API responde 404 (moneda o programa eliminado por un ADMIN entre la carga y el guardado), entonces se ve una notificación de error, se recargan los catálogos y el formulario sigue abierto. *(error)*
- **CA-19** — Dado que el API responde 400 (por ejemplo, cuenta sin preferencias), entonces se ve el `detail` en un `Alert` del formulario. *(error)*

### HU-04: Cambiar mi contraseña
Como persona con sesión quiero cambiar mi contraseña para mantener mi cuenta segura.

**Criterios de aceptación**

- **CA-20** — Dado el formulario «Cambiar contraseña» con contraseña actual, nueva y confirmación, cuando guarda con datos válidos, entonces ve «Contraseña actualizada.», el formulario se vacía y la sesión sigue abierta (C-02).
- **CA-21** — Dado que deja un campo vacío o que la confirmación no coincide con la nueva, cuando guarda, entonces ve el error bajo el campo sin llamar al API (solo lo obvio, RN-06).
- **CA-22** — Dada una contraseña actual incorrecta, una nueva que incumple la política o igual a la actual, o una confirmación distinta, cuando el API responde 400, entonces ve el `detail` en un `Alert` del formulario y los campos de contraseña se conservan. *(error)*
- **CA-23** — Dado que el API responde 400 con `errors` por campo, entonces cada mensaje se ve bajo su campo. *(error)*
- **CA-24** — Dado que el envío está en curso, entonces el botón queda deshabilitado con indicador de carga. *(estado)*
- **CA-25** — Dado que cambió su contraseña, cuando cierra sesión y vuelve a iniciar con la nueva, entonces entra; con la anterior, recibe «Credenciales inválidas.».

### HU-05: Acceso solo con sesión
Como persona responsable de la seguridad quiero que `/profile` solo se abra con sesión y que nunca pida permisos de finanzas.

**Criterios de aceptación**

- **CA-26** — Dado un visitante sin sesión, cuando abre `/profile`, entonces va a `/login`.
- **CA-27** — Dada una sesión sin permisos, cuando abre `/profile`, entonces la pantalla se pinta (no va a `/forbidden`).
- **CA-28** — Dado un token vencido, cuando hace cualquier acción, entonces el interceptor lleva a `/login?expired=1`.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Todo opera sobre la cuenta del token; ningún request lleva el id de la cuenta. El correo no se edita. | backend `user-profile` RN-01, RN-09 |
| RN-02 | `fullName` obligatorio (≤ 150). `photo` opcional, URL `http`/`https` de hasta 1024 caracteres; vacía quita la foto. No se suben archivos. | backend RN-12 |
| RN-03 | `PUT /me/settings` reemplaza ambos campos: `currencyCode` obligatorio; `academicProgramId` nulo quita el programa. | backend RN-11 |
| RN-04 | Solo las cuentas con rol `USER` tienen preferencias. Si `currencyCode` llega `null` en el perfil, la cuenta no tiene preferencias y la UI no ofrece el formulario. | backend RN-17 |
| RN-05 | La contraseña nueva debe cumplir la política (mín. 8, mayúscula, minúscula y número) y ser distinta de la actual; la actual debe ser correcta. Lo valida el backend; la UI muestra su `detail`. | backend RN-07, RN-08 |
| RN-06 | El cliente valida solo lo obvio: campos de contraseña obligatorios y confirmación igual a la nueva («Las contraseñas no coinciden.», mensaje del backend). | `conventions.md`; `auth` RN-10 |
| RN-07 | Cambiar la contraseña no invalida los tokens ya emitidos; la sesión actual sigue. | backend RN-15; C-02 |
| RN-08 | `/profile` exige solo sesión (sin rol ni permiso) y pinta el `Alert` persistente de «sin permisos» si la sesión no tiene `FINANCE_READ`. | `auth` RN-09, RN-17 |
| RN-09 | Las listas de monedas y programas salen de los catálogos públicos (`/public/*`), los mismos del registro. | backend `user-profile` E2, E3 |
| RN-10 | Los roles se muestran con etiquetas en español (`USER` → «Usuario», `ADMIN` → «Administrador»); un rol desconocido se muestra tal cual. | `conventions.md` §códigos del dominio |

## 5. Datos que se muestran

| Dato | Origen | Formato | HU |
|------|--------|---------|----|
| Correo, nombre, foto | `GET /me` → `email`, `fullName`, `photo` | texto; `Avatar` con la foto o iniciales | HU-01 |
| Fecha de registro | `registrationDate` | `formatDate` | HU-01 |
| Roles | `roles[]` | `Chip` con etiqueta | HU-01 |
| Programa | `academicProgramId`, `academicProgramName` | texto o «Sin definir» | HU-01, HU-03 |
| Moneda | `currencyCode`, `currencyName`, `currencySymbol` | «Nombre (símbolo)» o «Sin definir» | HU-01, HU-03 |

## 6. Pantallas y acciones

| Pantalla / acción | Ruta | Protección | Endpoint (backend `user-profile`) | HU |
|-------------------|------|------------|-----------------------------------|----|
| Perfil (tres tarjetas: datos, preferencias, contraseña) | `/profile` | solo sesión | E4 `GET /me` | HU-01 |
| Guardar nombre y foto | formulario en la tarjeta | solo sesión | E5 `PUT /me` | HU-02 |
| Cargar monedas y programas | tarjeta de preferencias | solo sesión | E2 `GET /public/currencies`, E3 `GET /public/academic-programs` | HU-03 |
| Guardar preferencias | formulario en la tarjeta | solo sesión | E6 `PUT /me/settings` | HU-03 |
| Cambiar contraseña | formulario en la tarjeta | solo sesión | E7 `PUT /me/password` | HU-04 |

La ruta ya existe en `router.jsx` (autenticado) y el menú ya trae «Perfil»; este feature reemplaza el contenido de la página.

## 7. Dependencias

- **Necesita de:** `front-foundation` (`PageHeader`, `ErrorAlert`, `LoadingButton`, notificaciones, `apiError`); `auth` (`ProtectedRoute`, `useFetch`, `getPublicCurrencies`, `getPublicAcademicPrograms` del `catalogService`, `useAuth` para saber si hay `FINANCE_READ`); `ui-kit` (`useForm`).
- **Ofrece a:** `ui-polish` (pantalla final del flujo de `sin.permisos`).
- **Backend:** `user-profile` (E2–E7).

## 8. Fuera de alcance

- Registro (ya está en `auth`), recuperar contraseña, cambiar el correo, eliminar la cuenta.
- Subir archivos: la foto es solo una URL.
- Gestión de usuarios, roles y permisos (MVC).
- Usar la moneda elegida para formatear los montos en las demás pantallas (ver C-03).

## 9. Preguntas abiertas

Ninguna. Resueltas en la ronda 1 de §10.

## 10. Clarificaciones

### Ronda 1 — 2026-11-30

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | El nombre del menú sale del token y no se actualiza tras `PUT /me`. ¿Qué se hace? | A) Aceptarlo y avisar en pantalla · B) Pedir al backend un refresco de token | A) Se acepta; la tarjeta muestra «El cambio se verá en todo el sitio al iniciar sesión de nuevo.». Sin cambios en el backend. | HU-02, CA-07 |
| C-02 | Tras cambiar la contraseña, ¿la sesión sigue abierta? | A) Sigue abierta · B) Se cierra la sesión | A) Sigue abierta: el backend no invalida los tokens (backend RN-15); el formulario se vacía y se notifica el éxito. | HU-04, CA-20, RN-07 |
| C-03 | ¿Este feature expone la moneda elegida a las demás pantallas? | A) Solo dato del perfil · B) Contexto o servicio compartido para formatear montos | A) Solo dato del perfil; las demás pantallas siguen en `COP`. Queda como mejora para `ui-polish`. | §8, `conventions.md` |
| C-04 | ¿Pantalla única con tres tarjetas o pestañas? | A) Tres tarjetas en una columna · B) Pestañas | A) Tres tarjetas en una columna (datos, preferencias, contraseña). | §6 |

**Cambios aplicados a la spec**

- Estado `Clarificada`; §9 sin preguntas abiertas.
- CA-07 suma el aviso del desfase del nombre (C-01). CA-20 y RN-07 ya reflejaban C-02; §8 ya excluía C-03; §6 ya describía C-04.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `conventions.md` (§Dinero): dice que la moneda de los montos es «la de las preferencias del usuario cuando exista `profile`». Por C-03 sigue siendo `COP` por ahora; conviene ajustar esa frase cuando se haga la mejora de `ui-polish`.
