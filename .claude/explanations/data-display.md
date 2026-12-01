# Explicación para la sustentación: `data-display`

> Documento de estudio. Cuenta **qué** se hizo en el feature `data-display` (Persona C), **cómo**, **por qué** y qué hace cada parte del código.
> Fecha: 2026-11-29 · Rama: `feature/front-data-display`.

---

## 1. La idea en una frase

`data-display` son **las piezas para mostrar datos** que usan todas las pantallas de negocio: formato de **dinero y fechas**, traducción de **códigos del dominio** (`P` → «Pendiente»), el **encabezado de página**, las **tarjetas de indicadores**, el **contenedor de gráficas** y el hook **`useFetch`**, que carga datos del backend.

Así, «$ 1.234.568» o «28 de nov de 2026» se ven igual en deudas, planes de ahorro, inicio y reportes.

**Rúbrica que toca:**

| # | Requisito | Peso | Qué aporta |
|---|-----------|------|-----------|
| 1 | Componentes reutilizables | 15 % | `PageHeader`, `StatCard`, `MoneyText`, `ChartCard` |
| 3 | Hooks | 10 % | `useFetch` (personalizado), `useState`, `useTheme` |
| 5 | ESLint | 10 % | 0 errores y 0 warnings |
| 8 | Diseño | 10 % | Color con significado (verde/rojo), `Skeleton`, estados vacío y de carga, encabezados coherentes |

---

## 2. Qué se hizo (flujo SDD)

| Paso | Archivo | Resultado |
|------|---------|-----------|
| Specify | `.claude/specs/data-display.md` | 7 historias (HU-01…HU-07), 25 criterios (CA-01…CA-25), 9 reglas |
| Clarify | misma spec, §10 | 7 decisiones tuyas (C-01…C-07) |
| Plan | `.claude/plan/data-display.md` | Cómo se arma cada pieza; lo aprobaste |
| Tasks | `.claude/tasks/data-display.md` | T01…T08 |
| Implement | `src/…` + `data-display-report.md` | T01…T07 hechas, cada una con lint, build y commit |

**Tus decisiones (C-xx), para poder defenderlas:**

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | La moneda la pasa la página (`COP` por defecto) | La arquitectura solo permite 2 contextos globales (sesión y notificaciones) |
| C-02 | `COP` sin decimales | Así se leen los pesos en la vida real: «$ 1.234.568» |
| C-03 | Fecha «28 de nov de 2026» | Es el formato medio de `es-CO`: corto y legible en tablas |
| C-04 | `MoneyText` colorea también por `D`/`A` | La regla de color queda en un solo lugar |
| C-05 | El botón «Volver» lo pone `PageHeader` | Todas las páginas de detalle se ven igual |
| C-06 | `useFetch` se deja como está | Lo hizo Jhostin y está probado; lo vas a hablar con él |
| C-07 | Página demo temporal `/data-display-demo` | Para probar todo antes de conectar el backend; se borra al final |

---

## 3. Pieza por pieza

### 3.1 `utils/format.js`: dinero y fechas (T01)

Son **funciones puras**: reciben datos, devuelven texto y no usan React. Por eso viven en `utils/` y no en `components/`.

#### `formatMoney(value, currency = 'COP')`

```js
const NO_DECIMALS = { minimumFractionDigits: 0, maximumFractionDigits: 0 };

export function formatMoney(value, currency = 'COP') {
  const digits = currency === 'COP' ? NO_DECIMALS : {};                                       // 1
  const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency, ...digits }); // 2
  return formatter.format(Number(value ?? 0));                                                 // 3
}
```

1. Si es `COP`, se quitan los decimales (C-02). Con otra moneda se deja vacío y `Intl` usa sus decimales normales (USD lleva 2).
2. `Intl.NumberFormat` viene **incluido en JavaScript** (no es una librería): sabe formatear dinero en cada país. `'es-CO'` pone el punto de miles y la coma decimal. `...digits` es el **spread** de objetos: copia las propiedades de `digits` dentro de las opciones.
3. `value ?? 0`: si el valor es `null` o `undefined`, usa 0 (CA-02, nunca «NaN»). `??` solo reemplaza `null`/`undefined`; un `0` real se queda como 0.

| Llamada | Resultado |
|---------|-----------|
| `formatMoney(1234567.5)` | «$ 1.234.568» |
| `formatMoney(null)` | «$ 0» |
| `formatMoney(1234.5, 'USD')` | «US$ 1.234,50» |

#### `formatDate(value)` y la trampa de la zona horaria

El backend manda fechas como `'2026-11-28'`. **La trampa:** `new Date('2026-11-28')` se lee como medianoche en **UTC** (Londres). En Colombia (UTC−5) esas son las 19:00 del **27**. Si se formatea en hora de Colombia, ¡sale 27 de noviembre!

```js
export function formatDate(value) {
  if (!value) {
    return '';                                                    // CA-07: sin fecha → vacío
  }
  const [year, month, day] = value.split('-').map(Number);        // 1
  const date = new Date(Date.UTC(year, month - 1, day));          // 2
  const formatter = new Intl.DateTimeFormat('es-CO', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC', // 3
  });
  return formatter.format(date);                                  // «28 de nov de 2026»
}
```

1. `'2026-11-28'.split('-')` → `['2026', '11', '28']`, y `.map(Number)` lo convierte en `[2026, 11, 28]`. Se usa **desestructuración de arreglos** para nombrar cada parte.
2. Se arma la fecha en UTC. `month - 1` porque en JavaScript los meses van de 0 (enero) a 11 (diciembre).
3. Se formatea **también en UTC**. Como se arma y se lee en la misma zona, el día nunca se corre. Lo probamos poniendo el equipo en hora de Tokio y siguió saliendo «28».

#### `todayInBogota()` y `currentMonthInBogota()`

**Problema:** el negocio funciona en hora de Colombia. Si alguien registra un gasto a las 9 p. m. del 28, «hoy» es el 28. Pero `new Date().toISOString()` da la hora UTC, que ya es el 29 (RN-02).

```js
function bogotaParts(date) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
  });
  const parts = {};
  formatter.formatToParts(date).forEach((part) => {   // [{type:'year', value:'2026'}, {type:'literal', value:'-'}, …]
    parts[part.type] = part.value;
  });
  return { year: parts.year, month: parts.month, day: parts.day };
}

export function todayInBogota(now = new Date()) {
  const { year, month, day } = bogotaParts(now);
  return `${year}-${month}-${day}`;                    // '2026-11-28', el formato que espera el backend
}

export function currentMonthInBogota(now = new Date()) {
  const { year, month } = bogotaParts(now);
  return { month: Number(month), year: Number(year) }; // { month: 11, year: 2026 }
}
```

- `timeZone: 'America/Bogota'` le pide a `Intl` la fecha **como se ve en Colombia**.
- `formatToParts` devuelve las piezas por separado, y se toman **por nombre** (`year`, `month`, `day`), así no depende del orden del texto.
- `bogotaParts` **no se exporta**: es una ayuda interna que comparten las dos funciones (no se repite código).
- `now = new Date()`: parámetro con **valor por defecto**. En la app no se pasa (es «ahora»). El demo pasa un instante fijo (las 9 p. m. del 28 en Bogotá) para probar el caso difícil sin esperar a la noche.

---

### 3.2 `constants/domainCodes.js`: códigos del dominio (T03)

El backend ahorra espacio con códigos: una deuda tiene `type: 'D'` y `status: 'P'`. La persona usuaria debe ver «Yo debo» y «Pendiente» (RN-03).

```js
export const DEBT_STATUSES = {
  P: { label: 'Pendiente', color: 'warning' },
  C: { label: 'Cerrada', color: 'success' },
};
// … una constante por cada tabla de conventions.md (10 en total)

export function getCodeInfo(table, code) {
  return table[code] ?? { label: code ?? '', color: 'default' };
}
```

- Cada tabla es un **objeto usado como diccionario**: `DEBT_STATUSES['P']` → `{ label: 'Pendiente', color: 'warning' }`.
- `color` es un color del **tema** de MUI (`success`, `error`, `warning`, `primary`, `default`), nunca un hex suelto (RN-04).
- `getCodeInfo` protege contra códigos nuevos: si el backend manda uno que no está en la tabla, se muestra tal cual y en gris, y la pantalla no se rompe (CA-12).

**Uso en una página:**

```jsx
const info = getCodeInfo(DEBT_STATUSES, debt.status);
<Chip label={info.label} color={info.color} size="small" />
```

**Criterio de colores:** activo/aceptado/ingreso/«me deben» → verde; gasto/«yo debo»/rechazado → rojo; pendiente/invitado/suspendido → amarillo; cerrado/archivado/retirado → gris.

---

### 3.3 `MoneyText` (T02)

```jsx
const TYPE_COLORS = { I: 'success.main', A: 'success.main', G: 'error.main', D: 'error.main' };

export default function MoneyText({ value, currency = 'COP', type }) {
  return (
    <Typography
      component="span"                                              // 1
      variant="inherit"                                             // 2
      sx={{ color: TYPE_COLORS[type] ?? 'inherit', fontWeight: 500 }} // 3
    >
      {formatMoney(value, currency)}
    </Typography>
  );
}
```

1. `span` para que se pueda meter dentro de una frase o de una celda sin romper el renglón.
2. `variant="inherit"`: toma el tamaño de letra del padre. Dentro de `StatCard` se ve grande; en una tabla, normal.
3. El color sale del tipo (C-04): ingreso (`I`) y «me deben» (`A`) en verde; gasto (`G`) y «yo debo» (`D`) en rojo; sin tipo, el color normal. `'success.main'` es un **token del tema**: si alguien cambia el verde en `theme.js`, cambia en toda la app.

**¿Por qué el color sale del tipo y no del signo?** Porque el backend siempre manda montos **positivos** (RN-07). Lo que dice si es ingreso o gasto es el tipo.

---

### 3.4 `PageHeader` (T04)

```jsx
export default function PageHeader({ title, subtitle, actions, backTo }) {
  return (
    <Box sx={{ mb: 3 }}>
      {backTo ? (                                                          // 1
        <Button component={Link} to={backTo} size="small" startIcon={<ArrowBackIcon />}>
          Volver
        </Button>
      ) : null}
      <Box sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },                       // 2
        justifyContent: 'space-between',
        alignItems: { xs: 'flex-start', sm: 'center' },
        gap: 2,
      }}>
        <Box>
          <Typography variant="h4" component="h1">{title}</Typography>     {/* 3 */}
          {subtitle ? <Typography color="text.secondary">{subtitle}</Typography> : null}
        </Box>
        {actions}                                                          {/* 4 */}
      </Box>
    </Box>
  );
}
```

1. **Renderizado condicional:** el botón «Volver» solo aparece si la página pasa `backTo` (C-05). `component={Link}` convierte el botón de MUI en un enlace de **React Router**: navega sin recargar la página (SPA).
2. **Diseño responsive:** `{ xs: 'column', sm: 'row' }` significa columna en celular (el botón baja debajo del título, CA-14) y fila desde tablet (CA-13). Son los *breakpoints* del tema.
3. `variant="h4"` da el tamaño visual y `component="h1"` la etiqueta HTML real. Así hay un solo `h1` por página, lo que ayuda a la accesibilidad.
4. `actions` es un **nodo**: la página decide qué botones poner, por ejemplo «Nueva deuda».

**Compatibilidad:** 17 páginas stub ya usan `<PageHeader title="…" />`. Como solo se **agregó** una prop opcional, ninguna se rompió.

---

### 3.5 `StatCard` (T05)

```jsx
export default function StatCard({ label, value, icon: Icon, color = 'primary', loading = false }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography variant="body2" color="text.secondary">{label}</Typography>
            <Typography variant="h5" component="div">
              {loading ? <Skeleton variant="text" width="60%" /> : value}            {/* 1 */}
            </Typography>
          </Box>
          {Icon ? (                                                                    /* 2 */
            <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: `${color}.main`, color: `${color}.contrastText`, … }}>
              <Icon />
            </Box>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
```

1. Mientras carga, en lugar del valor se ve un `Skeleton` (una barra gris animada) **del mismo alto**: la tarjeta no salta cuando llegan los datos (CA-17). `value` puede ser un número o un componente, por ejemplo `<MoneyText value={…} type="D" />` (CA-18).
2. `icon: Icon` **renombra** la prop al desestructurar. En JSX, un componente debe empezar con mayúscula para que React lo trate como componente y no como etiqueta HTML. Por eso `<Icon />` funciona y `<icon />` no.
   - `` `${color}.main` `` es un **template string**: con `color="error"` queda `'error.main'`.
   - `contrastText` es el color de texto que el tema garantiza legible sobre ese fondo (contraste WCAG AA, documentado en `theme.js`).

---

### 3.6 `ChartCard` (T06)

```jsx
export const CHART_HEIGHT = 300;                                  // 1

export default function ChartCard({ title, children, loading = false, empty = false,
  emptyMessage = 'No hay datos para este periodo.' }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>{title}</Typography>
        <Box sx={{ height: CHART_HEIGHT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChartCardBody loading={loading} empty={empty} emptyMessage={emptyMessage}>
            {children}
          </ChartCardBody>
        </Box>
      </CardContent>
    </Card>
  );
}

function ChartCardBody({ loading, empty, emptyMessage, children }) {   // 2
  if (loading) { return <CircularProgress aria-label="Cargando gráfica" />; }
  if (empty)   { return <EmptyState message={emptyMessage} />; }
  return <Box sx={{ width: '100%', height: '100%' }}>{children}</Box>;
}
```

1. **Alto fijo** para todas las gráficas (CA-19). Se **exporta** la constante para que la gráfica use el mismo número: `<BarChart height={CHART_HEIGHT} … />`. Así cargando, vacío y con datos ocupan lo mismo y la página no salta (CA-20, CA-21).
2. Un componente auxiliar en el mismo archivo, **declarado afuera** (la convención prohíbe declarar componentes dentro de otros), que decide con `if` + `return` qué pintar. El orden importa: primero la carga y luego el vacío.

**¿Por qué no recibe errores?** (CA-22, RN-05). El error lo muestra la página con `ErrorAlert` y su botón «Reintentar». La tarjeta solo presenta datos.

**La gráfica de ejemplo** (`@mui/x-charts`, ya instalada):

```jsx
const theme = useTheme();   // hook de MUI: da acceso a la paleta del tema
<BarChart
  height={CHART_HEIGHT}
  xAxis={[{ scaleType: 'band', data: ['Sep', 'Oct', 'Nov'] }]}
  series={[
    { data: INCOME, label: 'Ingresos', color: theme.palette.success.main },
    { data: EXPENSES, label: 'Gastos', color: theme.palette.error.main },
  ]}
/>
```

Los colores salen del tema (`useTheme`), no de un hex escrito a mano.

---

### 3.7 `useFetch` (de Jhostin; ahora lo sustentas tú)

No se cambió (C-06), pero es de Persona C y **te lo pueden preguntar**. Qué hace:

```js
const { data, loading, error, reload } = useFetch(() => debtService.getAll(), []);
```

| Devuelve | Significa |
|----------|-----------|
| `data` | Lo que respondió el servicio (o `null` al principio) |
| `loading` | `true` mientras la petición vigente no ha respondido |
| `error` | El error de Axios si falló (`ErrorAlert` lo traduce) |
| `reload()` | Vuelve a pedir los datos (botón «Reintentar» o tras crear/editar) |

**Cómo funciona por dentro, paso a paso:**

```js
export default function useFetch(fetcher, deps = []) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const fetcherRef = useRef(fetcher);                                   // A
  const requestKey = `${JSON.stringify(deps)}#${reloadCount}`;          // B

  useEffect(() => { fetcherRef.current = fetcher; });                   // A

  useEffect(() => {
    const controller = new AbortController();                           // C
    const { signal } = controller;
    (async () => {
      try {
        const data = await fetcherRef.current(signal);
        if (!signal.aborted) { setResult({ key: requestKey, data, error: null }); }
      } catch (error) {
        if (!signal.aborted) { setResult((prev) => ({ key: requestKey, data: prev.data, error })); }
      }
    })();
    return () => controller.abort();                                    // C (limpieza)
  }, [requestKey]);

  const reload = useCallback(() => setReloadCount((c) => c + 1), []);   // D
  const loading = result.key !== requestKey;                            // E
  return { data: result.data, loading, error: loading ? null : result.error, reload };
}
```

- **B. La «llave» de la petición:** junta las dependencias (por ejemplo el mes elegido) y el contador de recargas en un texto: `'[11]#0'`. Si cambia el mes o se pulsa «Recargar», la llave cambia y el `useEffect` vuelve a ejecutarse (vuelve a pedir los datos).
- **E. `loading` se calcula, no se guarda:** si la respuesta guardada es de una llave distinta a la actual, todavía no ha llegado la respuesta vigente → está cargando. Es un *estado derivado*.
- **C. `AbortController` (cancelar respuestas viejas):** si cambias de mes dos veces rápido, la respuesta del primer mes puede llegar **después** de la del segundo. La limpieza del efecto (`return () => controller.abort()`) marca la petición vieja como abortada y su respuesta se descarta (`if (!signal.aborted)`), así nunca se pintan datos del mes equivocado (CA-25). **Es la misma idea que el `clearTimeout` de `useDebounce`:** la limpieza deshace lo del efecto anterior.
- **A. `useRef`:** guarda la función `fetcher` más reciente **sin** volver a ejecutar el efecto cada vez que la página se repinta (la función flecha `() => …` es nueva en cada render). Un `ref` es una «cajita» que conserva un valor entre renders y que, al cambiar, no provoca un nuevo render.
- **D. `useCallback`:** hace que `reload` sea **la misma función** en cada render. Así, si alguien la pone en las dependencias de un efecto, no lo dispara sin razón.

**Si te preguntan «¿por qué usa cosas que no vimos en clase?»:** porque resuelve dos problemas reales de cargar datos (respuestas que llegan desordenadas y recargas innecesarias). La versión mínima con lo visto en clase sería `useState` + `useEffect` con una bandera `let ignore = false` en la limpieza. Esa bandera cumple el papel del `AbortController`.

---

### 3.8 La página temporal `/data-display-demo` (T01–T07)

| Sección | Qué prueba |
|---------|------------|
| Encabezado de la página | `PageHeader` con subtítulo y acción |
| `DemoFormatSection` | Tabla «llamada → resultado» de `formatMoney`/`formatDate`, «hoy» con el instante difícil y `MoneyText` con los 4 tipos |
| `DemoCodesSection` | Las 10 tablas de códigos como `Chip`, más un código desconocido |
| `DemoHeaderSection` | `PageHeader` de detalle con «Volver» |
| `DemoStatCardsSection` | 4 indicadores con icono y color; «Simular carga» muestra los `Skeleton` |
| `DemoChartSection` | `BarChart` en `ChartCard`; botones «Con datos», «Cargando», «Vacío» y «Simular error» (con `ErrorAlert`) |
| `DemoFetchSection` | `useFetch` real con un servicio simulado (800 ms): cambiar mes, «Recargar», «Fallar» |

Los datos tienen **la forma exacta del backend** (montos positivos, fechas `yyyy-MM-dd`, códigos del modelo), así que al conectar las páginas reales no cambia nada (RN-09). Se borra en T08, porque la entrega no puede tener datos simulados.

---

## 4. Cómo se usará en una página real (por ejemplo, Deudas)

```jsx
const { data, loading, error, reload } = useFetch(() => debtService.getSummary(), []);

<PageHeader title="Deudas" actions={<Button variant="contained">Nueva deuda</Button>} />
<ErrorAlert error={error} onRetry={reload} />
<StatCard label="Total que debo" color="error" icon={TrendingDownIcon} loading={loading}
          value={<MoneyText value={data?.totalOwed} type="D" />} />
```

(El nombre real del campo, `totalOwed` u otro, lo dirá el contrato del backend en el plan de `debts`.)

---

## 5. Decisiones y problemas

| Situación | Qué se hizo | Por qué |
|-----------|-------------|---------|
| `new Date('2026-11-28')` corre el día | Armar y formatear en UTC | Una fecha sin hora no debe cambiar de zona |
| `toISOString()` da UTC | `Intl` con `timeZone: 'America/Bogota'` + `formatToParts` | «Hoy» debe ser el de Colombia |
| `Intl` en `es-CO` escribe «28 de nov de 2026» | Se aceptó así (C-03) | Armar la fecha a mano sería más código y más errores |
| Las 17 páginas ya usaban `PageHeader` | Solo se agregaron props opcionales | No romper el trabajo de los demás |
| Colores de la gráfica | `useTheme()` | Prohibidos los hex sueltos (rúbrica 8) |
| `useFetch` usa `useRef`/`useCallback`/`AbortController` | Se dejó (C-06) | Decisión pendiente con Jhostin |

---

## 6. Preguntas probables en la sustentación

**¿Por qué `format.js` está en `utils/` y no es un componente?**
Porque son funciones puras: no tienen estado ni pintan nada. Se usan dentro de componentes (`MoneyText`), en gráficas (`valueFormatter`) o para armar parámetros (`todayInBogota()` para el filtro de fecha).

**¿Qué pasa si el backend agrega un estado nuevo?**
`getCodeInfo` lo muestra tal cual en gris y nada se rompe. Luego se agrega a la tabla y a `conventions.md` en el mismo commit (RN-03).

**¿Por qué el color del monto no depende del signo?**
Porque el backend siempre manda montos positivos. El tipo (`I`/`G`/`A`/`D`) dice si es ingreso o gasto.

**¿Qué es un `Skeleton` y por qué no un spinner en las tarjetas?**
Es una silueta gris del contenido que viene. Mantiene el tamaño de la tarjeta y la página no «salta» al cargar.

**¿Por qué `CHART_HEIGHT` se exporta?**
Para que la gráfica y la tarjeta usen el mismo número. Si se cambia en un lugar, cambia en todos.

**¿Cómo evita `useFetch` mostrar datos viejos?**
Cada petición tiene su llave. La limpieza del efecto aborta la anterior y solo se guarda la respuesta de la petición vigente.

**¿Qué diferencia hay entre `variant` y `component` en `Typography`?**
`variant` es cómo se ve (tamaño, peso) y `component` es la etiqueta HTML real (`h1`, `span`, `div`).

---

## 7. Estado del feature

| Tarea | Código | Lint/Build | Recorrido en navegador |
|-------|--------|------------|------------------------|
| T01 `format.js` + demo | ✅ (probado también con Node) | ✅ | ⏳ |
| T02 `MoneyText` | ✅ | ✅ | ⏳ |
| T03 `domainCodes` | ✅ | ✅ | ⏳ |
| T04 `PageHeader` | ✅ | ✅ | ⏳ |
| T05 `StatCard` | ✅ | ✅ | ⏳ |
| T06 `ChartCard` | ✅ | ✅ | ⏳ |
| T07 `useFetch` demo | ✅ | ✅ | ⏳ |
| T08 Borrar demo y cerrar | — | — | — |

Para cerrar: levantar el backend, entrar con `laura.perez@icesi.edu.co` / `password123`, abrir `http://localhost:5173/data-display-demo`, seguir los pasos 1–13 de §12 del plan y luego ejecutar T08.
