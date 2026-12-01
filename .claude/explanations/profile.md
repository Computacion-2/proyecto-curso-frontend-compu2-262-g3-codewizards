# Explicación para la sustentación: `profile`

> Documento de estudio. Cuenta **qué** se hizo en el feature `profile` (Persona A), **cómo**, **por qué** y qué hace cada parte del código.
> Fecha: 2026-12-01 · Rama: `feature/front-profile`.

---

## 1. La idea en una frase

Cualquier persona con sesión ve y mantiene su propia cuenta en `/profile`: sus datos, su nombre y foto, su moneda y programa, y su contraseña. Además es la pantalla a la que llega quien inicia sesión **sin permisos** (`sin.permisos`), por eso muestra el aviso «Tu cuenta aún no tiene permisos asignados.». El **backend** valida todo (política de contraseña, URL de la foto, catálogos); el frontend solo **muestra** el resultado.

| Ruta | Página | Qué tiene |
|------|--------|-----------|
| `/profile` | `ProfilePage` | Resumen de la cuenta y tres tarjetas: «Mis datos», «Preferencias» y «Cambiar contraseña» |

**Rúbrica que toca:**

| # | Requisito | Peso | Qué aporta |
|---|-----------|------|-----------|
| 2 | Páginas | 15 % | Una página con 4 componentes propios |
| 3 | Hooks | 10 % | `useState`, `useFetch`, `useForm`, `useAuth`, `useNotification` |
| 6 | Axios + JWT | 15 % | `profileService` con 4 endpoints; el token lo pone el interceptor |
| 7 | Rutas protegidas | 15 % | `/profile` exige solo sesión (no `FINANCE_READ`) |
| 8 | Diseño | 10 % | Tarjetas, estados de carga y error, botones con `loading`, avisos |

---

## 2. Qué se hizo (flujo SDD)

| Paso | Archivo | Resultado |
|------|---------|-----------|
| Specify | `.claude/specs/profile.md` | 5 historias, 28 criterios, 10 reglas; contrato sacado del backend (`user-profile`) |
| Clarify | misma spec, §10 | 4 decisiones (C-01…C-04) |
| Plan | `.claude/plan/profile.md` | Un componente por tarjeta, formularios y 19 pasos de verificación |
| Tasks | `.claude/tasks/profile.md` | T01…T06 |
| Implement | `src/…` + `profile-report.md` | T01…T05, cada una con lint, build y commit |

**Decisiones, para poder defenderlas:**

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | El nombre del menú no se actualiza hasta volver a iniciar sesión; se avisa en pantalla | El menú lee el claim `name` del token y el backend no refresca tokens |
| C-02 | Al cambiar la contraseña la sesión sigue abierta | El backend no invalida los tokens ya emitidos |
| C-03 | La moneda elegida es solo un dato del perfil | Propagarla a los montos de todas las pantallas es otro feature; sigue `COP` |
| C-04 | Una columna con tres tarjetas | Cada tarjeta es un formulario con su propio endpoint |

---

## 3. Pieza por pieza

### 3.1 `services/profileService.js` (T01)

Una función `async` por endpoint, con `api`, devolviendo `res.data` y sin `try/catch`.

| Función | Endpoint |
|---------|----------|
| `getMe()` | `GET /me` |
| `updateMe(body)` | `PUT /me` (`fullName`, `photo`) |
| `updateSettings(body)` | `PUT /me/settings` (`academicProgramId`, `currencyCode`) |
| `changePassword(body)` | `PUT /me/password` (204, sin cuerpo) |

**Para explicarlo:** *S16 — instancia central de Axios con interceptores; la cuenta sale del token, nunca se envía un id.*

### 3.2 `ProfilePage.jsx` (T02)

- Carga con `useFetch(() => profileService.getMe(), [])`: tres estados (cargando con `CircularProgress`, error con `ErrorAlert` y «Reintentar», datos).
- `Alert` `warning` persistente si la sesión no tiene `FINANCE_READ` (`hasPermission(user, PERMISSIONS.FINANCE_READ)`).
- Pasa `onSaved={reload}` a las tarjetas: tras guardar se vuelve a pedir el perfil.
- El spinner solo aparece cuando aún no hay datos; en una recarga el perfil anterior sigue en pantalla.

**Para explicarlo:** *S15 — custom hook `useFetch` + `useEffect` con dependencias; S16 — la guarda de ruta solo pide sesión, y el backend decide.*

### 3.3 `ProfileSummary.jsx` (T02)

Solo lectura: `Avatar` (foto o iniciales; MUI cae a las iniciales si la imagen no carga), nombre, correo, `Chip`s de rol («Usuario», «Administrador»; un rol desconocido se ve tal cual), fecha con `formatDate`, programa y moneda («Sin definir» si son `null`).

**Para explicarlo:** *S14 — props de padre a hijo; valores calculados en el render (iniciales, texto de moneda), sin `useEffect`.*

### 3.4 `ProfileDataForm.jsx` (T03)

- Correo deshabilitado (no se envía), `fullName` y `photo` controlados con `useForm`.
- Validación del cliente: solo el nombre obligatorio, con el mensaje del backend. La URL de la foto la valida el servidor.
- Body: `{ fullName, photo }`; una foto vacía se envía como `null` y el backend la quita.
- Éxito: `notify('Perfil actualizado.')`, aviso `info` del desfase del nombre (C-01) y `onSaved()`. Error: `helperText` por campo y `Alert` con el `detail`.

**Para explicarlo:** *S16 — el `PUT` va en el manejador del `submit` con `try/catch`, nunca en un efecto.*

### 3.5 `PreferencesForm.jsx` (T04)

- Solo las cuentas con preferencias (`currencyCode` no nulo) ven el formulario; el ADMIN semilla ve un texto explicativo. El backend responde 400 si un ADMIN sin rol `USER` intenta guardarlas.
- Selects con `CatalogSelect` (el del registro) alimentados por `getPublicCurrencies` y `getPublicAcademicPrograms`. La moneda es obligatoria; el programa admite «Sin programa» (se envía `null`).
- Sin preferencias no se piden los catálogos (el `fetcher` devuelve una lista vacía).
- Un 404 (la moneda o el programa fue eliminado) se avisa y se recargan los catálogos.

### 3.6 `PasswordForm.jsx` (T05)

- Tres `PasswordField` reutilizados del registro; valida en el cliente solo lo obvio (campos obligatorios y confirmación igual), con los mensajes del backend.
- La política de la contraseña y «distinta de la actual» las valida solo el backend; se muestra su `detail`.
- Éxito: notificación, `reset()` y la sesión sigue abierta (C-02).

---

## 4. Errores y qué se ve

| Acción | Código | Cómo se ve |
|--------|--------|------------|
| Cargar el perfil | error | `ErrorAlert` con «Reintentar» |
| Guardar datos | 400 | Mensaje bajo el campo + `Alert` con el `detail` |
| Guardar preferencias | 404 | Notificación `error` y recarga de los catálogos |
| Cambiar contraseña | 400 | `Alert` con el `detail` (actual incorrecta, débil, igual a la actual); los campos se conservan |
| Cualquiera | 401 | El interceptor lleva a `/login?expired=1` |

---

## 5. Banco de preguntas para la sustentación

1. **¿Por qué `/profile` no pide `FINANCE_READ`?** Es la pantalla a la que llega `sin.permisos`; solo exige sesión y muestra el aviso. El backend sigue decidiendo el acceso a los datos.
2. **¿Por qué el nombre del menú no cambia al editarlo?** Sale del token y el backend no refresca tokens; se avisa al usuario en pantalla.
3. **¿Por qué las tarjetas son componentes separados?** Cada formulario tiene su estado, su endpoint y su manejo de errores; así ninguna página pasa los límites de ESLint.
4. **¿Por qué el formulario de preferencias depende de `currencyCode`?** Solo las cuentas con rol `USER` tienen preferencias; es un dato del API, no del token.
5. **¿Por qué la contraseña no cierra la sesión?** El backend no invalida los tokens al cambiarla.
6. **¿Por qué se reutilizan `CatalogSelect` y `PasswordField` del registro?** Hacen exactamente lo mismo; duplicarlos sería repetir código.
7. **¿Qué pasa si un ADMIN no tiene preferencias?** Ve el resumen con «Sin definir» y un texto en la tarjeta, sin formulario.
