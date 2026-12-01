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
| T02 | `7cc504f` | 2 | lint + build. recorrido en navegador confirmado por la persona | Ninguna |
| T03 | `a87f1f4` | 2 | lint + build. recorrido en navegador confirmado por la persona | Ninguna |
| T04 | `8313303` | 2 | lint + build; contrato con `curl` en una cuenta registrada para la prueba (`PUT /me/settings`: 404 con programa inexistente, 200 sin programa y moneda `EUR`). recorrido en navegador confirmado por la persona | `PreferencesForm` pide los catálogos solo si hay preferencias (el `fetcher` devuelve `[]` sin ellas) |
| T05 | `42115d2` | 2 | lint + build; contrato con `curl` en la misma cuenta (nueva igual a la actual 400, débil 400, válida 204, login con la anterior 401 y con la nueva 200). recorrido en navegador confirmado por la persona | Ninguna |

## 3. Resultado

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings (2026-12-01, tras T05) |
| `npm run build` | OK (solo el aviso de tamaño del bundle, anterior a este feature) |
| Recorrido con USER (`laura.perez` y cuenta de prueba) | OK: resumen, editar datos, preferencias y contraseña (T02 a T05, confirmado por la persona) |
| Recorrido con ADMIN (`admin.sistema`) | OK: resumen con «Sin definir» y tarjeta de preferencias sin formulario (confirmado por la persona) |
| Recorrido con `sin.permisos` | OK: cae en `/profile` con el aviso (confirmado por la persona) |
| Errores del API en pantalla (400/404) | 400 por campo y con `detail` confirmados en el recorrido; 404 de preferencias y errores de catálogos probados solo por `curl` |
| Requisito 8 (diseño) | Revisado en el recorrido; el paso de 375 px, el token vencido y el backend apagado (plan §12, pasos 11, 17 a 19) no se anotaron de forma explícita |

## 4. Trazabilidad final

| HU / RN | Página / componente | Endpoint(s) | Paso de verificación |
|---------|---------------------|-------------|----------------------|
| HU-01 Ver | `ProfilePage`, `ProfileSummary` | E4 | §12 pasos 1, 3, 4, 11 |
| HU-02 Datos | `ProfileDataForm` | E5 | pasos 2, 5 a 9 |
| HU-03 Preferencias | `PreferencesForm` | E2, E3, E6 | pasos 3, 10 |
| HU-04 Contraseña | `PasswordForm` | E7 | pasos 12 a 16 |
| HU-05 Solo sesión | `ProtectedRoute` (ya existente) | — | pasos 4, 17, 18 |
| RN-04 (preferencias solo con `currencyCode`) | `PreferencesForm` | — | paso 3 |
| RN-06 (cliente valida lo obvio) | `PasswordForm`, `ProfileDataForm` | — | pasos 5, 14 |
| RN-08 (aviso sin permisos) | `ProfilePage` | — | paso 4 |

## 5. Hallazgos y pendientes

- Al probar con `curl` en Windows, un nombre con tilde en el cuerpo del comando llega mal codificado y el backend responde 400 («JSON parse error»); se resolvió enviando el cuerpo desde un archivo UTF-8. No es un fallo del API ni del frontend.
- Cuenta de prueba registrada en la base en memoria: `prueba.060527@u.icesi.edu.co` (contraseña actual `Nueva12345`). Se pierde al reiniciar el backend.
- Pasos del plan §12 sin confirmación explícita: 11 (backend apagado), 17 (sin sesión), 18 (token vencido) y 19 (375 px). Conviene repasarlos antes de la sustentación.
- El ADMIN semilla conserva `FINANCE_READ`, `FINANCE_WRITE` y `SAVINGS_MANAGE`, por lo que ve las pantallas de finanzas aunque no tiene datos ni preferencias. Propuesta para el SDD del backend en `.claude/proposals/backend-admin-permissions.md`.

## 6. Cambios en la memoria

- Ninguno. `AGENTS.md`: fila de `profile` actualizada, fila de `admin-catalogs` separada y carpeta `.claude/proposals/` agregada al índice.
