# Plan: Inicio y reportes (dashboard-reports)

| Campo | Valor |
|-------|-------|
| Slug | `dashboard-reports` |
| Spec | [`specs/dashboard-reports.md`](../specs/dashboard-reports.md) (Clarificada, commit `4160b7b`) |
| Responsable | C |
| Rama | `feature/front-dashboard-reports` |
| Estado | Aprobado — Aprobado por el agente controlador (2026-11-29) — la persona puede revisarlo |
| Última actualización | 2026-11-29 (revisión del agente controlador: §1, §5, §6, §6.1, §6.2, §12, §13) |

## 1. Resumen y trazabilidad

Se completan `services/reportService.js` (stub) y las dos páginas stub (`DashboardPage`, `ReportsPage`), que **ya tienen su ruta y su ítem de menú**. Inicio hace **una sola** petición (R1) y la reparte en tres indicadores y dos tarjetas de lista; Reportes guarda el periodo en `useState` y hace tres `useFetch` independientes (R2, R3, R4), uno por gráfica, para que cada una cargue y falle por separado (RN-11). Todo se arma con `data-display` (`PageHeader`, `StatCard`, `MoneyText`, `ChartCard`, `format`, `domainCodes`, `useFetch`), `front-foundation` (`ErrorAlert`) y `@mui/x-charts` 9.18.1. No se usa `ui-kit` (no hay tablas paginadas ni formularios). No se crean componentes en `components/`: todo lo nuevo es propio de cada página (`pages/dashboard/components/`, `pages/reports/components/`). Piezas compartidas nuevas, todas de C: `formatCompactMoney`, `formatPercent`, `MONTH_NAMES` y `shortMonth` en `utils/format.js`, y `BUDGET_ALERT_LEVELS` en `constants/domainCodes.js`.

| HU | Página | Componentes | Endpoints |
|----|--------|-------------|-----------|
| HU-01 Totales del mes | `DashboardPage` | `PageHeader` (subtítulo del periodo y «Ver reportes»), `MonthTotals` → `StatCard` ×3 + `MoneyText`, `ErrorAlert` | R1 |
| HU-02 Presupuestos del mes | `DashboardPage` | `SummaryListCard` + `BudgetStatusList` (`LinearProgress`, `Chip` de `BUDGET_ALERT_LEVELS`) | R1 (`budgets[]`) |
| HU-03 Deudas por vencer | `DashboardPage` | `SummaryListCard` + `DueDebtList` (`ListItemButton` → `/debts/{id}`) | R1 (`upcomingDebts[]`) |
| HU-04 Periodo | `ReportsPage` | `PeriodSelector` (en `PageHeader actions`) | — (parámetros de R2–R4) |
| HU-05 Gastos por categoría | `ReportsPage` | `ExpensesByCategoryChart` → `ChartCard` + `PieChart` (dona) | R2 |
| HU-06 Ingresos vs. gastos | `ReportsPage` | `IncomeExpenseChart` → `ChartCard` + `BarChart` | R3 |
| HU-07 Evolución del ahorro | `ReportsPage` | `SavingsEvolutionChart` → `ChartCard` + `LineChart` (`area`) | R4 |
| HU-08 Acceso | — | `ProtectedRoute` (ya existe), `ErrorAlert` (403 `warning`), interceptor 401 | — |

Reglas y decisiones de la spec → dónde las cumple el plan → tarea:

| Regla / decisión | Plan | Tarea |
|------------------|------|-------|
| RN-01 (solo datos propios, sin dueño ni ids) | §3, §4 | T01 |
| RN-02 (nada se calcula en el cliente) | §6 (`isEmpty…`, `Math.min`, «Vencida»), §13 | T05, T06, T08, T09, T10 |
| RN-03 / C-15 (R1 siempre mes en curso; guion de demo) | §3, §7, §12 paso 6, §13 | T01, T04, T10 |
| RN-04 (deudas en el orden del backend) | §6 `DueDebtList` | T06 |
| RN-05 (R2 siempre con `month` y `year`) | §4, §7 | T01, T07 |
| RN-06 (12 meses, «ene … dic») | §6.1, §6.2 `shortMonth` | T02, T08, T09 |
| RN-07 (ahorro = aportes propios, acumulado arrastra) | §6.1 evolución | T09 |
| RN-08 / C-11 / C-12 / C-13 (colores y etiquetas) | §6, §6.2, §11 | T03, T04, T05, T06 |
| RN-09 / C-10 / C-14 (formatos, `COP`) | §6.1, §6.2 | T02, T04, T08, T09 |
| RN-10 (gráficas en `ChartCard`) | §6, §6.1 | T07, T08, T09 |
| RN-11 (cada reporte carga y falla por separado) | §7, §9 | T07, T08, T09 |
| RN-12 (errores por código) | §9 | T04, T07, T08, T09 |
| RN-13 (solo `FINANCE_READ`, sin escrituras) | §2, §10 | T10 |
| RN-14 / C-04 (selectores solo con valores válidos) | §8 | T07 |
| RN-15 (porcentajes) | §6.2 `formatPercent` | T02, T05, T07 |
| C-01 (Inicio solo R1) | §1, §7 | T04 |
| C-02 (accesos solo de navegación) | §2, §11 | T04, T05, T06 |
| C-03, C-05, C-18 (un selector, mes en curso, `useState`) | §5, §7, §8 | T07 |
| C-06 (dona) | §6.1 | T07 |
| C-07 (balance en el encabezado del tooltip) | §6.1 | T08 |
| C-08 (aporte en el tooltip de la línea) | §6.1 | T09 |
| C-09 (serie toda en 0 → vacío) | §6, §9 | T08, T09 |
| C-16 (`Skeleton` en las tarjetas) | §6 `SummaryListCard`, §9 | T05, T06 |
| C-17 (sin paginación) | §6 | T05, T06 |

## 2. Rutas y navegación

Ya registradas; **no se cambian** (`architecture.md` → Rutas; `router.jsx` bloque `FINANCE_READ`; `navItems.js`).

| Ruta | Página | Wrapper | Ítem de menú (`navItems.js`) |
|------|--------|---------|------------------------------|
| `/` (`index: true`) | `pages/dashboard/DashboardPage.jsx` | `<ProtectedRoute permissions={[FINANCE_READ]} />` (bloque Finanzas) | «Inicio», `DashboardIcon`, `permission: FINANCE_READ` (ya existe) |
| `/reports` | `pages/reports/ReportsPage.jsx` | el mismo bloque | «Reportes», `AssessmentIcon`, `permission: FINANCE_READ` (ya existe) |

Navegación (S15 React Router: `Link` y `useNavigate`, sin recargar):

- Inicio → «Ver reportes» (`Button component={Link} to="/reports"` en el encabezado), «Ver presupuestos» (`to="/budgets"`, stub de B), «Ver deudas» (`to="/debts"`) (C-02).
- Clic en una fila de deudas → `navigate(`/debts/${debtId}`)` (`DebtDetailPage` ya implementada, CA-12).
- Reportes no navega a ninguna parte; el periodo **no** va en la URL (C-18).

## 3. Endpoints consumidos

Base: `VITE_API_URL` (`.../finanzas-personales/rest`). Contrato: backend `plan/reports.md` §3 (R1–R4) + `BudgetExecutionResponse` del código (trae además `alertLevel` y `exceededAmount`, spec §11). Todos pueden responder 401 (lo maneja `axiosClient`) y 403. Montos: números JSON con 2 decimales; `month` 1–12 entero; fechas `yyyy-MM-dd`.

| # (backend) | Verbo y ruta | Request | Response | Éxito | Errores |
|-------------|--------------|---------|----------|-------|---------|
| R1 | `GET /reports/monthly-summary` | — (no acepta periodo: lo ignora, RN-03) | `{ month, year, totalIncome, totalExpense, balance, budgets: Budget[], upcomingDebts: Upcoming[] }`; `Budget = { budgetId, categoryId, categoryName, month, year, capAmount, consumedAmount, availableAmount, percentage, alertLevel ('OK'\|'NEAR'\|'EXCEEDED'), exceededAmount }`; `Upcoming = { debtId, counterparty, type ('D'\|'A'), dueDate, pendingAmount }` | 200 | 403 |
| R2 | `GET /reports/expenses-by-category` | `params: { month, year }` (siempre ambos, RN-05) | `{ month, year, totalExpense, categories: [{ categoryId, categoryName, amount, percentage }] }` (mayor gasto primero) | 200 | 400 (`detail` sin `errors`), 403 |
| R3 | `GET /reports/income-vs-expenses` | `params: { year }` | `{ year, months: [{ month, totalIncome, totalExpense, balance }] }` (siempre 12, RN-06) | 200 | 400, 403 |
| R4 | `GET /reports/savings-evolution` | `params: { year }` | `{ year, months: [{ month, contributed, accumulated }] }` (siempre 12) | 200 | 400, 403 |

Mensajes 400 posibles (solo con `curl`, la pantalla no los provoca, CA-25): «El mes debe estar entre 1 y 12.», «El año debe tener 4 dígitos.», «El valor del parámetro 'month' no es válido.». 403: «No tiene permiso para realizar esta acción.».

## 4. Servicios (`services/reportService.js`)

Se borra la línea `eslint-disable-next-line no-unused-vars` y el `TODO` del stub (`conventions.md` → Calidad). Funciones `async`, exports con nombre, sin `try/catch`, devuelven `res.data`; query params con `{ params }` (no concatenados). Concepto de clase: **S16 instancia de Axios + interceptores** (el token lo pone `api`, la página nunca lo toca).

| Función | Endpoint | Devuelve |
|---------|----------|----------|
| `getMonthlySummary()` | `api.get('/reports/monthly-summary')` | resumen del mes en curso |
| `getExpensesByCategory(month, year)` | `api.get('/reports/expenses-by-category', { params: { month, year } })` | distribución |
| `getIncomeVsExpenses(year)` | `api.get('/reports/income-vs-expenses', { params: { year } })` | 12 meses de ingresos/gastos/balance |
| `getSavingsEvolution(year)` | `api.get('/reports/savings-evolution', { params: { year } })` | 12 meses de aporte/acumulado |

Nombres «verbo + recurso» (no es CRUD; `conventions.md` → Servicios). Las páginas lo importan como `import * as reportService from '../../services/reportService';` (igual que `debts`).

## 5. Hooks

No se crean hooks nuevos: no hay lógica con estado repetida (spec §7).

| Hook | Nuevo / existente | Firma | Uso | Concepto de clase |
|------|-------------------|-------|-----|-------------------|
| `useFetch` | existente (`data-display`) | `useFetch(fetcher, deps)` → `{ data, loading, error, reload }` | Inicio: `useFetch(() => reportService.getMonthlySummary(), [])`. Reportes: R2 con `[month, year]`, R3 y R4 con `[year]` | S15 custom hook + `useEffect` con dependencias; S16 tres estados (datos, cargando, error) |
| `useState` | React | `useState(() => currentMonthInBogota().month)` / `…year` | periodo de Reportes (C-18), con valor inicial perezoso | S15 `useState`, estado como foto, inicial perezoso |
| `useNavigate` | `react-router` | `navigate(path)` | clic en una deuda de Inicio | S15 React Router |
| `useTheme` | `@mui/material` | `theme.palette.<color>.main` | color de las series de las gráficas (las gráficas reciben strings de color, no tokens `sx`) | — (proyecto: tema MUI) |

Las tres dependencias distintas son lo que cumple CA-17/CA-18: `useFetch` compara `deps` por contenido, así que al cambiar solo el mes únicamente cambia la clave de R2. `useFetch` es `export default` (`import useFetch from '../../hooks/useFetch'`).

**Reglas de los hooks (S15, guía del profesor):** todo hook (`useFetch`, `useState`, `useNavigate`, `useTheme`) se llama en el nivel superior del componente **antes** de cualquier `return` temprano. En las gráficas, que devuelven `<ErrorAlert />` si hay `error`, `const theme = useTheme()` va en la primera línea, antes del `if (error)`; nunca dentro del `if` ni después del `return`. No se usa `useEffect` en ninguna pieza nueva: los datos derivados (estilo del balance, «Vencida», `isEmpty…`, títulos con el periodo) se calculan en el render, y la única carga es `useFetch`.

## 6. Componentes

**Reutilizables usados** (props reales leídas en `src/components/`)

| Componente | Props que se pasan |
|------------|--------------------|
| `PageHeader` | Inicio: `title="Inicio"`, `subtitle={summary ? \`Resumen de ${MONTH_NAMES[summary.month - 1]} de ${summary.year}\` : undefined}`, `actions` (botón «Ver reportes»). Reportes: `title="Reportes"`, `subtitle="Tus gastos, ingresos y ahorro por periodo"`, `actions={<PeriodSelector … />}` |
| `StatCard` | `label`, `value={<MoneyText … />}`, `icon={TrendingUpIcon}` (el **componente** del icono, no `<TrendingUpIcon />`: `StatCard` lo recibe como `icon: Icon`, igual que en `DebtSummary`), `color` (`'success'`/`'error'`/`'primary'`), `loading` |
| `MoneyText` | `value`, `type` (`'I'` ingresos, `'G'` gastos, `'D'`/`'A'` deudas; para el balance, el tipo según el signo, §11) |
| `ChartCard` (+ `CHART_HEIGHT`) | `title`, `loading`, `empty`, `emptyMessage`, `children` = la gráfica con `height={CHART_HEIGHT}` (o menos si hay texto arriba) |
| `ErrorAlert` | `error`, `onRetry={reload}` (el 403 sale `warning` y sin «Reintentar» por sí solo) |
| `EmptyState` | `message` (vacío de las dos tarjetas de Inicio; la acción «Ver …» ya está en el encabezado de la tarjeta) |

**Nuevos, propios de cada página.** No van a `components/` porque solo los usa este feature (`conventions.md` → Componentes: se sube a `components/` solo lo que usan dos features o más). No se reutiliza `pages/debts/components/UpcomingDebtList` (ver §13).

`pages/dashboard/components/`

| Componente | Props | Qué hace | Concepto de clase |
|------------|-------|----------|-------------------|
| `MonthTotals.jsx` | `summary` (`null` mientras carga), `loading` | Grid de tres `StatCard`: «Ingresos del mes» (`TrendingUpIcon`, `success`, `MoneyText type="I"`), «Gastos del mes» (`TrendingDownIcon`, `error`, `type="G"`), «Balance del mes» (`AccountBalanceIcon`, color y `type` según el signo con `getBalanceStyle(balance)`, función pura del archivo con `if`, sin ternarios anidados) | S14 props de padre a hijo; S15 dato derivado en el render |
| `SummaryListCard.jsx` | `title`, `linkLabel`, `linkTo`, `loading`, `empty`, `emptyMessage`, `children` | `Card` con encabezado (título `h6` + `Button size="small" component={Link}` a la derecha) y cuerpo: cargando → tres `Skeleton` (C-16) con `key` de una constante de módulo (`SKELETON_KEYS = ['a', 'b', 'c']`, nunca el índice); vacío → `<EmptyState message={emptyMessage} />` (`conventions.md` → Diseño: listados vacíos con `EmptyState`, como `ChartCard`); si no, `children`. El cuerpo va en una función componente `SummaryListBody` del mismo archivo (como `ChartCardBody`) para no anidar ternarios. Se usa dos veces (presupuestos y deudas) | S14 composición con `children` y props |
| `BudgetStatusList.jsx` | `budgets` | `Stack` de filas `BudgetStatusRow` (componente del mismo archivo, `key={budget.budgetId}`): `categoryName`, «$ X de $ Y» (`formatMoney(consumedAmount)` de `formatMoney(capAmount)`), `LinearProgress variant="determinate" value={Math.min(Number(percentage), 100)} color={info.color}`, `formatPercent(percentage)`, `Chip` de `getCodeInfo(BUDGET_ALERT_LEVELS, alertLevel)`, y debajo «Excedido por $ X» (`error.main`) si `alertLevel === 'EXCEEDED'`, si no «Disponible: $ X» | S14 listas con `.map` y `key` estable; S15 valor derivado en el render (RN-02: solo presentación) |
| `DueDebtList.jsx` | `debts`, `onSelect(debtId)` | `List` de `DueDebtRow` (mismo archivo, `key={debt.debtId}`): `ListItemButton onClick={() => onSelect(debt.debtId)}`, contraparte, «Vence el {formatDate}», `Chip` de `DEBT_TYPES`, `Chip` «Vencida» (`error`) o «Por vencer» (`warning`) según `debt.dueDate < today`, y `MoneyText value={pendingAmount} type={debt.type}`. `today = todayInBogota()` se calcula una vez en `DueDebtList` y se pasa a la fila | S14 callback hijo → padre (`onSelect`); S15 «no todo necesita un efecto» (vencida/por vencer derivado) |

`pages/reports/components/`

| Componente | Props | Qué hace | Concepto de clase |
|------------|-------|----------|-------------------|
| `PeriodSelector.jsx` | `month`, `year`, `onMonthChange(month)`, `onYearChange(year)` | Dos `TextField select size="small"`: «Mes» con `MONTH_NAMES` (valor 1–12) y «Año» con `yearOptions()` (función pura del archivo: año en curso en Bogotá − 4 … año en curso, C-04). Convierte `event.target.value` con `Number(...)` antes de llamar al callback | S14 callbacks; S15 `useState` vive en la página (estado levantado) |
| `ExpensesByCategoryChart.jsx` | `report`, `month`, `year`, `loading`, `error`, `onRetry` | Con `error` → `ErrorAlert`. Si no, `ChartCard` «Gastos por categoría · {mes} de {año}» con `empty={categories.length === 0}` (`const categories = report?.categories ?? EMPTY_LIST`) y dentro: `Typography` «Total de gastos: {formatMoney(totalExpense)}» + `PieChart` (§6.1) | S16 tres estados; S15 dato derivado |
| `IncomeExpenseChart.jsx` | `report`, `year`, `loading`, `error`, `onRetry` | `ErrorAlert` o `ChartCard` «Ingresos vs. gastos {año}», `empty` si los 12 meses tienen `totalIncome` y `totalExpense` en 0 (C-09), `BarChart` (§6.1) | ídem |
| `SavingsEvolutionChart.jsx` | `report`, `year`, `loading`, `error`, `onRetry` | `ErrorAlert` o `ChartCard` «Evolución del ahorro {año}», `empty` si los 12 `accumulated` son 0 (C-09), `LineChart` con `area` (§6.1) | ídem |

Las funciones `isEmpty…` (`months.every(...)`) son puras y van al inicio de cada archivo de gráfica: cálculo de **presentación** permitido por RN-02 (no es un total).

### 6.1 Gráficas (`@mui/x-charts` 9.18.1, firmas leídas en `node_modules/@mui/x-charts/**/*.d.ts`)

Firmas que se usan (verificadas):

- `SeriesValueFormatter<T> = (value: T, context: { dataIndex: number }) => string | null` (`models/seriesType/common.d.ts`). Para pie, `value` es el `PieValueType` (`{ id, value, label, color }`); para barras y líneas, `number | null` (`formatMoney` ya trata `null` como 0).
- Pie: el `dataIndex` que recibe su `valueFormatter` es el índice **original** del arreglo `data` (revisado en el código: `PieChart/seriesConfig/seriesProcessor.js` lo llama con `{ dataIndex: index }` y `PieChart/seriesConfig/tooltip.js` con `identifier.dataIndex`), así que `categories[dataIndex]` es la categoría correcta aunque hubiera ordenamiento.
- Eje: `valueFormatter?: (value, context: AxisValueFormatterContext) => string`, con `context.location` `'tick' | 'tooltip' | 'legend' | 'zoom-slider-tooltip'` (`models/axis.d.ts`). **No** trae `dataIndex`: el balance del tooltip se busca por el valor del eje (el número de mes).
- Encabezado del tooltip (C-07), revisado en el código: el tooltip por eje (el de `BarChart` y `LineChart` por defecto) llama `axis.valueFormatter(axis.data[dataIndex], { location: 'tooltip', scale })` (`ChartsTooltip/useAxesTooltip.js`, `defaultAxisTooltipConfig`) y `ChartsAxisTooltipContent.js` pinta ese texto (`axisFormattedValue`) como encabezado de la tabla del tooltip. Las marcas del eje usan `location: 'tick'`. Por eso con un solo `valueFormatter` del eje x se obtiene «oct» en el eje y «oct · Balance: -$ 134.000» en el encabezado, sin tooltip personalizado.
- `PieSeriesType`: `data: PieValueType[]`, `innerRadius` (`number | string`, admite `'50%'`), `outerRadius`, `paddingAngle`, `cornerRadius`, `highlightScope` (`{ highlight: 'none'|'item'|'series', fade: 'none'|'series'|'global' }`), `sortingValues` (por defecto `'none'`) (`models/seriesType/pie.d.ts`). `PieChartProps`: `series`, `height`, `hideLegend`.
- `LineSeriesType`: `area?: boolean`, `showMark?`, `curve?`, `label`, `color`, `valueFormatter` (`models/seriesType/line.d.ts`). `lineClasses` se exporta desde `@mui/x-charts/LineChart` (`LineChart/index.d.ts`); `lineClasses.area` = `'MuiLineChart-area'` y es la clase del `<path>` del área (`AreaElement.js`), que se pinta con `fill` = color pleno de la serie y `opacity` 1 (`AnimatedArea.js`), sin `fill-opacity`: por eso el `fillOpacity` de `sx` sí aplica.
- `BarChartProps` / `LineChartProps`: `series`, `xAxis`, `yAxis` (`width?: number | 'auto'`), `height`, `hideLegend`, `sx`. Eje x con `scaleType: 'band'` (barras) o `'point'` (líneas) y `data`.

Imports por subcarpeta, como en `DemoChartSection`: `import { PieChart } from '@mui/x-charts/PieChart';`, `{ BarChart } from '@mui/x-charts/BarChart'`, `{ LineChart, lineClasses } from '@mui/x-charts/LineChart'`.

**Distribución (R2, C-06):**

```jsx
const PIE_HEIGHT = CHART_HEIGHT - 32; // constante de módulo: deja sitio al «Total de gastos»
const EMPTY_LIST = []; // de módulo, como en DebtSummary
// …dentro del componente:
const categories = report?.categories ?? EMPTY_LIST;
<PieChart
  height={PIE_HEIGHT}
  series={[{
    innerRadius: '50%', paddingAngle: 1, cornerRadius: 4,
    highlightScope: { fade: 'global', highlight: 'item' },
    data: categories.map((c) => ({ id: c.categoryId, value: Number(c.amount), label: c.categoryName })),
    valueFormatter: (item, { dataIndex }) =>
      `${formatMoney(item.value)} (${formatPercent(categories[dataIndex].percentage)})`,
  }]}
/>
```

Colores de las porciones: `colors` del `PieChart` con 18 colores de `theme.palette` (`main`, `dark` y `light` de `primary`, `secondary`, `info`, `warning`, `success`, `error`, con los de significado al final; cambiado en el control final). El orden es el del backend (`sortingValues` por defecto `'none'`, CA-20). El porcentaje se muestra tal cual (CA-26).

**Ingresos vs. gastos (R3, C-07, C-10):**

```jsx
const theme = useTheme(); // primera línea del componente, antes del `if (error) return <ErrorAlert …/>`
const months = report?.months ?? EMPTY_LIST;
const monthNumbers = months.map((m) => m.month);
<BarChart
  height={CHART_HEIGHT}
  xAxis={[{ scaleType: 'band', data: monthNumbers, valueFormatter: (month, context) =>
    (context.location === 'tooltip' ? tooltipTitle(months, month) : shortMonth(month)) }]}
  yAxis={[{ width: 64, valueFormatter: (v) => formatCompactMoney(v) }]}
  series={[
    { data: months.map((m) => Number(m.totalIncome)), label: 'Ingresos', color: theme.palette.success.main, valueFormatter: (v) => formatMoney(v) },
    { data: months.map((m) => Number(m.totalExpense)), label: 'Gastos', color: theme.palette.error.main, valueFormatter: (v) => formatMoney(v) },
  ]}
/>
```

`shortMonth(month)` (de `utils/format.js`: «ene» … «dic»; «septiembre» → «sep») y `tooltipTitle(months, month)`, función pura de módulo en `IncomeExpenseChart.jsx`:

```js
function tooltipTitle(months, month) {
  const entry = months.find((m) => m.month === month);
  return `${shortMonth(month)} · Balance: ${formatMoney(entry?.balance)}`;
}
```

Se busca por `month` (no por posición) para no depender del orden del arreglo. Resultado esperado del encabezado: «oct · Balance: -$ 134.000» (`formatMoney(-134000)` → «-$ 134.000», probado con Node).

**Evolución del ahorro (R4, C-08, C-10):**

```jsx
<LineChart
  height={CHART_HEIGHT}
  hideLegend
  xAxis={[{ scaleType: 'point', data: monthNumbers, valueFormatter: (month) => shortMonth(month) }]}
  yAxis={[{ width: 64, valueFormatter: (v) => formatCompactMoney(v) }]}
  series={[{
    data: months.map((m) => Number(m.accumulated)), label: 'Ahorro acumulado', area: true,
    color: theme.palette.primary.main,
    valueFormatter: (v, { dataIndex }) =>
      `${formatMoney(v)} (aporte del mes: ${formatMoney(months[dataIndex].contributed)})`,
  }]}
  sx={{ [`& .${lineClasses.area}`]: { fillOpacity: 0.2 } }}
/>
```

`SavingsEvolutionChart` también llama `const theme = useTheme()` en su primera línea y usa `const months = report?.months ?? EMPTY_LIST` y `monthNumbers` como arriba. `shortMonth(month)` lo usan las dos gráficas de series y es una función pura de formato, así que vive en `utils/format.js` (S14: `utils/` = funciones puras; `conventions.md`: `pages/<feature>/components/` es solo para componentes). `tooltipTitle` solo lo usa `IncomeExpenseChart` y queda en su archivo. El `fillOpacity` en `sx` es necesario porque el área se pinta con el color pleno de la serie (`AnimatedArea.js`), y no es un color suelto: es una opacidad sobre el token `primary`.

### 6.2 Utilidades y constantes nuevas (piezas de C)

`utils/format.js` (funciones puras, mismo `LOCALE = 'es-CO'`; probado con Node el 2026-11-29):

| Export | Firma | Resultado | Spec |
|--------|-------|-----------|------|
| `formatCompactMoney` | `(value, currency = 'COP') => string` — `Intl.NumberFormat(LOCALE, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 })`, `null` como 0 | `0` → «$ 0», `134000` → «$134 k», `1500000` → «$1,5 M» | C-10, RN-09 |
| `formatPercent` | `(value) => string` — `Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 })` + `' %'` | `73.88` → «73,88 %», `82.5` → «82,5 %», `100` → «100 %», `125` → «125 %» | RN-15 |
| `MONTH_NAMES` | `['enero', …, 'diciembre']` (constante del módulo, exportada) | subtítulo de Inicio, selector «Mes» | CA-01, CA-16 |
| `shortMonth` | `(month) => MONTH_NAMES[month - 1].slice(0, 3)` (mes 1–12) | `9` → «sep», `10` → «oct» (ejes y encabezado del tooltip de R3 y R4) | RN-06, CA-27, CA-31 |

`constants/domainCodes.js`:

```js
export const BUDGET_ALERT_LEVELS = {
  OK: { label: 'En rango', color: 'success' },
  NEAR: { label: 'Cerca del tope', color: 'warning' },
  EXCEEDED: { label: 'Excedido', color: 'error' },
};
```

**En el mismo commit** (C-13; regla de `conventions.md`: «se actualiza esta tabla y `domainCodes.js` en el mismo commit»): fila nueva en la tabla de códigos de `conventions.md` — `BudgetExecution.alertLevel` | `OK` En rango · `NEAR` Cerca del tope · `EXCEEDED` Excedido — y en el párrafo de colores: «en rango → `success`; cerca del tope → `warning`; excedido → `error`». También se agrega el criterio al comentario de encabezado de `domainCodes.js`.

## 7. Estado y flujo de datos

| Página / componente | Carga (`useFetch`) y dependencias | Estado local | Después de cada acción |
|---------------------|-----------------------------------|--------------|------------------------|
| `DashboardPage` | `reportService.getMonthlySummary()`, `[]` (se pide de nuevo al montar la página: volver a `/` o recargar actualiza los datos, CA-04, CA-10) | ninguno | Clic en deuda → `navigate(`/debts/${id}`)`. «Reintentar» → `reload()`. No hay escrituras. |
| `ReportsPage` | R2 `reportService.getExpensesByCategory(month, year)`, `[month, year]` · R3 `reportService.getIncomeVsExpenses(year)`, `[year]` · R4 `reportService.getSavingsEvolution(year)`, `[year]` | `month`, `year` (`useState` con inicial perezoso desde `currentMonthInBogota()`, C-05, C-18) | Cambiar mes → `setMonth` → solo cambia la clave de R2 (CA-17). Cambiar año → `setYear` → cambian R2, R3 y R4 (CA-18). «Reintentar» de una gráfica → su propio `reload()` (RN-11). |

Fragmento de `ReportsPage` (forma de la clase: estado arriba, datos con el hook, hijos presentacionales):

```jsx
const [month, setMonth] = useState(() => currentMonthInBogota().month);
const [year, setYear] = useState(() => currentMonthInBogota().year);
const expenses = useFetch(() => reportService.getExpensesByCategory(month, year), [month, year]);
const incomeVsExpenses = useFetch(() => reportService.getIncomeVsExpenses(year), [year]);
const savings = useFetch(() => reportService.getSavingsEvolution(year), [year]);
// <ExpensesByCategoryChart report={expenses.data} loading={expenses.loading} error={expenses.error} onRetry={expenses.reload} month={month} year={year} />
```

Fragmento de `DashboardPage`:

```jsx
const navigate = useNavigate();
const { data: summary, loading, error, reload } = useFetch(() => reportService.getMonthlySummary(), []);
// error → <ErrorAlert error={error} onRetry={reload} /> en lugar de MonthTotals y las dos tarjetas (CA-06)
// si no → <MonthTotals summary={summary} loading={loading} /> + dos SummaryListCard
```

`summary?.budgets ?? EMPTY_LIST` y `summary?.upcomingDebts ?? EMPTY_LIST` con `const EMPTY_LIST = []` de módulo (igual que `DebtSummary`; evita un arreglo nuevo en cada render).

Mientras `useFetch` recarga, `data` conserva el valor anterior: los títulos de las tarjetas usan `month`/`year` de los selectores (no los de `report`) para que el periodo mostrado coincida con los selectores durante la carga (CA-19).

## 8. Formularios

No hay formularios ni escrituras (spec §2: solo `FINANCE_READ`). Los dos selectores de periodo son controles controlados sin validación: solo ofrecen valores válidos (RN-14).

| Control (`name`) | Input | Inicial | Opciones | Al cambiar |
|------------------|-------|---------|----------|------------|
| `month` | `TextField select size="small" label="Mes"` | `currentMonthInBogota().month` | `MONTH_NAMES.map((name, i) => <MenuItem key={name} value={i + 1}>…)` (nombre con mayúscula inicial en la etiqueta: `name[0].toUpperCase() + name.slice(1)` → «Octubre») | `onMonthChange(Number(e.target.value))` |
| `year` | `TextField select size="small" label="Año"` | `currentMonthInBogota().year` | `yearOptions()` → `[año − 4, …, año]` (2022–2026) | `onYearChange(Number(e.target.value))` |

## 9. Errores y estados

Según `architecture.md` → Manejo de errores (carga de página = `ErrorAlert`, nunca notificación).

| Acción / carga | Código | Cómo se ve |
|----------------|--------|------------|
| Resumen (R1) | cargando | Los tres `StatCard` con `loading` (`Skeleton` en el valor) y las dos tarjetas con su título y tres `Skeleton` (CA-05, C-16); subtítulo del encabezado vacío hasta que llega |
| Resumen | 500 / red | `ErrorAlert` con «Reintentar» (`reload`) en lugar de indicadores y tarjetas; el encabezado sigue visible (CA-06) |
| Resumen | 403 | `ErrorAlert` `warning` sin «Reintentar» (CA-06, CA-37) |
| Resumen | `budgets` vacío | «No tienes presupuestos para este mes.» + «Ver presupuestos» (CA-09) |
| Resumen | `upcomingDebts` vacío | «No tienes deudas vencidas ni por vencer en los próximos 30 días.» + «Ver deudas» (CA-15) |
| Cada gráfica (R2/R3/R4) | cargando | `ChartCard loading` (`CircularProgress`) (CA-24, CA-30, CA-36) |
| R2 | vacío (`categories` vacío) | `ChartCard` con «No registraste gastos en este mes.» (CA-23) |
| R3 | vacío (12 meses en 0) | «No hay movimientos en {año}.» (CA-29) |
| R4 | vacío (12 acumulados en 0) | «Aún no tienes aportes a planes de ahorro en {año}.» (CA-35) |
| Cada gráfica | 400 | `ErrorAlert` con el `detail` (+ «Reintentar»), **en lugar de esa tarjeta**; las otras dos siguen (CA-25, RN-11) — solo verificable con `curl` |
| Cada gráfica | 403 | `ErrorAlert` `warning` sin «Reintentar» (CA-30, CA-37) |
| Cada gráfica | 500 / red | `ErrorAlert` con «Reintentar» que recarga solo esa (CA-24, CA-30, CA-36) |
| Cualquiera | 401 | `axiosClient` → `/login?expired=1`; la página no lo maneja (CA-38) |

No hay 404 (no hay ids en las rutas, RN-01) ni 409.

## 10. Permisos en la interfaz

| Elemento | Condición |
|----------|-----------|
| Acceso a `/` y `/reports` | `ProtectedRoute permissions={[FINANCE_READ]}` (ya existe); sin el permiso → `/forbidden` (CA-37) |
| Ítems «Inicio» y «Reportes» del menú | `permission: FINANCE_READ` en `navItems.js` (ya existe) |
| Botones de escritura | No hay: no se usa `hasPermission(…FINANCE_WRITE)` (RN-13). Los enlaces «Ver …» van a rutas del mismo bloque `FINANCE_READ`. |

Concepto de clase: **S16 guardas de ruta** (la UI oculta, el backend decide: si igual llega la petición, el 403 se muestra con `ErrorAlert`).

## 11. Diseño

- **`/` (Inicio):** `PageHeader` «Inicio», subtítulo «Resumen de noviembre de 2026» (de `summary.month`/`year`, nunca del reloj, CA-01), acción `Button variant="outlined"` «Ver reportes» con `AssessmentIcon`. Debajo, grid de tres columnas (`gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }`, `gap: 2`, `mb: 3`) con los `StatCard`; luego grid de dos columnas (`{ xs: '1fr', md: '1fr 1fr' }`) con «Presupuestos del mes» y «Deudas por vencer». Mismo patrón `display: grid` que `DebtSummary`.
- **Fila de presupuesto:** nombre (`subtitle2`) y chip de nivel a la derecha; barra `LinearProgress` (`height: 8`, `borderRadius: 1`) con el color del nivel; debajo, «$ 35.000 de $ 400.000 · 8,75 %» (`body2`, `text.secondary`) y «Disponible: $ 365.000» o «Excedido por $ X» (`error.main`).
- **Fila de deuda:** `ListItemButton` con contraparte (primario) y «Vence el 15 de oct de 2026» (secundario); a la derecha chips de tipo y de vencimiento y `MoneyText` del pendiente con color del tipo.
- **`/reports`:** `PageHeader` «Reportes», subtítulo «Tus gastos, ingresos y ahorro por periodo», `PeriodSelector` en `actions` (fila de dos selectores, `minWidth: 140`). Debajo, grid `{ xs: '1fr', lg: '1fr 1fr' }`: distribución y barras lado a lado en escritorio; evolución del ahorro debajo ocupando las dos columnas (`gridColumn: { lg: '1 / -1' }`). Cada `ErrorAlert` ocupa la celda de su gráfica.
- **Color (RN-08, `conventions.md`):** ingresos `success`; gastos `error`; balance `success` (> 0) · `error` (< 0) · neutro (= 0: `MoneyText` sin `type`, icono `primary`) (C-11); niveles `OK` `success`, `NEAR` `warning`, `EXCEEDED` `error`; «Yo debo» `error`, «Me deben» `success`; «Vencida» `error`, «Por vencer» `warning`; serie de ahorro `primary`. Solo tokens del tema (`theme.palette.*.main` para las series; `sx` con tokens en el resto). Ningún código crudo en pantalla.
- **Iconos:** `TrendingUpIcon` (ingresos), `TrendingDownIcon` (gastos), `AccountBalanceIcon` (balance), `AssessmentIcon` («Ver reportes»).
- **Textos:** títulos «Presupuestos del mes», «Deudas por vencer», «Gastos por categoría · octubre de 2026», «Ingresos vs. gastos 2026», «Evolución del ahorro 2026»; enlaces «Ver presupuestos», «Ver deudas», «Ver reportes»; vacíos de §9. Sin mensajes de éxito (no hay acciones).
- **Accesibilidad:** cada `TextField select` con `label`; filas de deuda navegables con teclado (`ListItemButton`); el foco y el hover los da MUI.

## 12. Verificación manual

Backend en `dev` con la base recién iniciada; frontend en `http://localhost:5173`. Hoy es 29/11/2026 (en la sustentación, 01/12/2026: el «mes en curso» cambia a diciembre). Datos de `data.sql` usados:

- **Laura** (`laura.perez`): gastos de octubre de 2026 = Gimnasio y Deporte $ 99.000 + Alimentación $ 35.000 (total $ 134.000); septiembre de 2026 = Transporte $ 10.000 (cuenta archivada); presupuestos de octubre (Alimentación $ 400.000, Gimnasio $ 120.000); aporte de $ 200.000 en octubre; deuda 1 «Carlos Ruiz» (`D`, vence 15/10/2026, pendiente $ 50.000). Cuentas propias: 1 «Bolsillo Efectivo», 2 «Nequi Personal».
- **Mateo** (`mateo.rios`): sin gastos; aporte de $ 150.000 en octubre; deuda 2 «Andrés López» (`A`, vence 30/10/2026, $ 150.000).
- **ADMIN** (`admin.sistema`): nada. **`sin.permisos`**: sin `FINANCE_READ`.

Comprobación previa del contrato con `curl` (Git Bash, solo `GET`), antes del recorrido:

```bash
cd /tmp; B=http://localhost:8080/finanzas-personales/rest
login() { curl -s -m 30 -o "l_$1.json" -X POST "$B/public/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$1@icesi.edu.co\",\"password\":\"password123\"}"; grep -o '"accessToken":"[^"]*"' "l_$1.json" | cut -d'"' -f4; }
T=$(login laura.perez)
curl -s -m 15 -o r1.json -H "Authorization: Bearer $T" "$B/reports/monthly-summary"; cat r1.json
curl -s -m 15 -o r2.json -H "Authorization: Bearer $T" "$B/reports/expenses-by-category?month=10&year=2026"; cat r2.json
curl -s -m 15 -o r3.json -H "Authorization: Bearer $T" "$B/reports/income-vs-expenses?year=2026"; cat r3.json
curl -s -m 15 -o r4.json -H "Authorization: Bearer $T" "$B/reports/savings-evolution?year=2026"; cat r4.json
curl -s -m 15 -o e.json -w '%{http_code}\n' -H "Authorization: Bearer $T" "$B/reports/expenses-by-category?month=13&year=2026"; cat e.json   # 400 CA-25
curl -s -m 15 -o e.json -w '%{http_code}\n' -H "Authorization: Bearer $(login sin.permisos)" "$B/reports/monthly-summary"; cat e.json   # 403 CA-37
```

Resultados esperados (verificados el 2026-11-29): R1 de Laura `{"month":11,"year":2026,"totalIncome":0.00,…,"budgets":[],"upcomingDebts":[{"debtId":1,"counterparty":"Carlos Ruiz","type":"D","dueDate":"2026-10-15","pendingAmount":50000.00}]}`; R2 octubre total 134000.00 con 73.88 / 26.12; Mateo R1 con «Andrés López»; ADMIN R1 con listas vacías y R2 octubre vacío.

Recorrido en el navegador (pendiente para la persona, ⏳):

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `laura.perez` | Iniciar sesión → `/` | Encabezado «Inicio», «Resumen de noviembre de 2026» (diciembre el día de la sustentación) y «Ver reportes»; «Ingresos del mes» «$ 0» (verde), «Gastos del mes» «$ 0» (rojo), «Balance del mes» «$ 0» (neutro) | CA-01, CA-02, CA-03 |
| 2 | `laura.perez` | Mirar las tarjetas | «Presupuestos del mes»: «No tienes presupuestos para este mes.» y «Ver presupuestos». «Deudas por vencer»: una fila «Carlos Ruiz», «Yo debo» rojo, «Vence el 15 de oct de 2026», «Vencida» rojo, «$ 50.000» rojo; no aparece Andrés López | CA-09, CA-11, CA-13 |
| 3 | `laura.perez` | Clic en Carlos Ruiz; volver; «Ver deudas»; volver; «Ver presupuestos»; volver | `/debts/1` con el detalle; `/debts`; `/budgets` (stub de B) | CA-12, C-02 |
| 4 | `laura.perez` | DevTools → Red «Slow 3G» y recargar `/` | `Skeleton` en los tres valores y tres filas `Skeleton` en cada tarjeta | CA-05 |
| 5 | `laura.perez` | Apagar el backend (o bloquear la petición en DevTools) y recargar; luego «Reintentar» con el backend arriba | `ErrorAlert` «No se pudo conectar con el servidor.» con «Reintentar» en lugar de indicadores y tarjetas; al reintentar vuelve todo | CA-06 |
| 6 | `laura.perez` | (Opcional, guion C-15) Con `curl` o Swagger: `POST /transactions` `{ "financialAccountId": 1, "categoryId": 1, "amount": 20000, "date": "<hoy>", "description": "Demo" }` y `POST /budgets` `{ "categoryId": 1, "month": <mes en curso>, "year": 2026, "capAmount": 25000 }`; recargar `/` | «Gastos del mes» «$ 20.000», «Balance del mes» «-$ 20.000» (rojo); fila «Alimentación» «$ 20.000 de $ 25.000 · 80 %», «Cerca del tope» (`warning`), «Disponible: $ 5.000». **Al terminar, borrar ambos** (`DELETE /transactions/{id}`, `DELETE /budgets/{id}`) | CA-02, CA-04, CA-07, CA-08, CA-10 |
| 7 | `laura.perez` | «Ver reportes» | `/reports`: «Reportes», selectores «Mes» = mes en curso, «Año» = 2026, opciones de año 2022–2026; R2 vacío «No registraste gastos en este mes.»; barras de septiembre y octubre; línea del ahorro | CA-16, CA-23 |
| 8 | `laura.perez` | Elegir «Octubre» (pestaña Red abierta) | Solo una petición nueva (`expenses-by-category?month=10&year=2026`); «Gastos por categoría · octubre de 2026», «Total de gastos: $ 134.000», dona con «Gimnasio y Deporte» y «Alimentación»; tooltip «$ 99.000 (73,88 %)» y «$ 35.000 (26,12 %)» | CA-17, CA-19, CA-20, CA-21, CA-26 |
| 9 | `laura.perez` | Elegir «Septiembre» | Una sola porción «Transporte» «$ 10.000 (100 %)» | CA-22 |
| 10 | `laura.perez` | Mirar «Ingresos vs. gastos 2026»; pasar el mouse por octubre | Barras rojas solo en sep ($ 10.000) y oct ($ 134.000), sin barras verdes; eje «$134 k»; tooltip «oct · Balance: -$ 134.000», «Gastos $ 134.000», «Ingresos $ 0» | CA-27, CA-28 |
| 11 | `laura.perez` | Mirar «Evolución del ahorro 2026»; tooltip en oct y dic | Línea en $ 0 de ene a sep y $ 200.000 de oct a dic con área; oct «$ 200.000 (aporte del mes: $ 200.000)», dic «$ 200.000 (aporte del mes: $ 0)» | CA-31, CA-32, CA-33 |
| 12 | `laura.perez` | Elegir Año 2025 (Red abierta) | Tres peticiones nuevas; R2 y R3 vacíos («No hay movimientos en 2025.»); R4 «Aún no tienes aportes a planes de ahorro en 2025.» | CA-18, CA-29, CA-35 |
| 13 | `laura.perez` | «Slow 3G» y cambiar de año; luego backend apagado y cambiar de año; «Reintentar» en una sola tarjeta | Indicador de carga en cada `ChartCard`; tres `ErrorAlert` independientes; «Reintentar» recarga solo esa | CA-24, CA-30, CA-36, RN-11 |
| 14 | `laura.perez` | Salir a `/` y volver a `/reports` | Los selectores arrancan otra vez en el mes en curso | CA-16, C-18 |
| 15 | `mateo.rios` | Abrir `/` | Totales en $ 0; «Andrés López», «Me deben» verde, «Vence el 30 de oct de 2026», «Vencida», «$ 150.000» verde; no ve a Carlos Ruiz | CA-14 |
| 16 | `mateo.rios` | `/reports` con «Octubre» de 2026 | R2 vacío; R3 vacío («No hay movimientos en 2026.»); R4 $ 150.000 desde octubre (no $ 350.000) | CA-23, CA-29, CA-34 |
| 17 | `admin.sistema` | Abrir `/` y `/reports` con «Octubre» de 2026 | Todo en $ 0; presupuestos vacío; «No tienes deudas vencidas ni por vencer en los próximos 30 días.»; las tres gráficas en estado vacío | CA-15, CA-39 |
| 18 | `sin.permisos` | Iniciar sesión; abrir `/` y `/reports` a mano | Va a `/profile` tras el login; `/` y `/reports` → `/forbidden`; sin «Inicio» ni «Reportes» en el menú | CA-37 |
| 19 | `laura.perez` | En `/reports`, borrar el token en DevTools y cambiar de año | Va a `/login?expired=1` | CA-38 |
| 20 | — | Revisar a 375 px de ancho | Indicadores, tarjetas y gráficas en una columna, selectores bajo el título; sin scroll horizontal | Req. 8 |

CA-25 (400) se cubre solo con el `curl` de arriba.

**Limpieza del paso 6 (obligatoria, también si algo falla a mitad):** guardar el `id` de cada respuesta del `POST` (`-o tx.json` / `-o bu.json`); al terminar —o en cuanto un paso falle— borrar **todo** lo que sí se creó: `DELETE /transactions/{id}` y `DELETE /budgets/{id}` (cada uno responde 204). Luego comprobar con `curl` que R1 de Laura vuelve a `totalExpense` 0.00, `balance` 0.00 y `budgets: []`, y que `GET /reports/expenses-by-category` del mes en curso vuelve a vacío. Los ids autoincrementales avanzan (no se pueden revertir), pero ningún dato semilla cambia: el saldo de la cuenta se calcula a partir de los movimientos, así que borrar el gasto lo deja como estaba. Anotar los ids creados y borrados en el informe.

## 13. Riesgos y decisiones

- **Inicio siempre en el mes en curso (C-15, RN-03).** Con la semilla, Inicio sale en $ 0 y sin presupuestos el día de la sustentación. No se calcula nada en el cliente ni se inventa un endpoint; el guion de demo es el de C-15 y el paso 6 de §12.
- **Tres `useFetch` en `ReportsPage` y gráficas presentacionales** (reciben `report`, `loading`, `error`, `onRetry`). Se descartó que cada gráfica hiciera su propia carga (como `DebtPaymentsSection`): la página es la que orquesta datos según `conventions.md` y así el efecto de cambiar mes o año se lee en un solo sitio (CA-17/CA-18). La página queda cerca de 70 líneas.
- **Componente `SummaryListCard` compartido por las dos tarjetas de Inicio** (título, enlace, `Skeleton`, vacío). Se queda en `pages/dashboard/components/`: lo usa un solo feature.
- **No se reutiliza `pages/debts/components/UpcomingDebtList`.** Le faltan el chip «Vencida/Por vencer» y la forma de tarjeta con enlace; importarlo desde otra carpeta de páginas rompe `conventions.md` y moverlo a `components/` obliga a cambiar `debts` (ya aprobado) para un uso que no comparte la misma forma. `DueDebtList` repite unas 15 líneas de fila: costo aceptado. **Decidido por el agente (recomendación) — revisar.**
- **`MONTH_NAMES` en `utils/format.js`** (además de los dos formateadores de C-10 y RN-15). Lo usan Inicio (subtítulo) y Reportes (selector y ejes); `Intl` con `month: 'short'` da «oct.» con punto, que no coincide con la spec («ene … dic»). Se descartó `constants/` (es solo para códigos del dominio, `architecture.md`). **Decidido por el agente (recomendación) — revisar.**
- **`shortMonth` en `utils/format.js`** (corregido por el agente controlador): el borrador lo ponía en `pages/reports/components/reportFormat.js`, pero esa carpeta es solo para componentes (`conventions.md` → Archivos y nombres) y las funciones puras van en `utils/` (guía del profesor, S14). Además así T08 y T09 dejan de depender entre sí. **Decidido por el agente (recomendación) — revisar.**
- **Vacío de las tarjetas de Inicio con `EmptyState`** (corregido por el agente controlador; el borrador usaba un `Typography` suelto): mismo componente que usa `ChartCard` y que pide `conventions.md` para listados vacíos.
- **El periodo va en el título de la gráfica de distribución** («Gastos por categoría · octubre de 2026») y el año en las otras dos, tomados de los selectores, para cumplir CA-19 sin un texto extra. **Decidido por el agente (recomendación) — revisar.**
- **Balance en el encabezado del tooltip** con el `valueFormatter` del eje x y `location === 'tooltip'` (C-07). Como el contexto del eje no trae `dataIndex`, el eje usa el número de mes como dato y se lee `months[month - 1]` (RN-06 garantiza 12 meses en orden). Riesgo: si MUI X cambia el texto del encabezado del tooltip en una versión futura; la versión está fijada por `package-lock.json`.
- **Color del balance con `MoneyText type`** (`'I'` si > 0, `'G'` si < 0, sin tipo si 0): reutiliza los colores de `MoneyText` sin agregarle una prop `color`. Se descartó extender `MoneyText` (pieza de C ya aprobada) por un solo uso.
- **Paleta de la dona (actualizado en el control final):** se pasa `colors` con 18 colores del tema (`main`, `dark` y `light` de `primary`, `secondary`, `info`, `warning`, `success`, `error`, en ese orden: los semánticos al final), para cumplir «solo colores del tema». Decisión original, que se reemplazó: la de MUI X Charts por defecto (las categorías son variables y no tienen color semántico). No hay ningún color escrito en el código (la regla de `conventions.md` prohíbe hex/`rgb()` fuera de `theme.js`), pero esos colores no son tokens de `theme.js`. Se descartó pasar `colors` con `success`/`error`/`warning` del tema porque esos colores ya significan ingreso, gasto y aviso, y en una dona de gastos confundirían. Riesgo menor para el requisito 8: si se pide «solo colores del tema», la alternativa es `colors={[theme.palette.primary.main, theme.palette.secondary.main, …]}` sin los semánticos. **Decidido por el agente (recomendación) — revisar.** El área del ahorro usa `fillOpacity: 0.2` en `sx` porque el área se pinta con el color pleno de la serie.
- **`LinearProgress color={info.color}`:** `LinearProgress` no acepta `'default'` (el color de respaldo de `getCodeInfo` para un código desconocido). El contrato solo manda `OK`/`NEAR`/`EXCEEDED`, así que no pasa; no se agrega una rama extra por un caso que el backend no produce.
- **`Math.min(percentage, 100)` en la barra** de presupuesto: es presentación (la barra no puede pasar de 100), el texto muestra el porcentaje real (CA-07, RN-02).
- **Límites de ESLint:** ningún archivo nuevo pasa de ~110 líneas; las filas (`BudgetStatusRow`, `DueDebtRow`) y el cuerpo de `SummaryListCard` van en funciones componentes del mismo archivo (definidas fuera del componente padre) para mantener `complexity ≤ 10` y no anidar ternarios.
- **Dependencias de B:** «Ver presupuestos» lleva al stub de `budgets`; CA-04 y CA-10 se preparan con `curl`/Swagger mientras `transactions` y `budgets` sean stubs. Avisar a B que reutilice `BUDGET_ALERT_LEVELS`.
- **Rama:** `feature/front-dashboard-reports` todavía tiene la ruta temporal `/data-display-demo` (se borra en `data-display` T08); no se toca aquí.
- **Sin cambios al backend.** Propuesta fuera de alcance: que R1 acepte `month`/`year` (spec §10, C-15).
