# Plan: Perfil propio

| Campo | Valor |
|-------|-------|
| Slug | `profile` |
| Spec | [`specs/profile.md`](../specs/profile.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-profile` (desde `dev`) |
| Estado | Implementado |
| Última actualización | 2026-11-30 |

## 1. Resumen y trazabilidad

`ProfilePage` carga el perfil con `useFetch` y pinta, en una columna, un resumen y tres tarjetas independientes (datos, preferencias, contraseña). Cada tarjeta es un componente propio con su formulario (`useForm`) y su llamada al servicio; al guardar, la página recarga el perfil (`reload`). Se reutilizan `CatalogSelect` y `PasswordField` que ya existen en `pages/auth/components/` (del registro) y el `catalogService` público. Sin hooks, utilidades ni dependencias nuevas.

| HU | Página | Componentes | Endpoints |
|----|--------|-------------|-----------|
| HU-01 Ver | `ProfilePage` | `ProfileSummary`, `ErrorAlert`, `Alert` (sin permisos) | E4 `GET /me` |
| HU-02 Datos | `ProfilePage` | `ProfileDataForm` | E5 `PUT /me` |
| HU-03 Preferencias | `ProfilePage` | `PreferencesForm`, `CatalogSelect` | E2, E3 (catálogos públicos), E6 `PUT /me/settings` |
| HU-04 Contraseña | `ProfilePage` | `PasswordForm`, `PasswordField` | E7 `PUT /me/password` |
| HU-05 Solo sesión | `ProfilePage` | `ProtectedRoute` (ya en `router.jsx`) | — |

(Los ids E2–E7 son los de backend `plan/user-profile.md`.)

## 2. Rutas y navegación

Ya existen; **no se modifican** `router.jsx` ni `navItems.js` (`/profile` exige solo sesión y el ítem fijo «Perfil» está en el menú).

| Ruta | Página | Wrapper | Ítem de menú |
|------|--------|---------|--------------|
| `/profile` | `pages/profile/ProfilePage.jsx` | solo sesión (`ProtectedRoute` exterior) | «Perfil» (`PROFILE_ITEM`) |

## 3. Endpoints consumidos

Base: `VITE_API_URL`. Los cuatro `/me` exigen solo estar autenticado.

| # (backend) | Verbo y ruta | Request | Response | Éxito | Errores |
|-------------|--------------|---------|----------|-------|---------|
| E4 | `GET /me` | — | `ProfileResponse` | 200 | 401 |
| E5 | `PUT /me` | `{ fullName, photo }` | `ProfileResponse` | 200 | 400, 401 |
| E6 | `PUT /me/settings` | `{ academicProgramId, currencyCode }` | `ProfileResponse` | 200 | 400, 401, 404 |
| E7 | `PUT /me/password` | `{ currentPassword, newPassword, confirmPassword }` | — | 204 | 400, 401 |
| E2 | `GET /public/currencies` | — | `{ code, name, symbol }[]` | 200 | — |
| E3 | `GET /public/academic-programs` | — | `{ id, name }[]` | 200 | — |

`ProfileResponse`: `id, email, fullName, photo, registrationDate, roles[], academicProgramId, academicProgramName, currencyCode, currencyName, currencySymbol`. Comprobado contra el backend `dev`: `laura.perez` trae `roles: ["USER"]` con programa y moneda; `admin.sistema` trae `roles: ["ADMIN"]` y programa y moneda en `null`; `PUT /me/settings` como ADMIN responde 400 «Solo las cuentas con rol 'USER' pueden tener una configuración de usuario.».

## 4. Servicios (`services/profileService.js`)

Se reemplaza el stub (se borra su `eslint-disable`).

| Función | Endpoint | Devuelve |
|---------|----------|----------|
| `getMe()` | E4 | `ProfileResponse` |
| `updateMe(body)` | E5, body `{ fullName, photo }` | `ProfileResponse` |
| `updateSettings(body)` | E6, body `{ academicProgramId, currencyCode }` | `ProfileResponse` |
| `changePassword(body)` | E7, body `{ currentPassword, newPassword, confirmPassword }` | `undefined` (204) |

Los catálogos usan `getPublicCurrencies` y `getPublicAcademicPrograms` de `catalogService` (ya implementados).

## 5. Hooks

| Hook | Nuevo / existente | Uso |
|------|-------------------|-----|
| `useFetch` | existente | `GET /me` en la página; catálogos en `PreferencesForm` |
| `useForm` | existente | un formulario por tarjeta (`values`, `errors`, `handleChange`, `setFieldErrors`, `reset`, `handleSubmit`) |
| `useAuth` | existente | saber si la sesión tiene `FINANCE_READ` (aviso) |
| `useNotification` | existente | éxitos y errores de acción |

No hay hooks nuevos.

## 6. Componentes

**Reutilizables usados**

| Componente | Props que se pasan |
|------------|--------------------|
| `PageHeader` | `title="Mi perfil"` |
| `ErrorAlert` | `error`, `onRetry` |
| `LoadingButton` | `type="submit"`, `variant="contained"`, `loading` |
| `CatalogSelect` (de `pages/auth/components/`) | `name`, `label`, `value`, `onChange`, `error`, `hint`, `disabled`, `catalog` (resultado de `useFetch`), `toOption`, `noneLabel` |
| `PasswordField` (de `pages/auth/components/`) | `name`, `label`, `value`, `onChange`, `error`, `helperText`, `disabled`, `autoComplete` |

**Nuevos** (propios, en `pages/profile/components/`)

| Componente | Props | Por qué no basta uno existente |
|------------|-------|-------------------------------|
| `ProfileSummary` | `profile` | Resumen de solo lectura: `Avatar`, nombre, correo, fecha (`formatDate`), roles (`Chip`) y programa y moneda («Sin definir» si son `null`). |
| `ProfileDataForm` | `profile`, `onSaved` | Formulario de nombre y foto con el aviso del desfase del nombre (C-01). |
| `PreferencesForm` | `profile`, `onSaved` | Formulario de moneda y programa; carga los catálogos. |
| `PasswordForm` | — | Formulario de cambio de contraseña. |

Constante local en `ProfilePage` o `ProfileSummary`: `ROLE_LABELS = { USER: 'Usuario', ADMIN: 'Administrador' }` (RN-10), con el rol desconocido mostrado tal cual. No se agrega a `domainCodes.js` (es de la Persona C).

## 7. Estado y flujo de datos

| Componente | Carga (`useFetch`) y dependencias | Estado local | Después de cada acción |
|------------|-----------------------------------|--------------|------------------------|
| `ProfilePage` | `profileService.getMe()`, `[]` | — | `onSaved` → `reload()` (con datos previos en pantalla; el spinner de página solo si aún no hay datos) |
| `ProfileDataForm` | — | `useForm`, `submitting`, `formError`, `saved` (muestra el aviso C-01) | éxito: `notify('Perfil actualizado.')`, `saved = true`, `onSaved()` |
| `PreferencesForm` | catálogos: `getPublicCurrencies()` y `getPublicAcademicPrograms()`, `[]` | `useForm`, `submitting`, `formError` | éxito: `notify('Preferencias actualizadas.')`, `onSaved()` |
| `PasswordForm` | — | `useForm`, `submitting`, `formError` | éxito: `notify('Contraseña actualizada.')`, `reset()` |

Valores iniciales de cada formulario: salen de `profile` en el primer render de la tarjeta. Las tarjetas se montan solo cuando `profile` ya está cargado, por lo que no necesitan `useEffect` para sincronizarse. Tras `reload()` los campos conservan lo que la persona acaba de guardar, que ya coincide con el perfil.

## 8. Formularios

**Mis datos (`PUT /me`)**

| Campo (`name`) | Input | Inicial | Validación del cliente | Opciones |
|----------------|-------|---------|------------------------|----------|
| `email` | `TextField` solo lectura (`disabled`) | `profile.email` | — (no se envía) | — |
| `fullName` | `TextField`, `maxLength` 150 | `profile.fullName` | obligatorio — «El nombre completo es obligatorio.» | — |
| `photo` | `TextField` tipo `url`, `maxLength` 1024, ayuda «URL de una imagen (http o https). Déjalo vacío para quitarla.» | `profile.photo ?? ''` | ninguna (el backend valida la URL) | — |

Body: `{ fullName: fullName.trim(), photo: photo.trim() === '' ? null : photo.trim() }`.

**Preferencias (`PUT /me/settings`)**: solo si `profile.currencyCode !== null` (RN-04); si es `null`, la tarjeta muestra un texto «Tu cuenta no tiene preferencias de moneda ni de programa.» y no hay formulario.

| Campo (`name`) | Input | Inicial | Validación del cliente | Opciones |
|----------------|-------|---------|------------------------|----------|
| `currencyCode` | `CatalogSelect`, sin opción vacía | `profile.currencyCode` | — | `getPublicCurrencies()` → «Nombre (símbolo)» |
| `academicProgramId` | `CatalogSelect`, `noneLabel="Sin programa"` | `String(profile.academicProgramId ?? '')` | — | `getPublicAcademicPrograms()` → nombre |

Body: `{ academicProgramId: value === '' ? null : Number(value), currencyCode }`. El botón «Guardar» se deshabilita mientras algún catálogo carga o falló (CA-17).

**Cambiar contraseña (`PUT /me/password`)**

| Campo (`name`) | Input | Inicial | Validación del cliente (mensaje del backend) |
|----------------|-------|---------|----------------------------------------------|
| `currentPassword` | `PasswordField`, `autoComplete="current-password"` | `''` | obligatorio — «La contraseña actual es obligatoria.» |
| `newPassword` | `PasswordField`, `autoComplete="new-password"` | `''` | obligatorio — «La nueva contraseña es obligatoria.» |
| `confirmPassword` | `PasswordField`, `autoComplete="new-password"` | `''` | obligatorio — «La confirmación de la contraseña es obligatoria.»; igual a la nueva — «Las contraseñas no coinciden.» |

La política de la contraseña y «distinta de la actual» las valida solo el backend (RN-05).

## 9. Errores y estados

| Acción / carga | Código | Cómo se ve |
|----------------|--------|------------|
| Carga del perfil | cargando / error | `CircularProgress` / `ErrorAlert` con «Reintentar» |
| Carga de catálogos | cargando / error | `CatalogSelect` deshabilitado con «Cargando…» / `ErrorAlert` con «Reintentar» sobre el select |
| Guardar datos | 400 con `errors` | `helperText` por campo + `Alert` con `detail` en la tarjeta |
| Guardar preferencias | 400 | `Alert` con `detail` en la tarjeta |
| Guardar preferencias | 404 | notificación `error` con `detail`; se recargan los catálogos (`reload`); el formulario sigue |
| Cambiar contraseña | 400 sin `errors` (actual incorrecta, política, igual a la actual) | `Alert` con `detail`; los campos conservan lo escrito |
| Cambiar contraseña | 400 con `errors` | `helperText` por campo + `Alert` |
| Cualquiera | 401 | interceptor → `/login?expired=1` |
| Cualquiera | 500 / sin respuesta | `Alert` con «Ocurrió un error inesperado…» o «No se pudo conectar con el servidor.» |

## 10. Permisos en la interfaz

| Elemento | Condición |
|----------|-----------|
| Página `/profile` | solo sesión (ya en el router) |
| `Alert` «Tu cuenta aún no tiene permisos asignados.» | `!hasPermission(user, PERMISSIONS.FINANCE_READ)` |
| Formulario de preferencias | `profile.currencyCode !== null` (dato del API, no rol del token) |

## 11. Diseño

- Estructura: `PageHeader` «Mi perfil»; `Alert` `warning` persistente (solo sin `FINANCE_READ`); columna de máximo 720 px con `Card`s en `Stack spacing={3}`: «Resumen», «Mis datos», «Preferencias», «Cambiar contraseña».
- `ProfileSummary`: `Avatar` grande (foto o iniciales; MUI cae a las iniciales si la imagen no carga), nombre en `h5`, correo, fecha de registro, `Chip`s de rol (`color="primary"`), programa y moneda («Sin definir» en `text.secondary`).
- Botones «Guardar cambios» (datos y preferencias) y «Cambiar contraseña», `variant="contained"`, con `loading`. Aviso del desfase del nombre: `Alert` `info` dentro de «Mis datos», después de guardar.
- Textos: éxitos «Perfil actualizado.», «Preferencias actualizadas.», «Contraseña actualizada.». Responsive: tarjetas a ancho completo en móvil.
- Sin colores propios: tokens del tema.

## 12. Verificación manual

Backend en `dev` con base recién iniciada; frontend en `http://localhost:5173`. Las pruebas que modifican datos se hacen con una cuenta registrada para la ocasión en `/register` (`prueba.<hora>@u.icesi.edu.co`), no con las semilla; si se edita una semilla (paso 2), se restaura.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `laura.perez` | Abrir `/profile` | resumen con su correo, nombre, fecha, rol «Usuario», programa «Ingeniería de Sistemas», moneda «Peso colombiano ($)»; avatar con iniciales (la foto de ejemplo no carga) | CA-01, CA-06 |
| 2 | `laura.perez` | Cambiar el nombre y guardar; restaurarlo | «Perfil actualizado.», nombre nuevo en el resumen y aviso del menú | CA-07 |
| 3 | `admin.sistema` | Abrir `/profile` | rol «Administrador»; programa y moneda «Sin definir»; la tarjeta de preferencias sin formulario | CA-05 |
| 4 | `sin.permisos` | Iniciar sesión | cae en `/profile` con el `Alert` «Tu cuenta aún no tiene permisos asignados.»; `laura.perez` no lo ve | CA-04, CA-27 |
| 5 | cuenta de prueba | Guardar con el nombre vacío | error bajo «Nombre completo» y `Alert` del backend | CA-12 |
| 6 | cuenta de prueba | Foto `ftp://x` | error bajo «Foto» | CA-12 |
| 7 | cuenta de prueba | Foto `https://picsum.photos/200` | el avatar muestra la imagen | CA-08 |
| 8 | cuenta de prueba | Vaciar «Foto» y guardar | el avatar vuelve a las iniciales | CA-09 |
| 9 | cuenta de prueba | Intentar editar el correo | está deshabilitado | CA-10 |
| 10 | cuenta de prueba | Cambiar moneda a `USD` y quitar el programa | «Preferencias actualizadas.», el resumen lo refleja | CA-13 a CA-16 |
| 11 | cuenta de prueba | Apagar el backend y recargar | `ErrorAlert` con «Reintentar» en el perfil | CA-03 |
| 12 | cuenta de prueba | Cambiar contraseña con la actual incorrecta | `Alert` con el mensaje del backend; los campos se conservan | CA-22 |
| 13 | cuenta de prueba | Nueva sin mayúscula / igual a la actual | `Alert` del backend | CA-22 |
| 14 | cuenta de prueba | Confirmación distinta | «Las contraseñas no coinciden.» bajo el campo, sin llamar al API | CA-21 |
| 15 | cuenta de prueba | Cambio válido | «Contraseña actualizada.», campos vacíos, la sesión sigue | CA-20 |
| 16 | cuenta de prueba | Cerrar sesión; entrar con la anterior y con la nueva | «Credenciales inválidas.» y entra | CA-25 |
| 17 | sin sesión | Abrir `/profile` | `/login` | CA-26 |
| 18 | cuenta de prueba | Borrar el token y guardar | `/login?expired=1` | CA-28 |
| 19 | cuenta de prueba | Vista a 375 px | tarjetas a ancho completo y botones legibles | requisito 8 |

(CA-17 y CA-18 se verifican apagando solo la carga de catálogos o borrando un programa como ADMIN antes de guardar; se prueba si el tiempo lo permite.)

## 13. Riesgos y decisiones

- **Cuatro componentes en `pages/profile/components/`, uno por tarjeta** — evita una página de 300+ líneas (límite de ESLint 250) y mantiene un formulario por responsabilidad. Descartado: un solo formulario con tres secciones (mezcla tres endpoints y tres estados de envío).
- **`CatalogSelect` y `PasswordField` se importan desde `pages/auth/components/`** — se usan en dos features, pero ambos son de la Persona A. Moverlos a `components/` sería un cambio extra fuera de este feature; queda como mejora de `ui-polish`.
- **Sin remonte ni `useEffect` al recargar el perfil** — las tarjetas se montan una sola vez con `profile` cargado; tras guardar, los campos ya tienen el valor guardado.
- **Roles traducidos con una constante local** — `domainCodes.js` es de la Persona C y no incluye roles; se evita tocarlo.
- **Nombre del menú desactualizado (C-01)** — el menú lee el claim `name` del token. No hay refresco de token en el backend; se avisa en pantalla. No se cambia `AuthProvider`.
- **Contraseña (C-02) y moneda (C-03)** — la sesión sigue abierta y la moneda elegida no se propaga a otras pantallas.
- **Contradicción menor con la memoria** — `conventions.md` dice que la moneda de los montos es la de las preferencias «cuando exista `profile`»; por C-03 sigue siendo `COP`. Propuesta: ajustar esa frase en `ui-polish`.
- Sin cambios necesarios en el backend ni en `architecture.md`.
