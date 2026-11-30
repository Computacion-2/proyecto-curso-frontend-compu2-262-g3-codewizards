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
| T09 | `53296c0` | 2 (`SavingsEvolutionChart.jsx` nuevo, `ReportsPage.jsx`) | lint (0/0) + build. `curl` R4: Laura 2026 200000.00 desde oct; Mateo 2026 150000.00 desde oct (9 meses en 0, 3 en 150000.00); Laura 2025 todo 0.00 (vacío); Laura 2027 200000.00 los 12 meses (CA-33); `year=abc` → 400 «El valor del parámetro 'year' no es válido.». `ReportsPage` quedó en 67 líneas. ⏳ Recorrido §12-11, §12-12, §12-13 y §12-16 pendiente para la persona | `ChartCard` no recibe `sx`: la gráfica va dentro de un `Box` con `gridColumn: { lg: '1 / -1' }` (`FULL_WIDTH_SX`) para ocupar las dos columnas. `yAxis` y el `sx` del área son constantes de módulo. |
| T10 | `b3e3242` | 5 (explicación nueva, informe, tareas, `AGENTS.md`) | Verificación independiente del agente verificador: lint (0/0) + build; lectura de todo `git diff fae14ff..HEAD -- src` contra spec, plan, `architecture.md`, `conventions.md` y la guía del profesor; props de MUI X Charts contra los tipos de `node_modules/@mui/x-charts` 9.18.1; `curl` R1–R4 con los cuatro usuarios y los 400/401/403; formateadores con Node. ⏳ Recorrido §12-1 a §12-20 pendiente para la persona | Sin hallazgos bloqueantes ni importantes. Spec, plan y tareas **no** pasan a `Implementado` hasta el recorrido en navegador. |
| Control | commit `fix(dashboard-reports): use theme palette in pie chart and flex gap in debt chips (dashboard-reports control)` | 5 (`ExpensesByCategoryChart.jsx`, `DueDebtList.jsx`, informe, explicación, plan §6/§13) | Agente controlador: revisión del informe y la explicación contra `src/`, `git log fae14ff..HEAD` y la guía S14–S16; tipos de `@mui/x-charts` 9.18.1 (`colors?: ChartsColorPalette` = `readonly string[]` o función, prop del gráfico; `PieChart/seriesConfig/getSeriesWithDefaultValues.js` usa `colors[index % colors.length]`); Node: los 18 colores salen del tema; lint (0/0) + build | Corrige dos hallazgos menores de T10 (paleta de la dona y `useFlexGap`). |

## 3. Resultado

Verificación final hecha el 2026-11-29 por un agente verificador independiente (no se apoyó en la bitácora: repitió cada comprobación).

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings (`eslint . --max-warnings 0`) |
| `npm run build` | OK (`built in 839ms`). Aviso de Vite «chunk > 500 kB» (1.122 kB): ya existía antes del feature; MUI X Charts lo agranda. No es un error |
| Revisión de código | Sin hooks después de un `return` (`useTheme()` va antes del `if (error)` en las tres gráficas; en `ExpensesByCategoryChart` se agregó en el control), sin `useEffect` nuevo, sin estado mutado, `key` estables (`budgetId`, `debtId`, nombre del mes, año, `SKELETON_KEYS`), sin colores hex/`rgb()`, textos con tildes, sin imports sin usar, nada calculado en el cliente salvo presentación (RN-02: `Math.min` de la barra, «Vencida», `isEmpty`), ningún código crudo en pantalla (RN-08), ningún botón de escritura (RN-13) |
| Props de MUI X Charts (9.18.1) | Correctas según los tipos: `SeriesValueFormatter(value, { dataIndex })` (`models/seriesType/common.d.ts`); en la dona `value` es el `PieValueType` (`PieChart/seriesConfig/tooltip.js` lo llama con `dataIndex`); `AxisValueFormatterContext.location` `'tick' \| 'tooltip' \| 'legend' \| 'zoom-slider-tooltip'` (`models/axis.d.ts`); `yAxis.width` (número); `hideLegend` en `LineChart`; `lineClasses.area`; `highlightScope` `{ fade: 'global', highlight: 'item' }`; `innerRadius`, `paddingAngle`, `cornerRadius`. El tooltip de barras y líneas es `trigger: 'axis'` por defecto (`ChartsTooltip.js`), así que el encabezado sale del `valueFormatter` del eje x; el de la dona es `item` (`PieChart.js`) |
| Contrato con `curl` (solo `GET`) | Coincide con la spec §11 y el plan §12 (detalle abajo) |
| Formateadores (Node) | `formatCompactMoney`: 134000 → «$134 k», 1500000 → «$1,5 M», 200000 → «$200 k», 0 y `null` → «$ 0», -134000 → «-$134 k». `formatPercent`: «73,88 %», «26,12 %», «82,5 %», «100 %», «125 %», «8,75 %», `null` → «0 %», 12.345 → «12,35 %». `MONTH_NAMES` 12 nombres («enero» … «diciembre»). `shortMonth(1…12)` → «ene … dic». `todayInBogota()` 2026-11-29, `currentMonthInBogota()` `{ month: 11, year: 2026 }` |
| Lo que la UI calcularía con los datos reales | Subtítulo «Resumen de noviembre de 2026»; «Carlos Ruiz» `2026-10-15` < hoy → «Vencida»; dona «Total de gastos: $ 134.000», «$ 99.000 (73,88 %)», «$ 35.000 (26,12 %)»; tooltip de barras «sep · Balance: -$ 10.000», «oct · Balance: -$ 134.000»; tooltip de la línea oct «$ 200.000 (aporte del mes: $ 200.000)», dic «$ 200.000 (aporte del mes: $ 0)»; `isEmpty` de R3 y R4 de Laura 2026 → `false`; de Mateo/ADMIN R3 2026 y Laura R4 2025 → `true` |
| Recorrido con USER | ⏳ Pendiente para la persona (§12-1 a §12-16, §12-19) |
| Recorrido con ADMIN | ⏳ Pendiente (§12-17). `curl`: todo en 0 y listas vacías |
| Recorrido con `sin.permisos` | ⏳ Pendiente (§12-18). `curl`: 403 en R1–R4 |
| Errores del API en pantalla (400/403) | Por código: `ErrorAlert` muestra el `detail` (400) y el 403 va en `warning` sin «Reintentar» (`ErrorAlert.jsx:14`). En pantalla ⏳ (§12-5, §12-13). El 400 solo se puede provocar con `curl` (CA-25) |
| Requisito 8 (diseño) | Por código: colores semánticos con tokens del tema (también la dona, desde el control), `Skeleton`/`CircularProgress`, estados vacíos con `EmptyState`, todo botón o enlace con destino real. ⏳ Revisión visual y a 375 px (§12-20) |

**`curl` (2026-11-29, backend `dev`, semilla sin cambios):**

| Petición | Laura | Mateo | ADMIN | `sin.permisos` |
|----------|-------|-------|-------|----------------|
| R1 `monthly-summary` | 200 `month` 11, totales 0.00, `budgets: []`, Carlos Ruiz `D` `2026-10-15` 50000.00 | 200 totales 0.00, Andrés López `A` `2026-10-30` 150000.00 | 200 todo 0.00, listas vacías | 403 «No tiene permiso para realizar esta acción.» |
| R2 `month=10&year=2026` | 200 134000.00: Gimnasio y Deporte 99000.00 / 73.88, Alimentación 35000.00 / 26.12 | 200 vacío | 200 vacío | 403 |
| R2 `month=9` / `month=11` | Transporte 10000.00 / 100.00 · vacío | vacío · vacío | vacío · vacío | — |
| R3 `year=2026` | sep 10000.00 (balance -10000.00), oct 134000.00 (-134000.00), resto 0.00 | 12 meses en 0.00 | 12 meses en 0.00 | 403 |
| R4 `year=2026` | 0.00 ene–sep; oct 200000.00 / 200000.00; nov y dic acumulado 200000.00 | oct–dic acumulado 150000.00 | 12 meses en 0.00 | 403 |
| Otros (Laura) | R4 2025 todo 0.00; R4 2027 acumulado 200000.00 los 12 meses (CA-33); R3 2022 todo 0.00 | | | |
| 400 (Laura) | R2 `month=13` y `month=0` → «El mes debe estar entre 1 y 12.»; `month=abc` → «El valor del parámetro 'month' no es válido.»; R3 `year=99` → «El año debe tener 4 dígitos.»; R4 `year=abc` → «El valor del parámetro 'year' no es válido.» | | | |
| Sin token | R1 → 401 con cuerpo vacío (lo maneja el interceptor) | | | |

Datos semilla intactos: R1 de Laura sigue en 0.00 con `budgets: []` (los recursos de T05, transacción 4 y presupuestos 3 y 4, se borraron en T05). En T10 no se escribió nada.

## 4. Trazabilidad final

| HU / RN | Página / componente | Endpoint(s) | Paso de verificación |
|---------|---------------------|-------------|----------------------|
| HU-01 (CA-01–CA-06) | `DashboardPage`, `MonthTotals` (`getBalanceStyle`), `PageHeader`, `ErrorAlert` | R1 | `curl` R1 ✅ · ⏳ §12-1, §12-4, §12-5, §12-6 |
| HU-02 (CA-05, CA-07–CA-10) | `SummaryListCard`, `BudgetStatusList` (`BUDGET_ALERT_LEVELS`, `formatPercent`) | R1 `budgets[]` | `curl` con escritura propia en T05 ✅ · ⏳ §12-2, §12-4, §12-6 |
| HU-03 (CA-11–CA-15) | `SummaryListCard`, `DueDebtList` (`DUE_STATUS`, `useNavigate`) | R1 `upcomingDebts[]` | `curl` Laura/Mateo/ADMIN ✅ · ⏳ §12-2, §12-3, §12-15, §12-17 |
| HU-04 (CA-16–CA-19) | `ReportsPage` (`useState` perezoso), `PeriodSelector` | parámetros de R2–R4 | Revisión de deps de `useFetch` ✅ · ⏳ §12-7, §12-8, §12-12, §12-14 |
| HU-05 (CA-20–CA-26) | `ExpensesByCategoryChart` (`PieChart`) | R2 | `curl` R2 y 400 ✅ · ⏳ §12-7 a §12-9 |
| HU-06 (CA-27–CA-30) | `IncomeExpenseChart` (`BarChart`, `tooltipTitle`) | R3 | `curl` R3 + Node ✅ · ⏳ §12-10, §12-12, §12-13, §12-16 |
| HU-07 (CA-31–CA-36) | `SavingsEvolutionChart` (`LineChart`, área) | R4 | `curl` R4 (2025, 2026, 2027) + Node ✅ · ⏳ §12-11, §12-12, §12-13, §12-16 |
| HU-08 (CA-37–CA-39) | `ProtectedRoute` y `navItems` (sin cambios), `ErrorAlert` 403, interceptor 401 | R1–R4 | `curl` 403 y 401 ✅ · ⏳ §12-17, §12-18, §12-19 |
| RN-01 | `reportService` (sin dueño ni ids) | R1–R4 | Código ✅ |
| RN-02 | Todos los componentes (solo presentación) | — | Revisión de código ✅ |
| RN-03 / C-15 | `DashboardPage` (subtítulo de la respuesta) | R1 | `curl` ✅ · guion de demo en la explicación |
| RN-04 | `DueDebtList` (orden del backend) | R1 | Código ✅ |
| RN-05, RN-14 | `ReportsPage`, `PeriodSelector` | R2 | Código + `curl` 400 ✅ |
| RN-06, RN-07 | `shortMonth`, gráficas de series | R3, R4 | Node + `curl` ✅ |
| RN-08 | `BUDGET_ALERT_LEVELS`, `DEBT_TYPES`, `DUE_STATUS`, series con `theme.palette` | — | Código ✅ · ⏳ §12-20 |
| RN-09, RN-15 | `formatMoney`, `formatCompactMoney`, `formatPercent`, `formatDate` | — | Node ✅ |
| RN-10, RN-11, RN-12 | `ChartCard` + `ErrorAlert` por gráfica; tres `useFetch` | R2–R4 | Código ✅ · ⏳ §12-13 |
| RN-13 | Sin botones de escritura | — | Código ✅ |

## 5. Hallazgos y pendientes

**Hallazgos de la verificación final** (ninguno bloqueante ni importante; dos menores se corrigieron en el commit de control):

| Gravedad | Archivo:línea | Qué | Cómo quedó |
|----------|---------------|-----|------------|
| Menor | `src/pages/reports/components/ExpensesByCategoryChart.jsx:26-36` | La dona usaba la paleta por defecto de MUI X Charts: no eran tokens de `theme.js` (aunque no había ningún color escrito en el código). | **Corregido** (control): `PieChart` recibe `colors={themeChartColors(theme.palette)}` con `useTheme()` antes del `if (error)`. Son 18 colores del tema: `main`, luego `dark`, luego `light` de `primary`, `secondary`, `info`, `warning`, `success` y `error` (los de significado al final). Plan §13 actualizado. |
| Menor | `src/utils/format.js:40-48` | `Intl` en `es-CO` con `notation: 'compact'` da «$134 k» (sin espacio) pero «$ 0» (con espacio) para el cero del eje. | Sin cambio: es la salida de `Intl`; solo se nota en la marca del 0 del eje. |
| Menor | `src/pages/dashboard/components/DueDebtList.jsx:41` | `Stack` con `spacing` + `flexWrap: 'wrap'`: si los chips bajaban de línea a 375 px, la separación usaba márgenes y podía verse desalineada (MUI recomienda `useFlexGap`). | **Corregido** (control): el `Stack` tiene `useFlexGap` (la separación usa `gap`). Revisar igual a 375 px en §12-20. |
| Menor | `src/pages/dashboard/components/SummaryListCard.jsx:35` | `aria-label="Cargando"` en un `Box` sin `role`: los lectores de pantalla no siempre lo anuncian. | Sin cambio (accesibilidad de bajo impacto). Opción: `role="status"`. |
| Menor | `.claude/plan/dashboard-reports.md` §13 («Balance en el encabezado del tooltip») | El plan dice que se lee `months[month - 1]`; el código (`IncomeExpenseChart.jsx:18-21`) busca con `months.find((m) => m.month === month)`, como pedía la tarea T08. | Sin cambio: el código es más robusto; la explicación lo documenta así. |
| Menor | build | Aviso de Vite por un chunk de 1.122 kB. | Preexistente; queda para `ui-polish` (división de código con `import()` dinámico). |

**Pendientes**

- ⏳ **Recorrido en el navegador** (plan §12-1 a §12-20) con `laura.perez`, `mateo.rios`, `admin.sistema` y `sin.permisos`, sesión vencida (CA-38) y 375 px. Es lo único que falta para pasar spec, plan y tareas a `Implementado` y marcar T10.
- **Avisar a B (Juan José)** que la pantalla de `budgets` reutilice `BUDGET_ALERT_LEVELS` de `constants/domainCodes.js` (`OK` «En rango» `success`, `NEAR` «Cerca del tope» `warning`, `EXCEEDED` «Excedido» `error`) y `formatPercent` de `utils/format.js`, para que Inicio y Presupuestos muestren lo mismo.
- **Limitación de R1 (C-15):** el día de la sustentación (2026-12-01) Inicio de Laura sale en $ 0 y sin presupuestos; seguir el guion de demo de la explicación. Propuesta fuera de alcance para el SDD del backend: que `GET /reports/monthly-summary` acepte `month` y `year`.
- Para el guion opcional con datos en Inicio, la fecha «hoy» de `POST /transactions` debe ser la de Bogotá (no la UTC de `date` en Git Bash; ver T05) y hay que borrar lo creado al terminar.

## 6. Cambios en la memoria

- `.claude/memory/conventions.md` (T03): fila `BudgetExecution.alertLevel` en la tabla de códigos y criterio de color de los niveles de presupuesto, en el mismo commit que `BUDGET_ALERT_LEVELS`.
- Ningún otro cambio en `.claude/memory/` en T10.
