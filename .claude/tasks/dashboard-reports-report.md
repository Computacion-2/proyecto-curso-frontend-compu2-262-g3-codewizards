# Informe de implementación: Inicio y reportes (dashboard-reports)

| Campo | Valor |
|-------|-------|
| Slug | `dashboard-reports` |
| Rama | `feature/front-dashboard-reports` |
| Fecha de inicio | 2026-11-29 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `useFetch` | `hooks/` | R1 en Inicio; R2 (`[month, year]`), R3 y R4 (`[year]`) en Reportes. Compara `deps` por contenido y conserva `data` durante la recarga |
| `PageHeader` | `components/` | Encabezados («Inicio» con subtítulo y «Ver reportes»; «Reportes» con `PeriodSelector` en `actions`) |
| `StatCard` | `components/` | Tres indicadores; recibe `icon` como **componente** (`icon: Icon`) y `loading` → `Skeleton` |
| `MoneyText` | `components/` | Montos con color por `type` (`I`/`G`/`D`/`A`; sin `type` = color heredado, para balance en 0) |
| `ChartCard` + `CHART_HEIGHT` (300) | `components/` | Contenedor de las tres gráficas (`loading` → `CircularProgress`, `empty` → `EmptyState`) |
| `EmptyState` | `components/` | Vacío de las dos tarjetas de Inicio |
| `ErrorAlert` | `components/` | Error de carga (403 en `warning` sin «Reintentar») |
| `formatMoney`, `formatDate`, `todayInBogota`, `currentMonthInBogota` | `utils/format.js` | Montos, fechas, «Vencida» y periodo inicial |
| `DEBT_TYPES`, `getCodeInfo` | `constants/domainCodes.js` | Chip de tipo de deuda y de nivel de presupuesto |
| Patrón `display: grid` y `EMPTY_LIST` de módulo | `pages/debts/components/DebtSummary.jsx` | Grids de indicadores y tarjetas; listas vacías estables |
| Patrón «cuerpo en función componente del mismo archivo» | `components/ChartCard.jsx` (`ChartCardBody`) | `SummaryListBody` sin ternarios anidados |
| Rutas y menú | `router/router.jsx`, `layouts/navItems.js` | Ya registran `/` y `/reports` con `FINANCE_READ` (no se tocan) |
| `@mui/x-charts` 9.18.1 | `node_modules/` | `PieChart`, `BarChart`, `LineChart` + `lineClasses` |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `reportService` | `services/` | Stub → cuatro funciones R1–R4 (T01) |
| `utils/format.js` | `utils/` | `formatCompactMoney`, `formatPercent`, `MONTH_NAMES`, `shortMonth` (T02) |
| `constants/domainCodes.js` | `constants/` | `BUDGET_ALERT_LEVELS` (T03) |
| `DashboardPage`, `ReportsPage` | `pages/` | Stubs → páginas completas |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `MonthTotals`, `SummaryListCard`, `BudgetStatusList`, `DueDebtList` (`pages/dashboard/components/`) | Propios de Inicio. `UpcomingDebtList` de `debts` no tiene el chip «Vencida/Por vencer» ni la forma de tarjeta con enlace, y está en otra carpeta de páginas (plan §13). |
| `PeriodSelector`, `ExpensesByCategoryChart`, `IncomeExpenseChart`, `SavingsEvolutionChart` (`pages/reports/components/`) | Propios de Reportes; no había gráficas reales en el proyecto (solo la demo de `data-display`). |

### Contradicciones entre el código, la memoria y el backend

- Ninguna. Contrato comprobado con `curl` como `laura.perez` el 2026-11-29: R1 (`month` 11, totales 0.00, `budgets: []`, Carlos Ruiz `2026-10-15`), R2 octubre (134000.00; 73.88 / 26.12), septiembre (Transporte 100.00), noviembre (vacío), R3 2026 (sep -10000.00, oct -134000.00), R4 2026 (200000.00 desde oct) y `GET /budgets/execution?month=10&year=2026` (`alertLevel` `OK` y `NEAR`, con `exceededAmount`). Coincide con el plan §3 y §12.
- Ruta del backend: como en `debts`, `AGENTS.md`/`architecture.md` citan `../finanzas-personales`; en esta máquina está en `Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards`.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `5825ba9` | 3 (`reportService.js`; tareas e informe con el Paso 0) | lint (0/0) + build. `curl` (Laura): R1 noviembre en 0.00 con Carlos Ruiz; R2 `month=10` 134000.00 (73.88 / 26.12); R3 2026 sep -10000.00 / oct -134000.00; R4 2026 200000.00 desde oct | Ninguna. El análisis de reutilización va en el mismo commit. |
| T02 | `aea92ba` | 1 (`utils/format.js`) | lint (0/0) + build. Node: `$134 k $1,5 M 73,88 % 82,5 % 100 % octubre sep $ 0` (lo esperado) | Ninguna. |
| T03 | `5e0bdb8` | 2 (`domainCodes.js`, `conventions.md`) + tareas/informe | lint (0/0) + build. `git show --stat HEAD` lista los dos archivos. `curl` (Laura) `GET /budgets/execution?month=10&year=2026` → `alertLevel` `OK` y `NEAR` (los dos están en la tabla) | El criterio de color en `conventions.md` se agregó al final del párrafo de colores del `Chip` (no hay un párrafo aparte de colores de presupuesto). |
| T04 | `74f11c2` | 2 (`MonthTotals.jsx` nuevo, `DashboardPage.jsx`) | lint (0/0) + build. `curl` R1 de Laura = mes 11, totales 0.00 (base de CA-03). ⏳ Recorrido §12-1, §12-4 y §12-5 pendiente para la persona | El botón «Ver reportes» es una constante de módulo (`REPORTS_BUTTON`) para no crear un elemento nuevo en cada render. |
| T05 | `0247bb2` | 3 (`SummaryListCard.jsx`, `BudgetStatusList.jsx` nuevos; `DashboardPage.jsx`) | lint (0/0) + build. `curl` con escritura propia de Laura (todo borrado): intento 1 → `POST /budgets` id **3** (201) y `POST /transactions` 400 «La fecha del movimiento no puede ser posterior a hoy.» (la fecha se calculó con `date` de Git Bash, que dio el día UTC 2026-11-30); presupuesto 3 borrado (204). Intento 2 con `todayInBogota()` = 2026-11-29 → transacción id **4** y presupuesto id **4** (201); R1 trajo `totalExpense` 20000.00, `balance` -20000.00 y Alimentación `NEAR`, `percentage` 80.00, `availableAmount` 5000.00 (CA-07, CA-08, CA-10); ambos borrados (204). R1 volvió a 0.00 con `budgets: []` y R2 de noviembre a vacío. ⏳ Recorrido §12-2, §12-4 y §12-6 en pantalla pendiente para la persona | Hallazgo: con un presupuesto sin gastos el backend manda `consumedAmount: 0` (entero, sin decimales); `formatMoney` lo muestra igual. Para el guion de demo, la fecha «hoy» debe ser la de Bogotá (no la UTC). |
| T06 | `1f3b85d` | 2 (`DueDebtList.jsx` nuevo, `DashboardPage.jsx`) | lint (0/0) + build. `curl` R1: Laura → Carlos Ruiz `D` `2026-10-15` 50000.00; Mateo → Andrés López `A` `2026-10-30` 150000.00; ADMIN → `upcomingDebts: []`. ⏳ Recorrido §12-2, §12-3, §12-15 y §12-17 pendiente para la persona | Ninguna. (En este commit también se corrigió el hash de T05 en la bitácora.) |
| T07 | `e13f660` | 3 (`PeriodSelector.jsx`, `ExpensesByCategoryChart.jsx` nuevos; `ReportsPage.jsx`) | lint (0/0) + build. `curl` (Laura) R2: `month=10` 134000.00 (73.88 / 26.12), `month=9` Transporte 100.00, `month=11` vacío; `month=13` → 400 «El mes debe estar entre 1 y 12.»; `month=abc` → 400 «El valor del parámetro 'month' no es válido.» (CA-25). ⏳ Recorrido §12-7 a §12-9 y §12-14 pendiente para la persona | `highlightScope` de la dona es una constante de módulo (`HIGHLIGHT_SCOPE`). La serie se arma en el render después del `if (error)` (no hay hooks en el componente, así que no rompe las reglas de los hooks). |
| T08 | `f6e0386` | 2 (`IncomeExpenseChart.jsx` nuevo, `ReportsPage.jsx`) | lint (0/0) + build. `curl`: R3 2026 de Laura (sep -10000.00, oct -134000.00), Laura 2022 y Mateo 2026 en 0.00 (vacío); `year=99` → 400 «El año debe tener 4 dígitos.». Node: encabezado del tooltip «oct · Balance: -$ 134.000». ⏳ Recorrido §12-10, §12-12, §12-13 y §12-16 pendiente para la persona | `yAxis` y el `valueFormatter` de las series son constantes de módulo (`Y_AXIS`, `formatSeriesValue`) para no recrearlos en cada render. |
| T09 | `HASH09` | 2 (`SavingsEvolutionChart.jsx` nuevo, `ReportsPage.jsx`) | lint (0/0) + build. `curl` R4: Laura 2026 200000.00 desde oct; Mateo 2026 150000.00 desde oct (9 meses en 0, 3 en 150000.00); Laura 2025 todo 0.00 (vacío); Laura 2027 200000.00 los 12 meses (CA-33); `year=abc` → 400 «El valor del parámetro 'year' no es válido.». `ReportsPage` quedó en 67 líneas. ⏳ Recorrido §12-11, §12-12, §12-13 y §12-16 pendiente para la persona | `ChartCard` no recibe `sx`: la gráfica va dentro de un `Box` con `gridColumn: { lg: '1 / -1' }` (`FULL_WIDTH_SX`) para ocupar las dos columnas. `yAxis` y el `sx` del área son constantes de módulo. |
