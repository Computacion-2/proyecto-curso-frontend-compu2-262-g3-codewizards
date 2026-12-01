# Informe de implementación: Perfil propio

| Campo | Valor |
|-------|-------|
| Slug | `profile` |
| Rama | `feature/front-profile` |
| Fecha de inicio | 2026-12-01 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `useFetch`, `useForm`, `useAuth`, `useNotification` | `src/hooks/` | carga del perfil y de los catálogos, formularios, aviso de «sin permisos», notificaciones |
| `PageHeader`, `ErrorAlert`, `LoadingButton` | `src/components/` | título, error de carga con «Reintentar», botones con carga |
| `CatalogSelect`, `PasswordField` | `src/pages/auth/components/` | selects de moneda y programa; campos de contraseña (ya los usa el registro) |
| `getPublicCurrencies`, `getPublicAcademicPrograms` | `src/services/catalogService.js` | opciones de los selects |
| `getErrorMessage`, `getFieldErrors` | `src/utils/apiError.js` | errores del `ProblemDetail` |
| `hasPermission`, `PERMISSIONS` | `src/utils/authorities.js` | saber si la sesión tiene `FINANCE_READ` |
| `formatDate` | `src/utils/format.js` | fecha de registro |
| Patrón de `RegisterPage` y `DebtFormDialog` | `src/pages/auth/`, `src/pages/debts/components/` | `try/catch` en el manejador, errores por campo y `Alert` |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `profileService` | `src/services/profileService.js` | de stub a 4 funciones (T01) |
| `ProfilePage` | `src/pages/profile/ProfilePage.jsx` | de stub a página con resumen y tres tarjetas |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `ProfileSummary`, `ProfileDataForm`, `PreferencesForm`, `PasswordForm` | Piezas propias de la pantalla; un formulario por endpoint evita una página de más de 250 líneas. |

### Contradicciones entre el código, la memoria y el backend

- Ninguna. Contrato comprobado con el backend `dev` al planear (`GET /me` de `laura.perez` y `admin.sistema`; `PUT /me/settings` como ADMIN → 400).
- `conventions.md` dice que los montos usan la moneda de preferencias «cuando exista `profile`»; por C-03 sigue siendo `COP`. Se propone ajustar la frase en `ui-polish`.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `aec26de` | 1 | lint + build; contrato probado con `curl` como `laura.perez` (`GET /me` 200, `PUT /me` 200 y 400 con `errors`, `PUT /me/settings` 200, `PUT /me/password` con actual incorrecta 400); datos restaurados | Ninguna |
| T02 | `7cc504f` | 2 | lint + build. Recorrido en navegador **pendiente** (el agente no tiene navegador) | Ninguna |
| T03 | `a87f1f4` | 2 | lint + build. Recorrido en navegador **pendiente** | Ninguna |
| T04 | `8313303` | 2 | lint + build; contrato con `curl` en una cuenta registrada para la prueba (`PUT /me/settings`: 404 con programa inexistente, 200 sin programa y moneda `EUR`). Recorrido en navegador **pendiente** | `PreferencesForm` pide los catálogos solo si hay preferencias (el `fetcher` devuelve `[]` sin ellas) |
| T05 | `42115d2` | 2 | lint + build; contrato con `curl` en la misma cuenta (nueva igual a la actual 400, débil 400, válida 204, login con la anterior 401 y con la nueva 200). Recorrido en navegador **pendiente** | Ninguna |

## 3. Resultado

Pendiente (se completa en T06).

## 4. Trazabilidad final

Pendiente (se completa en T06).

## 5. Hallazgos y pendientes

- Al probar con `curl` en Windows, un nombre con tilde en el cuerpo del comando llega mal codificado y el backend responde 400 («JSON parse error»); se resolvió enviando el cuerpo desde un archivo UTF-8. No es un fallo del API ni del frontend.
- Cuenta de prueba registrada en la base en memoria: `prueba.060527@u.icesi.edu.co` (contraseña actual `Nueva12345`). Se pierde al reiniciar el backend.

## 6. Cambios en la memoria

-
