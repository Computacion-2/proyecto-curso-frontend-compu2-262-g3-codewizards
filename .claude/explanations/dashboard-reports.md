# Explicación para la sustentación: `dashboard-reports`

> Documento de estudio. Cuenta **qué** se hizo en el feature `dashboard-reports` (Persona C), **cómo**, **por qué** y qué hace cada parte del código, ligado a los conceptos de clase S14, S15 y S16 (`.claude/memory/professor-s14-s16.md`).
> Fecha: 2026-11-29 · Rama: `feature/front-dashboard-reports` · Sustentación: martes 2026-12-01.

---

## 1. La idea en una frase

La persona abre **Inicio** y ve cómo va su mes (ingresos, gastos, balance, presupuestos y deudas que vencen); en **Reportes** elige un mes y un año y ve tres gráficas. **El backend calcula todos los números** (totales, porcentajes, balance, acumulado, nivel de alerta); el frontend **solo los presenta** (RN-02).

| Ruta | Página | Qué tiene | Endpoints |
|------|--------|-----------|-----------|
| `/` | `DashboardPage` | Tres indicadores del mes, tarjeta «Presupuestos del mes», tarjeta «Deudas por vencer», botón «Ver reportes» | R1 `GET /reports/monthly-summary` (una sola petición) |
| `/reports` | `ReportsPage` | Selector de mes y año, dona de gastos por categoría, barras de ingresos vs. gastos, línea de evolución del ahorro | R2 `GET /reports/expenses-by-category?month=&year=`, R3 `GET /reports/income-vs-expenses?year=`, R4 `GET /reports/savings-evolution?year=` |

Los «cuatro reportes» del backlog son R1 a R4: R1 vive en Inicio y R2 a R4 en Reportes.

**Rúbrica que toca:**

| # | Requisito | Qué aporta este feature |
|---|-----------|-------------------------|
| 2 | Páginas | Dos páginas completas con 8 componentes propios |
| 3 | Hooks | `useState` (con valor inicial perezoso), `useFetch` (×4), `useNavigate`, `useTheme` |
| 6 | Axios + JWT | `reportService` con 4 funciones; el token lo pone el interceptor |
| 7 | Rutas protegidas | `/` y `/reports` exigen `FINANCE_READ`; el 403 se muestra como advertencia |
| 8 | Diseño | Gráficas en `ChartCard`, colores con significado del tema, `Skeleton`, estados vacíos, todo botón con acción |

---

## 2. Qué se hizo (flujo SDD)

| Paso | Archivo | Resultado |
|------|---------|-----------|
| Specify | `.claude/specs/dashboard-reports.md` | 8 historias, 39 criterios, 15 reglas; contrato sacado del código real del backend y probado con `curl` |
| Clarify | misma spec, §10 | 18 decisiones (C-01 a C-18), tomadas por el agente con la opción recomendada: **revísalas** |
| Plan | `.claude/plan/dashboard-reports.md` | Componentes, firmas de MUI X Charts 9.18.1, errores y 20 pasos de verificación |
| Tasks | `.claude/tasks/dashboard-reports.md` | T01 a T10 |
| Implement | `src/…` + `dashboard-reports-report.md` | T01 a T09 con lint, build y commit cada una; T10 verificada por código (falta el recorrido en navegador) |

Archivos del feature:

```
src/services/reportService.js                         R1–R4 (T01)
src/utils/format.js                                   + formatCompactMoney, formatPercent, MONTH_NAMES, shortMonth (T02)
src/constants/domainCodes.js                          + BUDGET_ALERT_LEVELS (T03)
src/pages/dashboard/DashboardPage.jsx                 Inicio (T04–T06)
src/pages/dashboard/components/MonthTotals.jsx        tres StatCard (T04)
src/pages/dashboard/components/SummaryListCard.jsx    tarjeta con título, enlace y tres estados (T05)
src/pages/dashboard/components/BudgetStatusList.jsx   filas de presupuesto (T05)
src/pages/dashboard/components/DueDebtList.jsx        filas de deuda (T06)
src/pages/reports/ReportsPage.jsx                     Reportes (T07–T09)
src/pages/reports/components/PeriodSelector.jsx       selectores de mes y año (T07)
src/pages/reports/components/ExpensesByCategoryChart.jsx   dona (T07)
src/pages/reports/components/IncomeExpenseChart.jsx   barras (T08)
src/pages/reports/components/SavingsEvolutionChart.jsx     línea con área (T09)
```

---

## 3. Pieza por pieza

### 3.1 `services/reportService.js` (T01) — S16 Axios

Una función `async` por endpoint. Usan `api` (la instancia central de Axios con el interceptor que agrega `Authorization: Bearer <token>`) y devuelven `res.data`.

```js
export async function getExpensesByCategory(month, year) {
  const res = await api.get('/reports/expenses-by-category', { params: { month, year } });
  return res.data;
}
```

- `{ params: { month, year } }`: Axios arma `?month=10&year=2026`. No se concatena la URL a mano.
- **No hay `try/catch`**: el error sube a `useFetch`, que lo deja en `error`, y la página lo muestra con `ErrorAlert`.
- `getMonthlySummary()` **no recibe parámetros**: R1 siempre es el mes en curso en Bogotá (RN-03; se probó con `curl` que ignora `month`/`year`).
- No se manda el dueño ni ids: el backend sabe quién es por el token (RN-01).

**Concepto de clase:** S16 «una instancia central de Axios; no se repiten la URL ni el token en los componentes».

### 3.2 `utils/format.js` (T02) — S14 funciones puras en `utils/`

```js
export function formatCompactMoney(value, currency = 'COP') {
  const formatter = new Intl.NumberFormat(LOCALE, {
    style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1,
  });
  return formatter.format(Number(value ?? 0));
}

export function formatPercent(value) {
  const formatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
  return `${formatter.format(Number(value ?? 0))} %`;
}

export function shortMonth(month) {
  return MONTH_NAMES[month - 1].slice(0, 3);
}
```

| Llamada | Resultado (probado con Node) | Dónde se usa |
|---------|------------------------------|--------------|
| `formatCompactMoney(134000)` | «$134 k» | Eje Y de barras y línea |
| `formatCompactMoney(1500000)` | «$1,5 M» | Eje Y |
| `formatPercent(73.88)` / `(82.5)` / `(100)` | «73,88 %» / «82,5 %» / «100 %» | Dona y presupuestos |
| `MONTH_NAMES[10]` | «noviembre» | Subtítulo de Inicio, selector, título de la dona |
| `shortMonth(10)` | «oct» | Eje X y tooltip |

- `?? 0`: si llega `null`, se muestra 0 en vez de «NaN».
- `MONTH_NAMES[month - 1]`: el backend manda el mes 1–12 y el arreglo empieza en 0.
- No se usó `Intl` con `month: 'short'` porque da «oct.» con punto y la spec pide «ene … dic».
- Son funciones **puras** (misma entrada, misma salida, sin React): por eso viven en `utils/`.

### 3.3 `constants/domainCodes.js` → `BUDGET_ALERT_LEVELS` (T03)

```js
export const BUDGET_ALERT_LEVELS = {
  OK: { label: 'En rango', color: 'success' },
  NEAR: { label: 'Cerca del tope', color: 'warning' },
  EXCEEDED: { label: 'Excedido', color: 'error' },
};
```

Se lee con `getCodeInfo(BUDGET_ALERT_LEVELS, budget.alertLevel)` → `{ label, color }`. Así **nunca se ve el código crudo** (`NEAR`) en pantalla (RN-08). La fila se agregó también a la tabla de códigos de `conventions.md` en el mismo commit (regla del proyecto). Es la fuente única para Inicio y para la futura pantalla de `budgets` de Juan José (C-13).

### 3.4 `DashboardPage` (T04–T06) — S15 custom hook, S16 tres estados

```jsx
export default function DashboardPage() {
  // Hooks en el nivel superior, antes de cualquier return (reglas de los hooks, S15).
  const navigate = useNavigate();
  const { data: summary, loading, error, reload } = useFetch(() => reportService.getMonthlySummary(), []);

  const budgets = summary?.budgets ?? EMPTY_LIST;
  const debts = summary?.upcomingDebts ?? EMPTY_LIST;
  const subtitle = summary ? `Resumen de ${MONTH_NAMES[summary.month - 1]} de ${summary.year}` : undefined;
  ...
```

- **Una sola petición** (`[]`: se pide una vez al montar). R1 trae totales, presupuestos y deudas juntos, y la página los reparte (C-01).
- **Tres estados** (S16): `loading` → `Skeleton` en indicadores y tarjetas; `error` → `ErrorAlert` con «Reintentar» (`onRetry={reload}`) en lugar del contenido; datos → todo.
- El subtítulo sale de `summary.month`/`summary.year` (**de la respuesta, no del reloj del navegador**): si el backend dice noviembre, la pantalla dice noviembre (CA-01).
- `budgets`, `debts` y `subtitle` son **datos derivados**: se calculan en el render, no se guardan en otro `useState` ni se calculan con `useEffect` (S15 «no todo necesita un efecto»).
- `EMPTY_LIST` es una constante de módulo: `?? EMPTY_LIST` no crea un arreglo nuevo en cada render.
- `REPORTS_BUTTON` («Ver reportes», `component={Link} to="/reports"`) también es una constante de módulo.

### 3.5 `MonthTotals` (T04) — S14 props, S15 dato derivado

```js
function getBalanceStyle(balance) {
  const value = Number(balance ?? 0);
  if (value > 0) {
    return { type: 'I', color: 'success' };
  }
  if (value < 0) {
    return { type: 'G', color: 'error' };
  }
  return { type: undefined, color: 'primary' };
}
```

- Tres `StatCard`: «Ingresos del mes» (`MoneyText type="I"`, verde), «Gastos del mes» (`type="G"`, rojo) y «Balance del mes» con el color según el signo (C-11).
- `getBalanceStyle` **no calcula el balance** (eso lo hace el backend): solo decide el color. Es presentación (RN-02).
- `icon={TrendingUpIcon}` pasa el **componente**, no `<TrendingUpIcon />`: `StatCard` lo recibe como `icon: Icon` y lo dibuja.
- `loading` va a cada `StatCard`, que pone un `Skeleton` en el valor (CA-05).

### 3.6 `SummaryListCard` (T05) — S14 `children` y listas con `key`

Tarjeta reutilizada por «Presupuestos del mes» y «Deudas por vencer»: título, enlace «Ver …» y un cuerpo con tres estados.

```jsx
const SKELETON_KEYS = ['a', 'b', 'c'];

function SummaryListBody({ loading, empty, emptyMessage, children }) {
  if (loading) {
    return (
      <Box aria-label="Cargando">
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} variant="rounded" height={48} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }
  if (empty) {
    return <EmptyState message={emptyMessage} />;
  }
  return children;
}
```

- La lista llega como `children`: la tarjeta no sabe si adentro hay presupuestos o deudas.
- **`key` fija** (`'a'`, `'b'`, `'c'`), nunca el índice (S14).
- `SummaryListBody` es una función componente **del mismo archivo y fuera del padre**: evita ternarios anidados y mantiene `complexity ≤ 10` (ESLint).
- Vacío con `EmptyState`, el mismo componente que usa `ChartCard` (C-16).

### 3.7 `BudgetStatusList` (T05)

```jsx
function BudgetStatusRow({ budget }) {
  const info = getCodeInfo(BUDGET_ALERT_LEVELS, budget.alertLevel);
  const exceeded = budget.alertLevel === 'EXCEEDED';
  ...
  <LinearProgress variant="determinate" value={Math.min(Number(budget.percentage), 100)} color={info.color} />
  {`${formatMoney(budget.consumedAmount)} de ${formatMoney(budget.capAmount)} · ${formatPercent(budget.percentage)}`}
  {exceeded ? `Excedido por ${formatMoney(budget.exceededAmount)}` : `Disponible: ${formatMoney(budget.availableAmount)}`}
```

- `key={budget.budgetId}` en el `.map`.
- `Math.min(…, 100)`: la **barra** no puede pasar de 100, pero el **texto** muestra el porcentaje real («125 %»). Es presentación, no un cálculo de negocio.
- Porcentaje, disponible, excedido y nivel vienen del backend (`BudgetExecutionResponse`). `NEAR` = consumo ≥ 80 % del tope; igual al tope también es `NEAR` con «Disponible: $ 0».

### 3.8 `DueDebtList` (T06) — S14 callback hijo → padre, S15 `useNavigate`

```jsx
const DUE_STATUS = {
  overdue: { label: 'Vencida', color: 'error' },
  upcoming: { label: 'Por vencer', color: 'warning' },
};

export default function DueDebtList({ debts, onSelect }) {
  const today = todayInBogota();
  return (
    <List dense disablePadding>
      {debts.map((debt) => (
        <DueDebtRow key={debt.debtId} debt={debt} today={today} onSelect={onSelect} />
      ))}
    </List>
  );
}

function DueDebtRow({ debt, today, onSelect }) {
  const typeInfo = getCodeInfo(DEBT_TYPES, debt.type);
  // Las fechas 'yyyy-MM-dd' se comparan bien como texto.
  const dueInfo = debt.dueDate < today ? DUE_STATUS.overdue : DUE_STATUS.upcoming;
  ...
  <ListItemButton onClick={() => onSelect(debt.debtId)}>
```

- En la página: `<DueDebtList debts={debts} onSelect={(debtId) => navigate(`/debts/${debtId}`)} />`. La lista **avisa** al padre con un callback (S14) y el padre navega con `useNavigate` (S15).
- «Vencida» vs. «Por vencer» se compara con `todayInBogota()` (zona del negocio, no UTC). La que vence hoy es «Por vencer» (C-12). Es presentación (RN-02 lo permite).
- `'2026-10-15' < '2026-11-29'` funciona como texto porque el formato `yyyy-MM-dd` ordena igual que la fecha.
- El orden es el del backend (por vencimiento); no se reordena (RN-04).
- `DUE_STATUS` no está en `domainCodes` porque no es un código del API: lo inventa la pantalla.
- Los chips y el monto van en un `Stack` con `flexWrap: 'wrap'` y `useFlexGap`: si en el celular (375 px) no caben en una línea, bajan a la siguiente y la separación se hace con `gap` (sin `useFlexGap`, MUI separa con márgenes y las filas quedan desalineadas).

### 3.9 `ReportsPage` (T07–T09) — S15 `useState` perezoso y `useFetch` con dependencias

```jsx
const [month, setMonth] = useState(() => currentMonthInBogota().month);
const [year, setYear] = useState(() => currentMonthInBogota().year);
const expenses = useFetch(() => reportService.getExpensesByCategory(month, year), [month, year]);
const incomeVsExpenses = useFetch(() => reportService.getIncomeVsExpenses(year), [year]);
const savings = useFetch(() => reportService.getSavingsEvolution(year), [year]);
```

- **Valor inicial perezoso** (`useState(() => …)`): `currentMonthInBogota()` corre solo en el primer render (S15).
- El periodo vive en `useState`, no en la URL (C-18): al salir y volver arranca en el mes en curso.
- **Las dependencias deciden qué se vuelve a pedir** (CA-17, CA-18):
  - Cambiar el **mes** solo cambia `[month, year]` de R2 → **una** petición nueva.
  - Cambiar el **año** cambia las tres listas de dependencias → **tres** peticiones nuevas.
- **Tres `useFetch` separados**: cada gráfica carga y falla por su cuenta; si R3 falla, la dona y la línea se siguen viendo, y su «Reintentar» solo recarga R3 (RN-11).
- La página **orquesta** los datos y las gráficas solo **presentan** (reciben `report`, `loading`, `error`, `onRetry` por props).
- `PeriodSelector` va en `actions` del `PageHeader` y avisa con `onMonthChange={setMonth}` / `onYearChange={setYear}`: **estado levantado** al padre con callbacks (S14).

### 3.10 `PeriodSelector` (T07)

```jsx
<TextField select size="small" label="Mes" name="month" value={month}
  onChange={(event) => onMonthChange(Number(event.target.value))}>
  {MONTH_NAMES.map((name, index) => (
    <MenuItem key={name} value={index + 1}>{capitalize(name)}</MenuItem>
  ))}
</TextField>
```

- `key={name}` (el nombre del mes es único y estable); el índice solo se usa para el **valor** (1–12), no como `key`.
- `Number(event.target.value)`: el `<select>` entrega texto; el estado guarda números.
- Años: `yearOptions()` = año en curso − 4 … año en curso (2022–2026; C-04). El selector **solo ofrece valores válidos**, así que el 400 del backend queda como defensa (RN-14).

### 3.11 `useFetch` (de `data-display`, se reutiliza) — S15 + S16

No es nuevo, pero es el que hace funcionar todo: por dentro tiene un `useEffect` con dependencias, la función async definida **dentro** del efecto (el efecto no puede ser `async`), un `AbortController` en el *cleanup* para descartar respuestas viejas, y expone los **tres estados** `data`, `loading`, `error` más `reload`. Durante una recarga conserva `data` anterior.

---

## 4. Cómo funcionan las gráficas (MUI X Charts 9.18.1)

Idea general: a cada gráfica se le pasan **arreglos de datos** en `series` (y en `xAxis` para las de ejes). Cada serie puede tener un `valueFormatter`: la función que convierte un número en el texto que se ve en el **tooltip**. Los ejes también tienen su `valueFormatter` para las **marcas** del eje.

### 4.1 Dona: `ExpensesByCategoryChart` (R2, C-06)

```jsx
// Fuera del componente: 18 colores del tema (main, luego dark, luego light).
const PALETTE_KEYS = ['primary', 'secondary', 'info', 'warning', 'success', 'error'];
function themeChartColors(palette) {
  const mains = PALETTE_KEYS.map((key) => palette[key].main);
  const darks = PALETTE_KEYS.map((key) => palette[key].dark);
  const lights = PALETTE_KEYS.map((key) => palette[key].light);
  return [...mains, ...darks, ...lights];   // tres map + spread (S14)
}

// Dentro del componente:
const theme = useTheme();            // antes del return temprano
if (error) {
  return <ErrorAlert error={error} onRetry={onRetry} />;
}
const series = [
  {
    innerRadius: '50%',          // agujero en el centro → dona
    paddingAngle: 1,
    cornerRadius: 4,
    highlightScope: HIGHLIGHT_SCOPE,   // { fade: 'global', highlight: 'item' }
    data: categories.map((c) => ({ id: c.categoryId, value: Number(c.amount), label: c.categoryName })),
    valueFormatter: (item, { dataIndex }) =>
      `${formatMoney(item.value)} (${formatPercent(categories[dataIndex].percentage)})`,
  },
];
<PieChart height={PIE_HEIGHT} series={series} colors={themeChartColors(theme.palette)} />
```

- Una porción por categoría: `id` (estable), `value` (el monto, `Number` porque llega `99000.00`) y `label` (sale en la leyenda y el tooltip).
- **Tooltip:** el de la dona es por **ítem** (`trigger: 'item'`). MUI X llama `valueFormatter(item, { dataIndex })`; con `dataIndex` se busca la categoría original y se toma **el porcentaje del backend** («$ 99.000 (73,88 %)»). No se calcula `amount / total` (RN-02) y si no suman 100 por redondeo, se muestran tal cual (CA-26).
- El orden es el del backend (mayor gasto primero).
- **Colores de las porciones, del tema:** `colors` es una prop del `PieChart` (un arreglo de colores; MUI X le da a la porción `i` el color `colors[i % colors.length]`). `themeChartColors` arma 18 colores con `theme.palette`: primero los `main`, luego los `dark` y luego los `light`. Los colores sin significado (`primary`, `secondary`, `info`) van primero y `success`/`error` al final, para que con pocas categorías una porción no parezca «ingreso» o «gasto». Así no hay ningún color suelto: todo sale del tema (`theme.js` o, para `info`, el valor por defecto del tema de MUI).

### 4.2 Barras: `IncomeExpenseChart` (R3, C-07)

```jsx
const theme = useTheme();            // antes del return temprano
if (error) {
  return <ErrorAlert error={error} onRetry={onRetry} />;
}
const xAxis = [{
  scaleType: 'band',
  data: months.map((m) => m.month),  // 1…12
  valueFormatter: (month, context) =>
    (context.location === 'tooltip' ? tooltipTitle(months, month) : shortMonth(month)),
}];
const series = [
  { data: months.map((m) => Number(m.totalIncome)), label: 'Ingresos', color: theme.palette.success.main, valueFormatter: formatSeriesValue },
  { data: months.map((m) => Number(m.totalExpense)), label: 'Gastos', color: theme.palette.error.main, valueFormatter: formatSeriesValue },
];
<BarChart height={CHART_HEIGHT} xAxis={xAxis} yAxis={Y_AXIS} series={series} />
```

- `scaleType: 'band'`: una «banda» por mes, con las dos barras lado a lado.
- **Dos series** paralelas a `xAxis.data`: la posición `i` de cada arreglo es el mes `i + 1`.
- **Colores del tema**: las gráficas reciben un string de color, no un token de `sx`; por eso `useTheme()` y `theme.palette.success.main`. Ningún hex en el código.
- **Eje Y** (`Y_AXIS`, constante de módulo): `formatCompactMoney` → «$134 k» y `width: 64` para que quepa.
- **Tooltip:** en barras es por **eje** (`trigger: 'axis'`, el valor por defecto): al pasar el mouse por octubre muestra las dos series. El **encabezado** sale del `valueFormatter` del eje x, que recibe `context.location`: si es `'tooltip'` devuelve «oct · Balance: -$ 134.000» (`tooltipTitle`, que busca el mes con `months.find((m) => m.month === month)` y toma el `balance` **del backend**); en las marcas del eje (`'tick'`) devuelve solo «oct». Cada fila del tooltip usa el `valueFormatter` de su serie (`formatMoney` → «$ 134.000»).
- **Vacío (C-09):** si los 12 meses vienen con ingresos y gastos en 0, `isEmpty(months)` es verdadero y `ChartCard` muestra «No hay movimientos en 2026.» en vez de 12 barras planas.

### 4.3 Línea con área: `SavingsEvolutionChart` (R4, C-08)

```jsx
const xAxis = [{ scaleType: 'point', data: months.map((m) => m.month), valueFormatter: (month) => shortMonth(month) }];
const series = [{
  data: months.map((m) => Number(m.accumulated)),
  label: 'Ahorro acumulado',
  area: true,
  color: theme.palette.primary.main,
  valueFormatter: (value, { dataIndex }) =>
    `${formatMoney(value)} (aporte del mes: ${formatMoney(months[dataIndex].contributed)})`,
}];
const AREA_SX = { [`& .${lineClasses.area}`]: { fillOpacity: 0.2 } };
<LineChart height={CHART_HEIGHT} hideLegend xAxis={xAxis} yAxis={Y_AXIS} series={series} sx={AREA_SX} />
```

- `scaleType: 'point'`: un punto por mes (en una línea no hay bandas).
- `area: true` rellena debajo de la línea; `lineClasses.area` es la clase CSS del área y `fillOpacity: 0.2` la aclara (es una opacidad sobre el color `primary`, no un color nuevo).
- **Tooltip:** el `valueFormatter` de la serie recibe `dataIndex` y agrega el aporte del mes: dic → «$ 200.000 (aporte del mes: $ 0)». Así se ve que el acumulado **no se reinicia** (CA-33): lo calcula el backend y arrastra años anteriores.
- `hideLegend`: hay una sola serie y el título de la tarjeta ya dice qué es.
- **Vacío:** los 12 `accumulated` en 0 → «Aún no tienes aportes a planes de ahorro en 2025.».

### 4.4 Por qué `useTheme()` va **antes** del `if (error)`

Las **reglas de los hooks** (S15): un hook debe llamarse siempre, en el mismo orden, en todos los renders. Si `useTheme()` estuviera después de `if (error) return …`, en un render con error no se llamaría y React se desordenaría. Por eso, en las **tres** gráficas, `useTheme()` es la primera línea del componente y el `if (error)` viene después.

### 4.5 `ChartCard` (de `data-display`)

Toda gráfica va dentro de `ChartCard` (alto fijo `CHART_HEIGHT` = 300) con `loading` → `CircularProgress`, `empty` → `EmptyState` con `emptyMessage`, y si no, la gráfica. El orden importa: primero `loading`, luego `empty`. Los errores **no** van dentro de la tarjeta: la gráfica devuelve `ErrorAlert` en su lugar (RN-10).

---

## 5. Errores y permisos — S16 guardas e interceptores

| Caso | Qué pasa |
|------|----------|
| 500 o sin red | `ErrorAlert` «No se pudo conectar con el servidor.» con «Reintentar» (`reload`) |
| 400 (mes 13, año de 2 dígitos) | `ErrorAlert` con el `detail` del backend («El mes debe estar entre 1 y 12.»). La pantalla no puede provocarlo (los selectores solo ofrecen valores válidos); se probó con `curl` (CA-25) |
| 403 | `ErrorAlert` en `warning` y **sin** «Reintentar» (reintentar no cambia nada) |
| 401 (token vencido) | Lo maneja el interceptor de Axios: borra el token y lleva a `/login?expired=1`. Las páginas no hacen nada |
| `sin.permisos` abre `/` o `/reports` | `ProtectedRoute` con `FINANCE_READ` lo manda a `/forbidden`; «Inicio» y «Reportes» no salen en su menú |

La ruta y el menú ya estaban configurados (`router.jsx`, `navItems.js`): este feature no los tocó. **La UI oculta, el backend decide**: aunque alguien llame al API, responde 403.

---

## 6. Decisiones (C-01 a C-18)

Todas las tomó el agente con la opción recomendada («Decidido por el agente (recomendación) — revisar»). Para defenderlas:

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | Inicio solo usa R1 (sin gráficas ni saldo de cuentas) | Una sola petición; las gráficas viven en Reportes; no depende de servicios de B |
| C-02 | Accesos de Inicio solo de navegación («Ver reportes», «Ver presupuestos», «Ver deudas») | Todo botón tiene una acción real; crear movimientos o cuentas es de B |
| C-03 | Un selector de periodo para toda la página | Menos controles y estado; R2 usa mes y año, R3 y R4 solo el año |
| C-04 | Años: año en curso − 4 … año en curso | Siempre 4 dígitos, lista corta |
| C-05 | Arranca en el mes y año en curso en Bogotá | Coincide con el valor por defecto del backend; no se inventa un endpoint |
| C-06 | Dona para la distribución | Lo natural para «partes de un todo» |
| C-07 | Balance en el encabezado del tooltip de barras | Sin tercera serie; sale del `valueFormatter` del eje con `location: 'tooltip'` |
| C-08 | Línea del acumulado con área; aporte del mes en el tooltip | Una sola serie; el `valueFormatter` recibe `dataIndex` |
| C-09 | Serie toda en 0 → estado vacío | Un gráfico plano parece un error |
| C-10 | Compacto en el eje, completo en el tooltip | El eje no se llena de ceros; el tooltip da el valor exacto |
| C-11 | Balance verde > 0, rojo < 0, neutro = 0 | Semántica de colores de `conventions.md` |
| C-12 | Chip «Vencida»/«Por vencer» por fila | Una lista en el orden del backend; la que vence hoy es «Por vencer» |
| C-13 | `BUDGET_ALERT_LEVELS` en `domainCodes.js` | Una sola fuente para Inicio y `budgets` (avisar a B) |
| C-14 | Moneda `COP` | Mismo criterio que `data-display` y `debts` |
| C-15 | R1 siempre es el mes en curso: limitación documentada + guion de demo | No se calcula en el cliente ni se inventan endpoints; no hay tiempo de cambiar el backend |
| C-16 | Tarjetas de Inicio con título + tres `Skeleton` al cargar | Mismo tamaño que el contenido final |
| C-17 | Sin paginación en las listas de Inicio | Pocos elementos; «Ver deudas» lleva al listado completo |
| C-18 | Periodo en `useState`, no en la URL | Más simple; en la URL habría que validar valores escritos a mano |

Otras del plan §13: no se reutiliza `UpcomingDebtList` de `debts` (le falta el chip de vencimiento y está en otra carpeta de páginas); `MONTH_NAMES` y `shortMonth` en `utils/format.js`; el periodo va en el título de la dona; la dona usa colores del tema con `colors` (al principio era la paleta de MUI X; se cambió en el control final para cumplir «solo colores del tema»); `Math.min(percentage, 100)` solo para la barra.

---

## 7. Guion de demo (C-15) para el martes 2026-12-01

**Lo que hay que saber antes:** R1 (`monthly-summary`) **siempre devuelve el mes en curso** en Bogotá y no acepta otro periodo. Hoy (domingo 2026-11-29, hora de Bogotá) Inicio dice «Resumen de noviembre de 2026»; el martes 2026-12-01 dirá **«Resumen de diciembre de 2026»**. Los datos semilla de Laura son de septiembre y octubre, así que Inicio saldrá en $ 0. **No es un error de la pantalla**: es lo que manda el backend.

Antes de empezar: backend en `dev` recién iniciado (base H2 limpia) y `npm run dev`.

1. **Inicio con Laura** (`laura.perez@icesi.edu.co` / `password123`):
   - Mostrar «Resumen de diciembre de 2026» y explicar que el mes lo decide el backend (RN-03).
   - Tres indicadores en «$ 0» (verde, rojo y neutro).
   - «Presupuestos del mes»: «No tienes presupuestos para este mes.» (sus presupuestos son de octubre).
   - «Deudas por vencer»: «Carlos Ruiz», «Yo debo», «Vence el 15 de oct de 2026», «Vencida», «$ 50.000». Clic → `/debts/1`.
2. **«Ver reportes»** → elegir **«Octubre»** y **2026**:
   - Dona: «Total de gastos: $ 134.000»; tooltip «$ 99.000 (73,88 %)» (Gimnasio y Deporte) y «$ 35.000 (26,12 %)» (Alimentación). Mostrar en la pestaña Red que **solo** se pidió `expenses-by-category`.
   - Barras: gastos en sep ($ 10.000) y oct ($ 134.000); tooltip de octubre «oct · Balance: -$ 134.000».
   - Línea: $ 0 hasta septiembre y $ 200.000 desde octubre; tooltip de diciembre «$ 200.000 (aporte del mes: $ 0)».
   - Cambiar a **2025**: tres peticiones nuevas y los tres estados vacíos.
3. **(Opcional) Inicio con datos:** en Swagger, con el token de Laura:
   - `POST /transactions` `{ "financialAccountId": 1, "categoryId": 1, "amount": 20000, "date": "2026-12-01", "description": "Demo" }` (la fecha es **hoy en Bogotá**; una fecha futura da 400).
   - `POST /budgets` `{ "categoryId": 1, "month": 12, "year": 2026, "capAmount": 25000 }`.
   - Recargar `/`: «Gastos del mes» «$ 20.000», «Balance del mes» «-$ 20.000» (rojo) y la fila «Alimentación» «$ 20.000 de $ 25.000 · 80 %», «Cerca del tope», «Disponible: $ 5.000».
   - Al terminar, borrar los dos con `DELETE` (o reiniciar el backend: la base H2 se reinicia).
4. **Permisos:** entrar con `sin.permisos` y abrir `/reports` a mano → `/forbidden`; sin «Inicio» ni «Reportes» en el menú.

---

## 8. Preguntas probables en la sustentación

**¿Por qué Inicio sale en $ 0 si Laura tiene gastos?**
Porque R1 siempre es el mes en curso (diciembre) y los gastos semilla son de septiembre y octubre. El backend no acepta otro mes en ese endpoint. No calculé el resumen en el cliente con otros endpoints porque la regla es que el backend es la fuente de verdad (RN-02). Para ver datos de octubre está Reportes.

**¿Por qué no calculas los porcentajes de la dona (monto / total)?**
Porque el backend ya los manda (`percentage`) y es la fuente de verdad. Si los calculara, podrían no coincidir con los del backend por redondeo. Solo los formateo («73,88 %»).

**¿Cómo sabe la página qué volver a pedir cuando cambio el mes?**
Por las dependencias de `useFetch`: R2 depende de `[month, year]`, R3 y R4 solo de `[year]`. Si cambio el mes, solo cambian las de R2 y solo se vuelve a ejecutar ese efecto (S15: las dependencias deciden cuándo corre el efecto).

**¿Por qué `useState(() => currentMonthInBogota().month)` con una función?**
Es el valor inicial perezoso (S15): la función corre solo en el primer render. Si pusiera `useState(currentMonthInBogota().month)`, se calcularía en cada render aunque React lo ignore.

**¿Por qué no usaste `useEffect` para calcular `budgets`, el subtítulo o si una serie está vacía?**
Porque son datos derivados: se calculan con lo que ya hay en el render. Un efecto haría un render de más y es justo lo que el profesor dice que no se haga («no todo necesita un efecto»).

**¿De dónde salen los colores de la dona?**
Del tema. Le paso al `PieChart` la prop `colors` con un arreglo armado desde `theme.palette` (`main`, `dark` y `light` de seis colores). No escribo ningún hex. Puse primero los colores que no significan nada (`primary`, `secondary`, `info`) para que una categoría no parezca un ingreso (verde) o un gasto (rojo).

**¿Por qué `useTheme()` va antes del `if (error)`?**
Por las reglas de los hooks: siempre en el nivel superior y en el mismo orden. Si estuviera después de un `return` temprano, en algunos renders no se llamaría.

**¿Cómo pusiste el balance en el tooltip de las barras?**
El `valueFormatter` del eje x recibe un `context` con `location`. Cuando es `'tooltip'` devuelvo «oct · Balance: -$ 134.000» buscando el mes en los datos del backend; en las marcas del eje (`'tick'`) devuelvo solo «oct». Lo verifiqué en los tipos de MUI X Charts 9.18.1 (`AxisValueFormatterContext`).

**¿Y el aporte del mes en la línea?**
El `valueFormatter` de la serie recibe `{ dataIndex }`, la posición del punto. Con eso leo `months[dataIndex].contributed`.

**¿Por qué usas `theme.palette.success.main` y no `'success.main'`?**
Las gráficas de MUI X reciben un color como texto CSS, no un token de `sx`. `useTheme()` me da el color real del tema, así no escribo ningún hex.

**¿Por qué tres `useFetch` y no uno solo?**
Para que cada gráfica cargue y falle por separado (RN-11): si falla una, las otras se ven, y «Reintentar» solo recarga esa.

**¿Qué pasa si el token vence en Reportes?**
La siguiente petición responde 401; el interceptor de Axios (S16) borra el token y lleva a `/login?expired=1`. La página no hace nada especial.

**¿`sin.permisos` puede ver los reportes si escribe la URL?**
No: `ProtectedRoute` con `FINANCE_READ` lo manda a `/forbidden`. Y aunque llamara al API, el backend responde 403 (la UI oculta, el backend decide).

**¿Por qué «Vencida» sí se calcula en el cliente?**
Porque no es un dato de negocio sino de presentación: comparo `dueDate` con `todayInBogota()`. La lista de deudas (vencidas o que vencen en 30 días) y su orden sí los decide el backend.

**¿Por qué `key={budget.budgetId}` y no el índice?**
Si la lista cambia, con el índice React confunde qué fila es cuál. El id es estable (S14).

**¿Por qué `Math.min(percentage, 100)` en la barra?**
`LinearProgress` va de 0 a 100. Si el presupuesto va en 125 %, la barra se llena y el texto muestra «125 %». No cambia el dato, solo cómo se dibuja.

---

## 9. Estado del feature

| Tarea | Código | Lint/Build | `curl` | Recorrido en navegador |
|-------|--------|------------|--------|------------------------|
| T01 `reportService` | ✅ | ✅ | ✅ R1–R4 | — |
| T02 Formateadores | ✅ (Node) | ✅ | — | ⏳ |
| T03 `BUDGET_ALERT_LEVELS` | ✅ | ✅ | ✅ `alertLevel` | ⏳ |
| T04 Totales del mes | ✅ | ✅ | ✅ | ⏳ |
| T05 Presupuestos del mes | ✅ | ✅ | ✅ (escritura propia, borrada) | ⏳ |
| T06 Deudas por vencer | ✅ | ✅ | ✅ Laura/Mateo/ADMIN | ⏳ |
| T07 Selector + dona | ✅ | ✅ | ✅ + 400 | ⏳ |
| T08 Barras | ✅ | ✅ | ✅ + 400 | ⏳ |
| T09 Línea | ✅ | ✅ | ✅ + 400 | ⏳ |
| T10 Verificación final | ✅ revisión de código, sin hallazgos bloqueantes ni importantes | ✅ | ✅ cuatro usuarios, 400/401/403 | ⏳ |
| Control final | ✅ dona con colores del tema y `useFlexGap` en los chips de deudas | ✅ | — | ⏳ |

Para cerrar: con el backend recién iniciado y `npm run dev`, seguir los pasos 1–20 del plan §12 con `laura.perez`, `mateo.rios`, `admin.sistema` y `sin.permisos` (incluye sesión vencida y 375 px). Luego se marca T10 y spec, plan y tareas pasan a `Implementado`. Pendiente aparte: avisar a Juan José (B) que `budgets` reutilice `BUDGET_ALERT_LEVELS`.
