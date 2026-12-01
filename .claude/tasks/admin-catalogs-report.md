# Informe de implementación: Administración de catálogos

| Campo | Valor |
|-------|-------|
| Slug | `admin-catalogs` |
| Rama | `feature/front-admin-catalogs` |
| Fecha de inicio | 2026-11-30 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `DataTable` | `src/components/DataTable.jsx` | tabla; las columnas aceptan `render`, se usa para la columna «Acciones» |
| `FormDialog` | `src/components/FormDialog.jsx` | diálogo de crear/editar (`error` muestra el `Alert`) |
| `ConfirmDialog` | `src/components/ConfirmDialog.jsx` | confirmar eliminar (`confirmLabel`, `loading`) |
| `EmptyState`, `ErrorAlert`, `PageHeader`, `LoadingButton` | `src/components/` | vacío con acción, error de carga con «Reintentar», título con acciones |
| `useFetch`, `useForm`, `useNotification` | `src/hooks/` | carga con `reload`, formulario con errores por campo, notificaciones |
| `getErrorMessage`, `getFieldErrors` | `src/utils/apiError.js` | lectura de `ProblemDetail` |
| Patrón de `DebtFormDialog` | `src/pages/debts/components/DebtFormDialog.jsx` | diálogo montado solo mientras está abierto, `save` con `try/catch`, `slotProps.htmlInput` para `maxLength` |
| Patrón de `DebtsPage` | `src/pages/debts/DebtsPage.jsx` | botón «Nuevo» en `PageHeader` y en `EmptyState`, `ErrorAlert` / `EmptyState` / `DataTable` |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `catalogService` | `src/services/catalogService.js` | 10 funciones de escritura y `getAccountTypes` (T01) |
| `CurrenciesPage`, `AcademicProgramsPage`, `AccountTypesPage` | `src/pages/admin/` | pasan de stub a configuración + `CatalogManager` |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `CatalogManager` | Orquesta lo común de las tres pantallas; solo lo usa este feature (`pages/admin/components/`). |
| `CatalogFormDialog` | Formulario guiado por `config.fields`; separado para respetar el límite de 120 líneas por función. |

### Contradicciones entre el código, la memoria y el backend

- `DebtFormDialog` cierra el diálogo ante un 403; el plan de este feature lo deja abierto (spec CA-12 solo pide la advertencia). Se sigue el plan.
- Ninguna otra: las rutas, el menú (`navItems.js`) y los endpoints coinciden con `architecture.md` y con los planes del backend.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `9ad536c` | 1 | lint + build; contrato probado con `curl` como `admin.sistema` contra el backend `dev` (H2 en memoria): `GET /account-types` 200; `POST /currencies` 201 con `code` en mayúsculas; duplicado 409; cuerpo inválido 400 con `errors` por `code`, `name` y `symbol`; `PUT` 200; `DELETE COP` 409 («moneda por defecto»); `DELETE XYZ` 204 (limpieza) | Ninguna |
| T02 | `0160f4a` | 4 | lint + build; recorrido en navegador confirmado por la persona (CA-01 a CA-03, CA-21) | Ninguna |
| T03 | `adab9dc` | 5 | lint + build. recorrido en navegador confirmado por la persona | Ninguna |
| T04 | `3538e02` | 5 | lint + build. recorrido en navegador confirmado por la persona | Ninguna |
| T05 | `8d644d3` | 4 | lint + build; contrato de programas y tipos probado con `curl` (crear 201, duplicado 409, `PUT` 200, borrar en uso 409, borrar 204, borrar de nuevo 404). recorrido en navegador confirmado por la persona | `complexity` de `CatalogManager` pasó de 10: se extrajeron `getNewLabel` y `getDeleteMessage` |

## 3. Resultado

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings (2026-11-30, tras T05) |
| `npm run build` | OK (solo el aviso de tamaño del bundle, anterior a este feature) |
| Recorrido con USER (`laura.perez`) | `/admin/currencies` redirige a `/forbidden` (T02, confirmado por la persona) |
| Recorrido con ADMIN | Listado, crear, editar y eliminar confirmados en navegador por la persona (T02 a T05) |
| Recorrido con `sin.permisos` | OK: `/admin/account-types` redirige a `/forbidden` (paso 20, confirmado por la persona) |
| Errores del API en pantalla (400/403/404/409) | OK: 400 y 409 en el diálogo, 409 al eliminar en uso, 404 con dos pestañas (pasos 4 a 18), todo confirmado por la persona |
| Requisito 8 (diseño) | OK: vista a 375 px (paso 22, confirmado por la persona) |
| Sesión vencida a mitad de una acción | OK: lleva a `/login?expired=1` (paso 21, confirmado por la persona) |

## 4. Trazabilidad final

| HU / RN | Página / componente | Endpoint(s) | Paso de verificación |
|---------|---------------------|-------------|----------------------|
| HU-01 Ver | `CatalogManager` + tres páginas | `GET /public/currencies`, `GET /public/academic-programs`, `GET /account-types` | §12 pasos 1 a 3 |
| HU-02 Crear | `CatalogFormDialog` | `POST /currencies`, `/academic-programs`, `/account-types` | pasos 4 a 7, 9, 10 |
| HU-03 Editar | `CatalogFormDialog` (`readOnlyOnEdit`) | `PUT /currencies/{code}`, `/academic-programs/{id}`, `/account-types/{id}` | pasos 8 a 10 |
| HU-04 Eliminar | `CatalogManager` + `ConfirmDialog` | `DELETE` de los tres | pasos 11 a 18 |
| HU-05 Solo ADMIN | `ProtectedRoute` (ya existente) | — | pasos 19 y 20 |
| RN-01 a RN-03 | validación y conflictos del backend, mostrados con `detail` | — | pasos 5 a 7, 11 a 13 |
| RN-05 | `ConfirmDialog` | — | pasos 11, 14 |

## 5. Hallazgos y pendientes

- Ninguno pendiente: los pasos 18, 20, 21 y 22 se confirmaron el 2026-11-30 y los tres documentos pasaron a `Implementado`.
- Al probar con `curl` el backend se levantó con `mvnw spring-boot:run` (H2 en memoria): la base se reinicia con el backend, no quedaron datos de prueba.
- Tras un cambio de `CONFIG` en una página, Vite puede dejar la configuración anterior en memoria hasta una recarga completa (pasó con `getName`); no es un fallo del código.

## 6. Cambios en la memoria

- Ninguno. `AGENTS.md` actualizado: fila `admin-catalogs` separada de `profile`.
