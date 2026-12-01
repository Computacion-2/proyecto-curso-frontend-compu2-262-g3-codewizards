# Tasks: Perfil propio

| Campo | Valor |
|-------|-------|
| Slug | `profile` |
| Plan | [`plan/profile.md`](../plan/profile.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-profile` (desde `dev`) |
| Estado | Pendiente |
| Bloqueos externos | Ninguno (`auth`, `ui-kit` y `front-foundation` ya están implementados; el `catalogService` público y `CatalogSelect`/`PasswordField` ya existen en `dev`) |

## Progreso

- [x] T01 — Servicio del perfil
- [ ] T02 — `ProfilePage` y `ProfileSummary`: carga, resumen y aviso de «sin permisos» (código y commit listos; falta el recorrido en navegador)
- [ ] T03 — Editar nombre y foto (`ProfileDataForm`) (idem)
- [ ] T04 — Preferencias: moneda y programa (`PreferencesForm`) (idem)
- [ ] T05 — Cambiar contraseña (`PasswordForm`) (idem)
- [ ] T06 — Verificación final y cierre documental

Todas dependen de la anterior; no hay tareas paralelas. Antes de empezar: `git switch dev && git pull && git switch -c feature/front-profile`. Para los recorridos, registrar una cuenta de prueba en `/register` (`prueba.<hora>@u.icesi.edu.co`) y usarla para todo lo que modifica datos.

---

## T01 — Servicio del perfil

**Cubre:** plan §3 y §4; E4, E5, E6, E7
**Depende de:** —

**Archivos**

- `[modificar]` `src/services/profileService.js`

**Cambios**

- Quitar el `eslint-disable` del stub y el `TODO`; conservar el encabezado con responsable y la lista de endpoints.
- Agregar `getMe()` (`GET /me`), `updateMe(body)` (`PUT /me`), `updateSettings(body)` (`PUT /me/settings`) y `changePassword(body)` (`PUT /me/password`).
- Todas `async`, con `api`, devolviendo `res.data` y sin `try/catch`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Con el backend en `dev` y el token de `laura.perez` (`curl`): `GET /me` 200 con programa y moneda; `PUT /me` con el mismo nombre y `photo: null` 200 (restaurar la foto después); `PUT /me/settings` con `currencyCode: "COP"` y el mismo programa 200; `PUT /me/password` con la actual incorrecta → 400 con `detail`. No dejar datos modificados.

**Commit:** `feat(profile): add profile service (profile T01)`

---

## T02 — `ProfilePage` y `ProfileSummary`: carga, resumen y aviso de «sin permisos»

**Cubre:** HU-01, HU-05; CA-01 a CA-06, CA-26 a CA-28; plan §6, §7 (página), §9 (carga), §10, §11; RN-08, RN-10
**Depende de:** T01

**Archivos**

- `[modificar]` `src/pages/profile/ProfilePage.jsx`
- `[nuevo]` `src/pages/profile/components/ProfileSummary.jsx`

**Cambios**

- `ProfilePage`: `useFetch(() => profileService.getMe(), [])`; `PageHeader` «Mi perfil»; `Alert` `warning` «Tu cuenta aún no tiene permisos asignados.» cuando `!hasPermission(user, PERMISSIONS.FINANCE_READ)`; `CircularProgress` solo mientras no hay datos; `ErrorAlert` con «Reintentar» si falla; columna de máximo 720 px con `Stack spacing={3}`. Quitar el `TODO`.
- `ProfileSummary({ profile })`: `Card` con `Avatar` (foto o iniciales calculadas con una función local), nombre, correo, fecha con `formatDate`, `Chip`s de rol con `ROLE_LABELS` (`USER` → «Usuario», `ADMIN` → «Administrador»; otro rol tal cual), programa y moneda («Sin definir» si son `null`; moneda como «Nombre (símbolo)»).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/profile` → resumen con su correo, nombre, fecha, rol «Usuario», programa y moneda; avatar con iniciales porque la foto de ejemplo no carga (CA-01, CA-06). `admin.sistema` → rol «Administrador», programa y moneda «Sin definir» (CA-05). `sin.permisos` → tras iniciar sesión cae en `/profile` con el aviso; `laura.perez` no lo ve (CA-04, CA-27). Sin sesión → `/login` (CA-26). Backend apagado y recarga → `ErrorAlert` con «Reintentar» (CA-03).

**Commit:** `feat(profile): show profile summary and no-permissions notice (profile T02)`

---

## T03 — Editar nombre y foto (`ProfileDataForm`)

**Cubre:** HU-02; CA-07 a CA-12; plan §6, §7, §8 (Mis datos), §9; C-01
**Depende de:** T02

**Archivos**

- `[nuevo]` `src/pages/profile/components/ProfileDataForm.jsx`
- `[modificar]` `src/pages/profile/ProfilePage.jsx`

**Cambios**

- `ProfileDataForm({ profile, onSaved })`: `Card` «Mis datos» con `useForm`: correo deshabilitado (no se envía), `fullName` (`maxLength` 150, obligatorio con «El nombre completo es obligatorio.») y `photo` (tipo `url`, `maxLength` 1024, ayuda «URL de una imagen (http o https). Déjalo vacío para quitarla.»).
- Envío: `profileService.updateMe({ fullName: trim, photo: trim vacío → null })`; éxito → `notify('Perfil actualizado.', 'success')`, mostrar el `Alert` `info` «El cambio se verá en todo el sitio al iniciar sesión de nuevo.» y llamar `onSaved()`; error → `setFieldErrors(getFieldErrors(error))` y `Alert` con `getErrorMessage`. Botón «Guardar cambios» con `loading`; campos deshabilitados mientras envía.
- `ProfilePage`: renderizar la tarjeta y pasar `onSaved={reload}`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (cuenta de prueba): guardar con el nombre vacío → error bajo el campo (CA-12); foto `ftp://x` → error bajo «Foto» (CA-12); cambiar el nombre → «Perfil actualizado.», nombre nuevo en el resumen y aviso (CA-07); foto `https://picsum.photos/200` → el avatar muestra la imagen (CA-08); vaciar la foto → vuelven las iniciales (CA-09); el correo está deshabilitado (CA-10); el botón muestra carga al enviar (CA-11).

**Commit:** `feat(profile): edit name and photo (profile T03)`

---

## T04 — Preferencias: moneda y programa (`PreferencesForm`)

**Cubre:** HU-03; CA-13 a CA-19; plan §6, §7, §8 (Preferencias), §9; RN-03, RN-04, RN-09
**Depende de:** T03

**Archivos**

- `[nuevo]` `src/pages/profile/components/PreferencesForm.jsx`
- `[modificar]` `src/pages/profile/ProfilePage.jsx`

**Cambios**

- `PreferencesForm({ profile, onSaved })`: `Card` «Preferencias». Si `profile.currencyCode === null`, solo el texto «Tu cuenta no tiene preferencias de moneda ni de programa.» y nada más.
- Si hay preferencias: `useFetch` de `getPublicCurrencies` y `getPublicAcademicPrograms`; `CatalogSelect` de moneda (sin opción vacía, valor inicial `profile.currencyCode`, opción «Nombre (símbolo)») y de programa (`noneLabel="Sin programa"`, valor inicial `String(profile.academicProgramId ?? '')`).
- Envío: `profileService.updateSettings({ academicProgramId: '' → null, si no `Number(...)`, currencyCode })`. Éxito → `notify('Preferencias actualizadas.', 'success')` y `onSaved()`. 404 → `notify` `error` con el `detail` y `reload()` de ambos catálogos, formulario abierto. Otros errores → `Alert` con `getErrorMessage`.
- «Guardar cambios» deshabilitado mientras algún catálogo carga o falló.
- `ProfilePage`: renderizar la tarjeta.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `admin.sistema` → tarjeta sin formulario y el texto de «no tiene preferencias» (CA-05). Cuenta de prueba → cambiar a `USD` y a «Sin programa» → «Preferencias actualizadas.» y el resumen lo refleja (CA-13 a CA-16); volver a elegir un programa y guardar. Backend sin responder los catálogos (apagarlo antes de abrir la pantalla) → `ErrorAlert` y botón deshabilitado (CA-17).

**Commit:** `feat(profile): edit currency and academic program (profile T04)`

---

## T05 — Cambiar contraseña (`PasswordForm`)

**Cubre:** HU-04; CA-20 a CA-25; plan §6, §7, §8 (contraseña), §9; RN-05, RN-06, RN-07; C-02
**Depende de:** T04

**Archivos**

- `[nuevo]` `src/pages/profile/components/PasswordForm.jsx`
- `[modificar]` `src/pages/profile/ProfilePage.jsx`

**Cambios**

- `PasswordForm()`: `Card` «Cambiar contraseña» con `useForm` y tres `PasswordField` (`currentPassword`, `newPassword`, `confirmPassword`) con `autoComplete` `current-password`, `new-password`, `new-password`.
- Validación del cliente solo de lo obvio, con los mensajes del backend: «La contraseña actual es obligatoria.», «La nueva contraseña es obligatoria.», «La confirmación de la contraseña es obligatoria.» y, si no coinciden la nueva y la confirmación, «Las contraseñas no coinciden.» (sin llamar al API).
- Envío: `profileService.changePassword(values)`. Éxito → `notify('Contraseña actualizada.', 'success')` y `reset()`; la sesión sigue abierta. Error → `setFieldErrors(getFieldErrors(error))` y `Alert` con `getErrorMessage`; los campos conservan lo escrito.
- `ProfilePage`: renderizar la tarjeta. Botón «Cambiar contraseña» con `loading`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (cuenta de prueba): confirmación distinta → «Las contraseñas no coinciden.» bajo el campo (CA-21); actual incorrecta → `Alert` del backend (CA-22); nueva sin mayúscula o igual a la actual → `Alert` (CA-22); cambio válido → «Contraseña actualizada.», campos vacíos, sesión abierta (CA-20); cerrar sesión, entrar con la anterior → «Credenciales inválidas.» y con la nueva → entra (CA-25).

**Commit:** `feat(profile): change password (profile T05)`

---

## T06 — Verificación final y cierre documental

**Cubre:** todo el feature
**Depende de:** T05

**Archivos**

- `[nuevo]` `.claude/explanations/profile.md`
- `[nuevo]` `.claude/tasks/profile-report.md`
- `[modificar]` `AGENTS.md` (fila de `profile`)
- `[modificar]` `.claude/specs/profile.md`, `.claude/plan/profile.md`, este archivo (estados)

**Validación**

- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [ ] Recorrido completo del plan §12 (pasos 1 a 19) sobre una base recién iniciada del backend, con `laura.perez` (nombre restaurado), `admin.sistema`, `sin.permisos` y la cuenta de prueba.
- [ ] Errores del API vistos en pantalla según `architecture.md` (400 por campo, 400 con `detail`, 404, 401 con token borrado).
- [ ] Requisito 8 del taller en la pantalla: estilos del tema, todo botón con acción, hover/foco/deshabilitado/carga, 375 px.
- [ ] Toda HU y RN de la spec cubierta (tabla de trazabilidad del plan §1).
- [ ] Explicación de estudio en `.claude/explanations/profile.md` (citando `professor-s14-s16.md`).
- [ ] Informe `profile-report.md` con análisis de reutilización, bitácora, resultado y trazabilidad; estados de spec, plan y tareas → `Implementado`; fila de `AGENTS.md` actualizada.

**Commit:** `docs(profile): close feature and add study notes (profile T06)`
