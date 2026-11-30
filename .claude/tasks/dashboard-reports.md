# Tasks: Inicio y reportes (dashboard-reports)

| Campo | Valor |
|-------|-------|
| Slug | `dashboard-reports` |
| Plan | [`plan/dashboard-reports.md`](../plan/dashboard-reports.md) (Aprobado — Aprobado por el agente controlador (2026-11-29) — la persona puede revisarlo) |
| Responsable | C |
| Rama | `feature/front-dashboard-reports` |
| Estado | Pendiente — T01–T09 hechas; T10: código verificado, falta el recorrido en navegador (⏳ para la persona) |
| Bloqueos externos | Ninguno para el código. Los recorridos necesitan el backend en `dev` con la base recién iniciada. CA-04 y CA-10 se preparan con `curl`/Swagger mientras `transactions` y `budgets` (B) sean stubs. |

**Nota de verificación:** los recorridos usan `laura.perez@icesi.edu.co` / `password123` salvo que se indique otro usuario. Datos de `data.sql` en plan §12; «§12-n» es el paso n de esa tabla. Sin navegador en el pipeline: el agente verifica lint, build y el contrato con `curl` (solo `GET`, salvo T05, que crea y **borra** sus propios recursos); los recorridos en el navegador quedan ⏳ **pendientes para la persona**. Para `curl`, la función `login` y la variable `B` del plan §12.

## Progreso

- [x] T01 — `reportService` con R1–R4
- [x] T02 — Formateadores compacto y de porcentaje, `MONTH_NAMES` y `shortMonth` [P]
- [x] T03 — `BUDGET_ALERT_LEVELS` + fila en `conventions.md` (mismo commit) [P]
- [x] T04 — Inicio: encabezado, totales del mes, carga y error
- [x] T05 — Inicio: tarjeta «Presupuestos del mes»
- [x] T06 — Inicio: tarjeta «Deudas por vencer»
- [x] T07 — Reportes: selector de periodo y gastos por categoría [P]
- [x] T08 — Reportes: ingresos vs. gastos (`BarChart`)
- [x] T09 — Reportes: evolución del ahorro (`LineChart`) [P]
- [ ] T10 — Verificación final y explicación de estudio: código verificado (lint, build, `curl`, revisión y explicación); falta recorrido en navegador

Paralelas: T02 y T03 entre sí (después de T01 o junto a él); la rama de Reportes (T07–T09) es independiente de la de Inicio (T04–T06); T08 y T09 solo dependen de T07 (y de T02), así que pueden ir en cualquier orden. Orden recomendado: T01 → T02 → T03 → T04 → T05 → T06 → T07 → T08 → T09 → T10.

**Reglas para todas las tareas (guía del profesor y ESLint):** hooks solo en el nivel superior y **antes** de cualquier `return` temprano (en las gráficas, `useTheme()` va antes del `if (error) return <ErrorAlert … />`); ningún `useEffect` nuevo (los datos derivados se calculan en el render y la única carga es `useFetch`); `key` estable (el id del recurso o una constante), nunca el índice; colores solo con tokens del tema (`sx` con `'success.main'`, o `theme.palette.*.main` en las series); `complexity ≤ 10`, 120 líneas por función y 250 por archivo, sin ternarios anidados (filas y cuerpos en funciones componentes del mismo archivo, definidas fuera del padre).

---

## T01 — `reportService` con R1–R4

**Cubre:** plan §3, §4; RN-01, RN-05; spec §6
**Depende de:** —

**Archivos**

- `[modificar]` `src/services/reportService.js`

**Cambios**

- Borrar la línea `eslint-disable-next-line no-unused-vars` y el `TODO`.
- Exportar `getMonthlySummary()`, `getExpensesByCategory(month, year)`, `getIncomeVsExpenses(year)`, `getSavingsEvolution(year)`: cada una `async`, `api.get(ruta, { params })` (sin concatenar la query), devuelve `res.data`, sin `try/catch`.
- Comentario de encabezado con los cuatro endpoints, la forma de cada respuesta (plan §3), la nota «R1 siempre es el mes en curso (RN-03)» y «Responsable: Persona C».

**Validación**

- `npm run lint` y `npm run build` en verde.
- `curl` (Laura): R1, R2 `month=10&year=2026`, R3 y R4 `year=2026` devuelven lo del plan §12 (total 134000.00; sep/oct en R3; 200000.00 desde oct en R4).
- Recorrido: se valida en T04 y T07 (aquí no hay nada visible).

**Commit:** `feat(dashboard-reports): implement report service for R1-R4 (dashboard-reports T01)`

---

## T02 — Formateadores compacto y de porcentaje, `MONTH_NAMES` y `shortMonth` [P]

**Cubre:** plan §6.2; C-10, C-14, RN-09, RN-15, RN-06
**Depende de:** —

**Archivos**

- `[modificar]` `src/utils/format.js`

**Cambios**

- `export const MONTH_NAMES = ['enero', …, 'diciembre']`.
- `export function formatCompactMoney(value, currency = 'COP')` con `Intl.NumberFormat(LOCALE, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 })` y `Number(value ?? 0)`.
- `export function formatPercent(value)` con `Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 })` + `' %'`.
- `export function shortMonth(month)` → `MONTH_NAMES[month - 1].slice(0, 3)` («sep», «oct»), para los ejes y el tooltip de R3 y R4.
- Agregar los cuatro al comentario de encabezado con ejemplos («$134 k», «$1,5 M», «73,88 %»).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Node (el paquete es `type: module`): `node --input-type=module -e "import('./src/utils/format.js').then((f) => console.log(f.formatCompactMoney(134000), f.formatCompactMoney(1500000), f.formatPercent(73.88), f.formatPercent(82.5), f.formatPercent(100), f.MONTH_NAMES[9], f.shortMonth(9), f.formatCompactMoney(0)))"` → `$134 k $1,5 M 73,88 % 82,5 % 100 % octubre sep $ 0`.
- Recorrido: se ve en T05 (porcentaje) y T08 (eje compacto).

**Commit:** `feat(dashboard-reports): add compact money, percent and month name formatters (dashboard-reports T02)`

---

## T03 — `BUDGET_ALERT_LEVELS` + fila en `conventions.md` (mismo commit) [P]

**Cubre:** plan §6.2; C-13, RN-08; spec §10 «Cambios pendientes fuera de la spec»
**Depende de:** —

**Archivos**

- `[modificar]` `src/constants/domainCodes.js`
- `[modificar]` `.claude/memory/conventions.md`

**Cambios**

- `domainCodes.js`: `export const BUDGET_ALERT_LEVELS = { OK: { label: 'En rango', color: 'success' }, NEAR: { label: 'Cerca del tope', color: 'warning' }, EXCEEDED: { label: 'Excedido', color: 'error' } };` y el criterio en el comentario de encabezado.
- `conventions.md` → tabla «Dinero, fechas y códigos del dominio»: fila `BudgetExecution.alertLevel` | `OK` En rango · `NEAR` Cerca del tope · `EXCEEDED` Excedido; en el párrafo de colores: «en rango → `success`; cerca del tope → `warning`; excedido → `error`».
- **Los dos archivos en el mismo commit** (regla de `conventions.md`).

**Validación**

- `npm run lint` y `npm run build` en verde.
- `git show --stat HEAD` lista los dos archivos.
- `curl` (Laura): `GET /budgets/execution?month=10&year=2026` trae `alertLevel` `OK` y `NEAR`, que existen en la tabla.
- Recorrido: se ve en T05.

**Commit:** `feat(dashboard-reports): add budget alert levels to domain codes and conventions (dashboard-reports T03)`

---

## T04 — Inicio: encabezado, totales del mes, carga y error

**Cubre:** HU-01, CA-01, CA-02, CA-03 (totales), CA-04, CA-05 (indicadores), CA-06, RN-03, RN-12, C-01, C-02, C-11, C-14, C-15; plan §6 (`MonthTotals`, `PageHeader`), §7 (`DashboardPage`), §9 (resumen), §11 (Inicio)
**Depende de:** T01, T02

**Archivos**

- `[nuevo]` `src/pages/dashboard/components/MonthTotals.jsx`
- `[modificar]` `src/pages/dashboard/DashboardPage.jsx`

**Cambios**

- `DashboardPage`: reemplazar el stub y su `TODO`; `useFetch(() => reportService.getMonthlySummary(), [])`; `PageHeader` «Inicio» con subtítulo `Resumen de ${MONTH_NAMES[summary.month - 1]} de ${summary.year}` (solo si hay `summary`) y botón `outlined` «Ver reportes» (`component={Link} to="/reports"`, `AssessmentIcon`). Con `error` → `ErrorAlert error={error} onRetry={reload}` en lugar del contenido (el `PageHeader` sigue visible). `useFetch` (y en T06 `useNavigate`) en el nivel superior, antes del condicional. Comentario de encabezado actualizado (se quita «Accesos rápidos»: C-02).
- `MonthTotals` (`summary`, `loading`): grid de tres `StatCard` (el icono se pasa como componente: `icon={TrendingUpIcon}`) — «Ingresos del mes» (`TrendingUpIcon`, `success`, `MoneyText type="I"`), «Gastos del mes» (`TrendingDownIcon`, `error`, `type="G"`), «Balance del mes» (`AccountBalanceIcon`, estilo de `getBalanceStyle(balance)`: `{ type: 'I', color: 'success' }` si > 0, `{ type: 'G', color: 'error' }` si < 0, `{ type: undefined, color: 'primary' }` si 0; función pura con `if`).
- Concepto de clase en el JSDoc o en la explicación: S15 custom hook (`useFetch`), S16 tres estados, S15 dato derivado (estilo del balance).

**Validación**

- `npm run lint` y `npm run build` en verde.
- `curl`: R1 de Laura = noviembre, totales 0.00 (base de CA-03).
- ⏳ Recorrido §12-1: «Resumen de noviembre de 2026» (diciembre en la sustentación), tres indicadores en «$ 0» con sus colores; «Ver reportes» → `/reports` (CA-01–CA-03).
- ⏳ §12-4 (`Skeleton` en los tres valores) y §12-5 (`ErrorAlert` + «Reintentar») (CA-05, CA-06).

**Commit:** `feat(dashboard-reports): show monthly totals on the home page (dashboard-reports T04)`

---

## T05 — Inicio: tarjeta «Presupuestos del mes»

**Cubre:** HU-02, CA-05 (tarjeta), CA-07 a CA-10, RN-02, RN-08, RN-15, C-13, C-16, C-17; plan §6 (`SummaryListCard`, `BudgetStatusList`), §9, §11 (fila de presupuesto)
**Depende de:** T03, T04

**Archivos**

- `[nuevo]` `src/pages/dashboard/components/SummaryListCard.jsx`
- `[nuevo]` `src/pages/dashboard/components/BudgetStatusList.jsx`
- `[modificar]` `src/pages/dashboard/DashboardPage.jsx`

**Cambios**

- `SummaryListCard` (`title`, `linkLabel`, `linkTo`, `loading`, `empty`, `emptyMessage`, `children`): `Card` con título `h6` y `Button size="small" component={Link}`; cuerpo en `SummaryListBody` (función componente del mismo archivo, fuera del padre): `loading` → tres `Skeleton` con `key` de una constante (`SKELETON_KEYS = ['a', 'b', 'c']`, nunca el índice); `empty` → `<EmptyState message={emptyMessage} />` (de `components/`); si no, `children`.
- `BudgetStatusList` (`budgets`): `BudgetStatusRow` por presupuesto (`key={budget.budgetId}`): nombre + `Chip` de `getCodeInfo(BUDGET_ALERT_LEVELS, alertLevel)`; `LinearProgress variant="determinate" value={Math.min(Number(percentage), 100)} color={info.color}`; «{consumido} de {tope} · {formatPercent(percentage)}»; «Excedido por $ X» (`error.main`) si `EXCEEDED`, si no «Disponible: $ X».
- `DashboardPage`: grid de dos columnas con `<SummaryListCard title="Presupuestos del mes" linkLabel="Ver presupuestos" linkTo="/budgets" loading={loading} empty={budgets.length === 0} emptyMessage="No tienes presupuestos para este mes.">`; `budgets = summary?.budgets ?? EMPTY_LIST` (constante de módulo).

**Validación**

- `npm run lint` y `npm run build` en verde.
- ⏳ Recorrido §12-2 (parte de presupuestos): «No tienes presupuestos para este mes.» y «Ver presupuestos» → `/budgets` (CA-09).
- ⏳ §12-4: título y tres filas `Skeleton` (CA-05).
- `curl` + ⏳ §12-6 (escritura propia, **se borra al terminar**): `POST /transactions` `{ financialAccountId: 1, categoryId: 1, amount: 20000, date: <hoy en Bogotá>, description: "Demo" }` y `POST /budgets` `{ categoryId: 1, month: <mes en curso>, year: 2026, capAmount: 25000 }` con Laura → R1 trae Alimentación `NEAR`, `percentage` 80.00, `availableAmount` 5000.00; en pantalla «$ 20.000 de $ 25.000 · 80 %», «Cerca del tope», «Disponible: $ 5.000» (CA-07, CA-08, CA-10). **Limpieza obligatoria** (plan §12, «Limpieza del paso 6»): guardar los ids de las respuestas; `DELETE /transactions/{id}` y `DELETE /budgets/{id}` (204), **también si un paso intermedio falla** (borrar lo que sí se haya creado); comprobar que R1 vuelve a `totalExpense` 0.00, `balance` 0.00 y `budgets: []`. Anotar los ids creados y borrados en el informe.

**Commit:** `feat(dashboard-reports): show monthly budget status on the home page (dashboard-reports T05)`

---

## T06 — Inicio: tarjeta «Deudas por vencer»

**Cubre:** HU-03, CA-05 (tarjeta de deudas), CA-11 a CA-15, RN-02, RN-04, RN-08, C-12, C-16, C-17; plan §6 (`DueDebtList`), §7, §11 (fila de deuda), §13 (no reutilizar `UpcomingDebtList`)
**Depende de:** T05 (usa `SummaryListCard`)

**Archivos**

- `[nuevo]` `src/pages/dashboard/components/DueDebtList.jsx`
- `[modificar]` `src/pages/dashboard/DashboardPage.jsx`

**Cambios**

- `DueDebtList` (`debts`, `onSelect`): `const today = todayInBogota()` una vez; `List` de `DueDebtRow` (`key={debt.debtId}`, función componente del mismo archivo) con `ListItemButton onClick={() => onSelect(debt.debtId)}`, contraparte, «Vence el {formatDate(dueDate)}», `Chip` de `getCodeInfo(DEBT_TYPES, type)`, `Chip` «Vencida» (`error`) si `debt.dueDate < today`, si no «Por vencer» (`warning`) (constante local `DUE_STATUS`; no es un código del API), y `MoneyText value={pendingAmount} type={type}`. Orden del backend, sin ordenar en el cliente.
- `DashboardPage`: `useNavigate()`; segunda `SummaryListCard` «Deudas por vencer», `linkLabel="Ver deudas"`, `linkTo="/debts"`, `emptyMessage="No tienes deudas vencidas ni por vencer en los próximos 30 días."`, con `<DueDebtList debts={debts} onSelect={(id) => navigate(`/debts/${id}`)} />`.
- Concepto de clase: S14 callback hijo → padre (`onSelect`), S15 `useNavigate` y dato derivado (vencida / por vencer).

**Validación**

- `npm run lint` y `npm run build` en verde.
- `curl`: R1 de Laura → Carlos Ruiz `2026-10-15`; Mateo → Andrés López `2026-10-30`; ADMIN → `upcomingDebts: []`.
- ⏳ Recorrido §12-2 y §12-3: «Carlos Ruiz», «Yo debo», «Vencida», «$ 50.000»; clic → `/debts/1`; «Ver deudas» → `/debts` (CA-11–CA-13).
- ⏳ §12-15 (Mateo: «Andrés López», «Me deben», CA-14) y §12-17 (ADMIN: mensaje vacío, CA-15).

**Commit:** `feat(dashboard-reports): show overdue and upcoming debts on the home page (dashboard-reports T06)`

---

## T07 — Reportes: selector de periodo y gastos por categoría [P]

**Cubre:** HU-04, HU-05, CA-16 a CA-26, RN-05, RN-10, RN-11, RN-12, RN-14, RN-15, C-03 a C-06, C-18; plan §6 (`PeriodSelector`, `ExpensesByCategoryChart`), §6.1 (distribución), §7 (`ReportsPage`), §8, §9, §11 (`/reports`)
**Depende de:** T01, T02 (independiente de T04–T06)

**Archivos**

- `[nuevo]` `src/pages/reports/components/PeriodSelector.jsx`
- `[nuevo]` `src/pages/reports/components/ExpensesByCategoryChart.jsx`
- `[modificar]` `src/pages/reports/ReportsPage.jsx`

**Cambios**

- `ReportsPage`: reemplazar el stub y su `TODO`; `const [month, setMonth] = useState(() => currentMonthInBogota().month)` y lo mismo con `year` (inicial perezoso, S15); `useFetch(() => reportService.getExpensesByCategory(month, year), [month, year])`; `PageHeader` «Reportes», subtítulo «Tus gastos, ingresos y ahorro por periodo», `actions={<PeriodSelector … />}`; grid `{ xs: '1fr', lg: '1fr 1fr' }`.
- `PeriodSelector` (`month`, `year`, `onMonthChange`, `onYearChange`): dos `TextField select size="small"` «Mes» (`MONTH_NAMES`, valor 1–12, etiqueta con mayúscula inicial) y «Año» (`yearOptions()`: año en curso en Bogotá − 4 … año en curso); convierte con `Number(event.target.value)`.
- `ExpensesByCategoryChart` (`report`, `month`, `year`, `loading`, `error`, `onRetry`): `error` → `ErrorAlert`; si no, `ChartCard` «Gastos por categoría · {mes} de {año}», `loading`, `empty={categories.length === 0}`, `emptyMessage="No registraste gastos en este mes."`; dentro, «Total de gastos: {formatMoney(totalExpense)}» y `PieChart` con `height={CHART_HEIGHT - 32}`, `innerRadius: '50%'`, `data` con `id: categoryId`, `value: Number(amount)`, `label: categoryName`, y `valueFormatter: (item, { dataIndex }) => \`${formatMoney(item.value)} (${formatPercent(categories[dataIndex].percentage)})\`` (firmas del plan §6.1).

**Validación**

- `npm run lint` y `npm run build` en verde.
- `curl` (Laura): R2 `month=10` (134000.00; 73.88 / 26.12), `month=9` (Transporte 100.00), mes en curso (vacío); `month=13` → 400 «El mes debe estar entre 1 y 12.»; `month=abc` → 400 (CA-25).
- ⏳ Recorrido §12-7 a §12-9: selectores en el mes en curso y 2022–2026; «Octubre» → una sola petición nueva, total «$ 134.000», tooltip «$ 99.000 (73,88 %)»; «Septiembre» → «Transporte» 100 % (CA-16, CA-17, CA-19 a CA-23, CA-26).
- ⏳ §12-14: salir y volver → periodo de nuevo en el mes en curso (C-18).

**Commit:** `feat(dashboard-reports): add period selector and expenses by category chart (dashboard-reports T07)`

---

## T08 — Reportes: ingresos vs. gastos (`BarChart`)

**Cubre:** HU-06, CA-18, CA-27 a CA-30, RN-02, RN-06, RN-09, RN-10, RN-11, RN-12, C-07, C-09, C-10; plan §6 (`IncomeExpenseChart`), §6.1 (barras), §9
**Depende de:** T02, T07

**Archivos**

- `[nuevo]` `src/pages/reports/components/IncomeExpenseChart.jsx`
- `[modificar]` `src/pages/reports/ReportsPage.jsx`

**Cambios**

- `IncomeExpenseChart` (`report`, `year`, `loading`, `error`, `onRetry`): `isEmpty(months)` = los 12 con `totalIncome` y `totalExpense` en 0 (función pura del archivo); `ChartCard` «Ingresos vs. gastos {año}», `emptyMessage={\`No hay movimientos en ${year}.\`}`; `BarChart` del plan §6.1: eje x `band` con los números de mes y `valueFormatter` que en `context.location === 'tooltip'` devuelve `tooltipTitle(months, month)` (función pura de módulo que busca el mes con `months.find((m) => m.month === month)`; «oct · Balance: -$ 134.000») y si no `shortMonth(month)` de `utils/format`; `const theme = useTheme()` en la primera línea, antes del `if (error)`; eje y `width: 64` con `formatCompactMoney`, series «Ingresos» (`theme.palette.success.main`) y «Gastos» (`theme.palette.error.main`) con `valueFormatter` `formatMoney`.
- `ReportsPage`: `useFetch(() => reportService.getIncomeVsExpenses(year), [year])` y la tarjeta en el grid.

**Validación**

- `npm run lint` y `npm run build` en verde.
- `curl`: R3 2026 de Laura (sep -10000.00, oct -134000.00), Mateo y 2022 en 0; `year=99` → 400 «El año debe tener 4 dígitos.».
- ⏳ Recorrido §12-10 (barras sep/oct, eje «$134 k», tooltip con balance), §12-12 (2025 vacío, tres peticiones nuevas al cambiar el año) y §12-16 (Mateo vacío) (CA-18, CA-27 a CA-29).
- ⏳ §12-13: error y «Reintentar» solo de esta tarjeta (CA-30).

**Commit:** `feat(dashboard-reports): add income vs expenses bar chart (dashboard-reports T08)`

---

## T09 — Reportes: evolución del ahorro (`LineChart`) [P]

**Cubre:** HU-07, CA-18, CA-31 a CA-36, RN-02, RN-06, RN-07, RN-10, RN-11, RN-12, C-08, C-09, C-10; plan §6 (`SavingsEvolutionChart`), §6.1 (líneas), §9
**Depende de:** T02, T07

**Archivos**

- `[nuevo]` `src/pages/reports/components/SavingsEvolutionChart.jsx`
- `[modificar]` `src/pages/reports/ReportsPage.jsx`

**Cambios**

- `SavingsEvolutionChart` (`report`, `year`, `loading`, `error`, `onRetry`): `isEmpty(months)` = los 12 `accumulated` en 0; `ChartCard` «Evolución del ahorro {año}», `emptyMessage={\`Aún no tienes aportes a planes de ahorro en ${year}.\`}`; `const theme = useTheme()` en la primera línea, antes del `if (error)`; `LineChart` del plan §6.1 (`hideLegend`, eje x `point` con `shortMonth` de `utils/format`, eje y compacto, serie `area: true` con `theme.palette.primary.main` y `valueFormatter: (v, { dataIndex }) => \`${formatMoney(v)} (aporte del mes: ${formatMoney(months[dataIndex].contributed)})\``, `sx` con `lineClasses.area` → `fillOpacity: 0.2`).
- `ReportsPage`: `useFetch(() => reportService.getSavingsEvolution(year), [year])`; la tarjeta ocupa las dos columnas (`gridColumn: { lg: '1 / -1' }`).
- Revisar que `ReportsPage` siga bajo 120 líneas por función y 250 por archivo.

**Validación**

- `npm run lint` y `npm run build` en verde.
- `curl`: R4 2026 de Laura (200000.00 desde oct), Mateo (150000.00 desde oct), Laura 2025 en 0, Laura 2027 con 200000.00 los 12 meses (CA-33); `year=abc` → 400.
- ⏳ Recorrido §12-11 (línea con área, tooltip «$ 200.000 (aporte del mes: $ 0)» en dic), §12-12 (2025 vacío) y §12-16 (Mateo $ 150.000) (CA-31 a CA-35).
- ⏳ §12-13: error y «Reintentar» solo de esta tarjeta (CA-36, RN-11).

**Commit:** `feat(dashboard-reports): add savings evolution line chart (dashboard-reports T09)`

---

## T10 — Verificación final y explicación de estudio

**Cubre:** todo el feature; en particular HU-08, CA-37 a CA-39, RN-01, RN-13 (no hay botones de escritura) y el guion de demo de C-15
**Depende de:** T01–T09

**Archivos**

- `[nuevo]` `.claude/explanations/dashboard-reports.md`
- `[nuevo]` `.claude/tasks/dashboard-reports-report.md` (informe de `sdd-implement`, si no se creó antes)
- `[modificar]` `.claude/specs/dashboard-reports.md`, `.claude/plan/dashboard-reports.md`, `.claude/tasks/dashboard-reports.md`, `AGENTS.md`

**Validación**

- [x] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [x] Contrato completo con `curl` (plan §12, bloque previo): R1–R4 para Laura, Mateo y ADMIN; 400 de R2/R3/R4; 403 de `sin.permisos`. Ningún dato semilla cambiado (los recursos de T05 borrados).
- [ ] ⏳ Recorrido completo del plan (§12-1 a §12-20) sobre una base recién iniciada, con `laura.perez`, `mateo.rios`, `admin.sistema` (todo vacío, CA-39) y `sin.permisos` (`/forbidden`, sin ítems en el menú, CA-37).
- [ ] ⏳ Sesión vencida: borrar el token y cambiar de año en `/reports` → `/login?expired=1` (CA-38).
- [ ] ⏳ Requisito 8 en `/` y `/reports`: colores semánticos (ingresos verde, gastos rojo, niveles, vencidas), todo botón o enlace con acción, `Skeleton`/indicadores de carga, estados vacíos, responsive a 375 px.
- [x] Revisión de código: ningún total, porcentaje ni nivel calculado en el cliente (RN-02); ningún código crudo en pantalla (RN-08); sin colores hex fuera de `theme.js`.
- [x] Toda HU, CA y RN de la spec cubierta (tabla de trazabilidad del plan §1).
- [x] `.claude/explanations/dashboard-reports.md`: qué se hizo, cómo, por qué (decisiones C-01 a C-18 y las del plan §13, incluida la limitación de R1 y el guion de demo de C-15), el código de cada pieza ligado a los conceptos de clase (S14 props/callbacks y listas; S15 `useState` con inicial perezoso, `useFetch` con dependencias, dato derivado, `useNavigate`/`Link`; S16 Axios, tres estados y guardas) y preguntas probables de sustentación.
- [x] Avisar a B (Juan José) que `budgets` reutilice `BUDGET_ALERT_LEVELS` (anotarlo en el informe).
- [x] Estados actualizados: quedan recorridos ⏳, así que spec (`Clarificada`), plan (`Aprobado`) y tareas (`Pendiente`) **no** pasan a `Implementado`; fila de `dashboard-reports` en `AGENTS.md` actualizada.

**Commit:** `docs(dashboard-reports): verify feature and add study explanation (dashboard-reports T10)`
