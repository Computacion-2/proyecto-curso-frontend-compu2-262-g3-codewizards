# Plan: Presentación de datos (data-display)

| Campo | Valor |
|-------|-------|
| Slug | `data-display` |
| Spec | [`specs/data-display.md`](../specs/data-display.md) |
| Responsable | C |
| Rama | `feature/front-data-display` |
| Estado | Borrador |
| Última actualización | 2026-11-29 |

## 1. Resumen y trazabilidad

Se completan los stubs de `utils/format.js`, `constants/domainCodes.js`, `MoneyText`, `PageHeader`, `StatCard` y `ChartCard` **sin cambiar los nombres ni las props que ya usan las páginas stub**. Solo se agregan props nuevas con valor por defecto: `type` en `MoneyText`, `backTo` en `PageHeader`, `icon`/`color`/`loading` en `StatCard`, y `loading`/`empty`/`emptyMessage` en `ChartCard`. `useFetch` no se toca (C-06). Todo se verifica en una página temporal `/data-display-demo` con datos que tienen la forma del backend (C-07, RN-09), que se borra en la tarea final.

| HU | Archivo | Piezas de MUI / proyecto | Endpoints |
|----|---------|--------------------------|-----------|
| HU-01 | `utils/format.js` (`formatMoney`), `components/MoneyText.jsx` | `Intl.NumberFormat`, `Typography` | — |
| HU-02 | `utils/format.js` (`formatDate`, `todayInBogota`, `currentMonthInBogota`) | `Intl.DateTimeFormat` | — |
| HU-03 | `constants/domainCodes.js` | `Chip` (en las páginas) | — |
| HU-04 | `components/PageHeader.jsx` | `Box`, `Typography`, `Button` + `Link` de `react-router` | — |
| HU-05 | `components/StatCard.jsx` | `Card`, `Skeleton`, icono de `@mui/icons-material` | — |
| HU-06 | `components/ChartCard.jsx` | `Card`, `CircularProgress`, `EmptyState`; gráfica de `@mui/x-charts` en `children` | — |
| HU-07 | `hooks/useFetch.js` (sin cambios) | — | — |
| Verificación | `pages/data-display-demo/**` (temporal) | todas las anteriores + `ErrorAlert`, `BarChart` | ninguno (datos de ejemplo) |

## 2. Rutas y navegación

| Ruta | Página | Wrapper | Ítem de menú |
|------|--------|---------|--------------|
| `/data-display-demo` (**temporal**) | `pages/data-display-demo/DataDisplayDemoPage.jsx` | Dentro de `AppLayout`, junto a `profile`: solo exige sesión | Ninguno (se abre por URL) |

Se registra en `router.jsx` con el comentario `// TEMPORAL (data-display): se borra en data-display T08` y se quita en T08. No se agrega a `architecture.md`.

## 3. Endpoints consumidos

Ninguno. Formas del backend que respetan los datos del demo (`architecture.md` → Contrato): montos numéricos positivos con 2 decimales, fechas `yyyy-MM-dd`, códigos del modelo (`conventions.md`).

## 4. Servicios

Ninguno.

## 5. Hooks

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useFetch` | existente, **sin cambios** (C-06) | `useFetch(fetcher, deps)` → `{ data, loading, error, reload }` | Se demuestra en el demo con un «servicio» simulado (HU-07). |

## 6. Utilidades, constantes y componentes

### `utils/format.js` (funciones puras, sin React)

| Función | Firma | Cómo funciona |
|---------|-------|---------------|
| `formatMoney` | `(value, currency = 'COP')` → `string` | `new Intl.NumberFormat('es-CO', { style: 'currency', currency, ...digits })`, donde para `COP` `digits = { minimumFractionDigits: 0, maximumFractionDigits: 0 }` y para otras monedas no se fija nada (`Intl` usa los decimales de la moneda). `value ?? 0` y `Number(...)` evitan «NaN». → «$ 1.234.568», «US$ 1.234,50» (CA-01, CA-02, CA-03, CA-05). |
| `formatDate` | `(value)` → `string` | Si `!value` → `''` (CA-07). Separa `'2026-11-28'` en año, mes y día con `split('-')`, arma `new Date(Date.UTC(y, m - 1, d))` y lo formatea con `Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })` → «28 de nov de 2026» (CA-06). |
| `todayInBogota` | `(now = new Date())` → `'yyyy-MM-dd'` | Con `bogotaParts(now)` (abajo) → `` `${year}-${month}-${day}` `` (CA-08). |
| `currentMonthInBogota` | `(now = new Date())` → `{ month, year }` (números) | Con `bogotaParts(now)` → `{ month: Number(month), year: Number(year) }` (CA-09). |
| `bogotaParts` (no exportada) | `(date)` → `{ year, month, day }` (textos de 2/4 dígitos) | `Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date)` y se toman las partes `year`, `month`, `day`. |

**Por qué `formatDate` no hace `new Date('2026-11-28')`:** JavaScript lee esa cadena como medianoche **UTC**; en Bogotá (UTC−5) son las 19:00 del día anterior, y la fecha saldría «27 de nov». Al construir la fecha en UTC y formatear con `timeZone: 'UTC'`, el día nunca se mueve (RN-02).

**Por qué el parámetro `now`:** en uso normal no se pasa (es «ahora»); el demo pasa un instante fijo (`2026-11-29T02:00:00Z`, las 21:00 del 28 en Bogotá) para comprobar CA-08 y CA-09 sin esperar a la noche.

### `constants/domainCodes.js`

Una constante por tabla de `conventions.md`, cada código → `{ label, color }` (color de `Chip` de MUI, siempre del tema; RN-03, RN-04):

| Constante | Códigos → etiqueta (color) |
|-----------|----------------------------|
| `CATEGORY_TYPES` (ya existe) | `I` Ingreso (`success`) · `G` Gasto (`error`) |
| `ACCOUNT_STATUSES` | `A` Activa (`success`) · `R` Archivada (`default`) |
| `RECURRING_FREQUENCIES` | `S` Semanal · `Q` Quincenal · `M` Mensual · `T` Trimestral · `SM` Semestral · `A` Anual (todos `default`) |
| `RECURRING_STATUSES` | `A` Activo (`success`) · `S` Suspendido (`warning`) · `B` Descontinuado (`default`) |
| `DEBT_TYPES` | `D` Yo debo (`error`) · `A` Me deben (`success`) |
| `DEBT_STATUSES` | `P` Pendiente (`warning`) · `C` Cerrada (`success`) |
| `SAVINGS_PLAN_SHARED` | `S` Compartido (`primary`) · `N` Individual (`default`) |
| `SAVINGS_PLAN_STATUSES` | `A` Activo (`success`) · `C` Cerrado (`default`) · `R` Archivado (`default`) |
| `PARTICIPANT_STATUSES` | `invited` Invitado (`warning`) · `accepted` Aceptado (`success`) · `rejected` Rechazado (`error`) · `withdrawn` Retirado (`default`) |
| `CONTRIBUTION_STATUSES` | `A` Activo (`success`) · `R` Retirado (`default`) |

Más una función `getCodeInfo(table, code)` → `table[code] ?? { label: code ?? '', color: 'default' }` (CA-12). Uso en una página: `const info = getCodeInfo(DEBT_STATUSES, debt.status); <Chip label={info.label} color={info.color} size="small" />`.

### Componentes

| Componente | Props (defaults) | Cambios respecto al stub |
|------------|------------------|--------------------------|
| `MoneyText` | `value`, `currency = 'COP'`, `type` (`'I' \| 'G' \| 'A' \| 'D'`, opcional) | Color por `type` con un mapa `TYPE_COLORS = { I: 'success.main', A: 'success.main', G: 'error.main', D: 'error.main' }`; sin tipo → `inherit`. `Typography component="span" variant="inherit"` para heredar el tamaño de donde se ponga (por ejemplo, dentro de `StatCard`). `fontWeight: 500`. |
| `PageHeader` | `title`, `subtitle`, `actions`, `backTo` (ruta, opcional) | Con `backTo`, encima del título un `Button` de texto «Volver» con `ArrowBackIcon`, `component={Link} to={backTo}`. Título `variant="h4" component="h1"`. Fila en escritorio y columna en móvil: `flexDirection: { xs: 'column', sm: 'row' }`, `alignItems: { xs: 'flex-start', sm: 'center' }`, `gap: 2` (CA-13 a CA-15). |
| `StatCard` | `label`, `value`, `icon` (componente, opcional), `color = 'primary'`, `loading = false` | Icono a la derecha en un círculo con `bgcolor: \`${color}.main\`` y `color: \`${color}.contrastText\``. Con `loading`, `Skeleton variant="text" width="60%"` del alto de `h5` en lugar del valor (CA-16, CA-17). `value` es un nodo: un número o un `<MoneyText />` (CA-18). |
| `ChartCard` | `title`, `children`, `loading = false`, `empty = false`, `emptyMessage = 'No hay datos para este periodo.'` | Caja de alto fijo `CHART_HEIGHT` (300 px, constante exportada para que la gráfica use el mismo `height`). Orden: `loading` → `CircularProgress` centrado; `empty` → `EmptyState`; si no → `children` (CA-19 a CA-21). No recibe errores (CA-22). |

`CHART_HEIGHT` se exporta junto al componente (`react-refresh` lo permite con `allowConstantExport`).

### Propios del demo (`pages/data-display-demo/components/`, se borran en T08)

| Componente | Qué demuestra |
|------------|---------------|
| `DemoFormatSection` | Tabla de ejemplos: `formatMoney` con `1234567.5`, `0`, `null`, sin moneda, `USD`; `MoneyText` con `I`, `G`, `A`, `D` y sin tipo; `formatDate` con `'2026-11-28'`, `'2026-01-01'`, `null`; `todayInBogota()` y `currentMonthInBogota()` reales y con el instante fijo `2026-11-29T02:00:00Z`. |
| `DemoCodesSection` | Cada tabla de `domainCodes` como fila de `Chip`s, más un código desconocido `'X'`. |
| `DemoHeaderSection` | Un `PageHeader` con `backTo="/data-display-demo"`, subtítulo y acción, dentro de un `Card`. (La página usa `PageHeader` como su propio título, con subtítulo y acción.) |
| `DemoStatCardsSection` | Cuatro `StatCard` («Saldo total», «Ingresos del mes», «Gastos del mes», «Total que debo») con `MoneyText` y los colores `primary`, `success`, `error`, `warning`; botón «Simular carga» (800 ms). |
| `DemoChartSection` | `ChartCard` con un `BarChart` de `@mui/x-charts` (ingresos vs. gastos de 3 meses de ejemplo); botones «Con datos», «Cargando», «Vacío» y «Simular error» (este último muestra `ErrorAlert` arriba, como lo hará la página, con «Reintentar»). |
| `DemoFetchSection` | `useFetch` con un «servicio» simulado que tarda 800 ms y devuelve el resumen del mes elegido; selector de mes (cambia `deps`), «Recargar» (`reload`) y un interruptor «Fallar» que lanza un error con forma de Axios (500) → `ErrorAlert` con «Reintentar» (CA-23 a CA-25). |

## 7. Estado y flujo de datos

| Pieza | Estado propio | Quién manda |
|-------|---------------|-------------|
| `format.js`, `domainCodes.js` | Ninguno (funciones y constantes puras) | — |
| `MoneyText`, `PageHeader`, `StatCard`, `ChartCard` | Ninguno (presentacionales, RN-05) | La página: valores, `loading`, `empty` |
| Demo | `useState` para `loading`/`empty`/mes/fallar en cada sección | — |

Uso esperado en una página real (por ejemplo `DebtsPage` de `debts`):

1. `const { data, loading, error, reload } = useFetch(() => debtService.getSummary(), []);`
2. `<PageHeader title="Deudas" actions={<Button>Nueva deuda</Button>} />`
3. `<ErrorAlert error={error} onRetry={reload} />`
4. `<StatCard label="Total que debo" value={<MoneyText value={data?.…} type="D" />} loading={loading} color="error" icon={…} />` (los nombres de campo los fija el plan de `debts` con el contrato del backend).

## 8. Formularios

Ninguno.

## 9. Errores y estados

| Pieza / situación | Cómo se ve | CA |
|-------------------|------------|----|
| Monto `null`/ausente | «$ 0» | CA-02 |
| Fecha vacía | texto vacío | CA-07 |
| Código desconocido | el código tal cual, `Chip` `default` | CA-12 |
| `StatCard` cargando | `Skeleton` en lugar del valor, mismo alto | CA-17 |
| `ChartCard` cargando / vacío | spinner / `EmptyState` en la caja de 300 px | CA-20, CA-21 |
| Error de carga | `ErrorAlert` en la página, fuera de las tarjetas | CA-22, CA-24 |

## 10. Permisos en la interfaz

Ninguno dentro de las piezas (RN-05). `/data-display-demo` solo exige sesión.

## 11. Diseño

- Solo MUI + tema con `sx` y tokens (`success.main`, `error.main`); sin colores sueltos.
- `PageHeader`: «Volver» como `Button` de texto con `ArrowBackIcon` (`size="small"`), título `h4`, subtítulo `text.secondary`, `mb: 3`.
- `StatCard`: `Card` (variante `outlined` del tema), etiqueta `body2` `text.secondary`, valor `h5`, icono de 24 px en círculo de 48 px.
- `ChartCard`: título `h6`, caja de 300 px.
- Demo: `PageHeader` «Presentación de datos (demo temporal)» y cada sección en un `Card`; `StatCard`s en `Grid` de 1/2/4 columnas (`xs`/`sm`/`md`).

## 12. Verificación manual

`npm run dev` en `http://localhost:5173`, backend en `dev` corriendo (solo para iniciar sesión). Usuario `laura.perez@icesi.edu.co` / `password123`; abrir `/data-display-demo`.

| Paso | Acción | Resultado esperado | Cubre |
|------|--------|--------------------|-------|
| 1 | Mirar los montos | «$ 1.234.568», «$ 0» (para `0` y `null`), «US$ 1.234,50» | CA-01, CA-02, CA-03, CA-05 |
| 2 | Mirar `MoneyText` | `I` y `A` verdes, `G` y `D` rojos, sin tipo en color normal | CA-04 |
| 3 | Mirar fechas | «28 de nov de 2026», «1 de ene de 2026», vacío para `null` | CA-06, CA-07 |
| 4 | Mirar «hoy» con el instante fijo | `2026-11-28` y `{ month: 11, year: 2026 }`; el «hoy» real coincide con la fecha de Colombia | CA-08, CA-09 |
| 5 | Mirar códigos | Todas las etiquetas en español con su color; `X` se ve como «X» | CA-10, CA-11, CA-12 |
| 6 | Mirar el encabezado de la página y el de ejemplo | Título a la izquierda, acción a la derecha; «Volver» lleva a la ruta indicada | CA-13, CA-15 |
| 7 | DevTools a 375 px | La acción baja debajo del título; nada desborda | CA-14 |
| 8 | `StatCard`s y «Simular carga» | Icono y color; durante la carga, `Skeleton` sin cambio de alto; valores con formato de moneda | CA-16, CA-17, CA-18 |
| 9 | Gráfica: «Con datos», «Cargando», «Vacío» | Barras; spinner; `EmptyState` «No hay datos para este periodo.», siempre del mismo alto | CA-19, CA-20, CA-21 |
| 10 | Gráfica: «Simular error» y «Reintentar» | `ErrorAlert` arriba de la tarjeta; al reintentar vuelve la gráfica | CA-22 |
| 11 | `useFetch`: cargar, cambiar de mes, «Recargar» | Estado de carga y luego datos del mes elegido | CA-23, CA-25 |
| 12 | `useFetch`: «Fallar» + «Reintentar» | `ErrorAlert` con el mensaje genérico de 500; al quitar «Fallar» y reintentar, carga bien | CA-24 |
| 13 | Cambiar de mes dos veces muy rápido | Se ve solo el resultado del último mes | CA-25 |
| 14 | `npm run lint` y `npm run build` | 0 errores y 0 warnings | RN-08 |

## 13. Riesgos y decisiones

- **Compatibilidad con las páginas stub**: 17 páginas ya usan `<PageHeader title="…" />`. Se conservan `title`, `subtitle` y `actions`; `backTo` es opcional. Ninguna página cambia.
- **`formatDate` con `timeZone: 'UTC'`** en vez de `America/Bogota`: las fechas del backend son días sin hora, así que no deben convertirse de zona. Descartado `new Date('yyyy-MM-dd')` (corre el día).
- **`en-CA` en `bogotaParts`**: se usa `formatToParts` y se toman las partes por nombre, así no depende del orden del texto. Descartado `toISOString()` (es UTC, RN-02).
- **Colores de los códigos** no definidos por `conventions.md` (estados de cuenta, plan, participante, aporte): se proponen en §6 con el criterio «activo/aceptado → `success`, pendiente/invitado/suspendido → `warning`, rechazado → `error`, cerrado/archivado/retirado → `default`».
- **`useFetch` sin cambios** (C-06). Si la persona y A deciden simplificarlo, se abre una revisión de la spec.
- **Página demo** — misma mitigación que en `ui-kit`: T08 la borra y el PR se abre después.

### Cambios propuestos a la memoria (se aplican en T01 si se aprueba el plan)

`conventions.md` → «Dinero, fechas y códigos del dominio»:

- «Montos en `COP` sin decimales («$ 1.234.568»); otras monedas con sus decimales («US$ 1.234,50»). La moneda la pasa la página (`COP` por defecto).»
- «Fechas `yyyy-MM-dd` del backend con `formatDate` → «28 de nov de 2026».»
- Colores de `Chip` de cada código según la tabla de §6 de este plan, y `getCodeInfo(table, code)` para leerlos.
