# Informe de implementación: Deudas y abonos (debts)

| Campo | Valor |
|-------|-------|
| Slug | `debts` |
| Rama | `feature/front-debts` |
| Fecha de inicio | 2026-11-29 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `useFetch` | `hooks/` | Resumen, listado, deuda, saldo y abonos |
| `useForm` (ui-kit, Juan José) | `hooks/` | Formularios de deuda y abono: `values`, `errors`, `handleChange`, `setFieldErrors`, `reset`, `handleSubmit` |
| `DataTable` (ui-kit) | `components/` | Listado de deudas (`onRowClick`) y de abonos. Con `loading` muestra `CircularProgress`; sin filas, `EmptyState` con `emptyMessage` (sin acción) |
| `FormDialog` (ui-kit) | `components/` | `<form onSubmit>`, `submitting` y `error` (`Alert` arriba) |
| `ConfirmDialog` (ui-kit) | `components/` | Eliminar deuda y abono (`loading`, `confirmLabel`) |
| `PageHeader`, `StatCard`, `MoneyText` | `components/` | Encabezados (con `backTo`), indicadores y montos con color por tipo |
| `formatDate`, `todayInBogota` | `utils/format.js` | Fechas y «hoy» en Bogotá |
| `DEBT_TYPES`, `DEBT_STATUSES`, `getCodeInfo` | `constants/domainCodes.js` | Chips y opciones de los selectores |
| `EmptyState`, `ErrorAlert` | `components/` | Vacío con acción; error de carga (403 en `warning` sin «Reintentar») |
| `getErrorMessage`, `getFieldErrors` | `utils/apiError.js` | Mensajes de acciones y errores por campo |
| `hasPermission`, `PERMISSIONS` | `utils/authorities.js` | `canWrite` |
| `useAuth`, `useNotification` | `hooks/` | `user`, `notify(message, severity)` |
| Rutas y menú | `router/router.jsx`, `layouts/navItems.js` | Ya registran `/debts` y `/debts/:debtId` con `FINANCE_READ` |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `debtService` | `services/` | Stub → 11 funciones (T01) |
| `DebtsPage`, `DebtDetailPage` | `pages/debts/` | Stubs → páginas completas |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| 8 componentes en `pages/debts/components/` | Propios de deudas (plan §6); dividen las páginas para cumplir los límites de ESLint. |

### Contradicciones entre el código, la memoria y el backend

- `AGENTS.md` y `architecture.md` ubican el backend en `../finanzas-personales`; en esta máquina está en `Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards` (rama `feature/rest-review-transactions-budgets`, que ya trae `GET /debts/summary`). Pendiente de confirmación de la persona (spec §10).
- `UpcomingDebtResponse.type` es `Character` en Java; Jackson lo serializa como texto (`"D"`), igual que `DebtResponse.type`. Sin impacto.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| — | `dae6d96` | 4 | — | Commit extra no listado: la spec, el plan y las tareas estaban sin commitear y había que dejar el árbol limpio antes del merge. |
| T00 | `7756e84` | merge | lint + build en verde tras el merge | Conflicto en `AGENTS.md` resuelto conservando la fila `ui-kit` de Juan José y la fila `data-display` de esta rama. |
| T01 | `f45b70d` | 1 | lint + build. Contrato comprobado con `curl` como `laura.perez`: `/debts`, `/debts/summary`, `/debts/1`, `/debts/1/balance`, `/debts/1/payments` con los campos del plan; `/debts/2` (de Mateo) → 404 «Recurso no encontrado.» | Ninguna. |
| T02 | `3f01462` | 1 | lint + build. Datos del API comprobados con `curl` (T01). Recorrido en navegador pendiente para la persona (§12-2, CA-07 a CA-10) | «Nueva deuda» se agrega en T05 junto con su diálogo: un botón sin acción incumple el requisito 8 y ESLint (`use-state`) no deja un estado sin usar. |
| T03 | `b260690` | 3 | lint + build. Datos del resumen comprobados con `curl`: Laura `totalOwed` 50000, `totalReceivable` 0, Carlos Ruiz en `overdueDebts`. Recorrido en navegador pendiente (§12-1, CA-01 a CA-05) | Ninguna. |
| T04 | `d6e3a21` | 2 | lint + build. Recorrido en navegador pendiente (§12-3, CA-43, CA-44) | Los filtros se muestran mientras hay deudas (también mientras carga), para que la tabla no salte al terminar la carga. |
| T05 | `349f02d` | 2 | lint + build. 400 del backend comprobados con `curl`: `errors` con `counterparty`, `totalAmount` («hasta 12 enteros y 2 decimales»), `originDate`, `dueDate`; fechas invertidas → 400 sin `errors` con el `detail` esperado. Recorrido en navegador pendiente (§12-4 a §12-6, CA-11 a CA-14) | `DebtFormDialog` no recibe `open`: la página lo **monta solo mientras está abierto**, así `useForm(toFormValues(debt))` arranca limpio en cada apertura. Reiniciarlo con `useEffect` + `setState` lo prohíbe ESLint (`react-hooks/set-state-in-effect`). Se pierde la animación de cierre del diálogo. También aquí se agrega «Nueva deuda» (aplazado desde T02). |
| T06 | `55b7fe5` | 3 | lint + build. Saldo de la deuda 1 comprobado con `curl` (80000 / 30000 / 50000, `P`) y 404 de la deuda ajena. Recorrido en navegador pendiente (§12-7, §12-17, §12-18, CA-22 a CA-26) | `DebtInfoCard` recibe también `loading` (muestra `Skeleton`); el plan solo listaba `debt`. |
| T07 | `1fa6e3f` | 1 | lint + build. 409 comprobado con `curl`: `DELETE /debts/1` → «No se puede eliminar una deuda que tiene abonos.». Recorrido en navegador pendiente (CA-15, CA-18, CA-20, CA-21) | Para cumplir `complexity ≤ 10` se separaron `DebtNotFound` y `DebtHeaderActions` como componentes del mismo archivo (no anidados). |
| T08 | `e7cb914` | 2 | lint + build. Abonos de la deuda 1 comprobados con `curl` (`[{ id: 1, amount: 30000.00, date: "2026-10-01" }]`). Recorrido en navegador pendiente (CA-27, CA-28) | Para cumplir `complexity ≤ 10` se separó `DebtDetailContent` (error de carga, saldo, datos, abonos) en el mismo archivo. La sección recibe `canWrite` y `onChanged` desde ya; los usa en T09/T10. |
| T09 | `2168bc4` | 2 | lint + build. No se mutó la base con `curl` para dejarla limpia para el recorrido; los mensajes de sobrepago y fecha son los de `DebtPaymentServiceImpl`. Recorrido en navegador pendiente (§12-8 a §12-14, CA-29 a CA-37, CA-39, CA-16, CA-17) | `DebtPaymentFormDialog` se monta solo mientras está abierto (igual que en T05). El estado `formPayment` usa `undefined` = cerrado, `null` = registrar, abono = editar. Para `complexity ≤ 10` se separó `PaymentsBody` en el mismo archivo. |
| T10 | `29c50a4` | 1 | lint + build. Recorrido en navegador pendiente (§12-16, CA-38, CA-19) | Tras eliminar (con éxito o con error) siempre se recargan los abonos y el saldo: cubre el 404 del plan y no cuesta nada en los demás casos. No hizo falta `DebtPaymentActions.jsx` (el archivo queda en 137 líneas). |
| Control | (ver git log) | 2 | lint + build. Hallazgo del control de `savings-plans`: un 404 al guardar cerraba el diálogo sin recargar. | `DebtFormDialog` y `DebtPaymentFormDialog`: el 404 ahora llama a `onSaved()` (cierra y recarga), como pide `architecture.md`; el 403 sigue con `onClose()`. Corregido en la rama `feature/front-savings-plans`, que contiene `debts`. |
