# Tasks: Presentación de datos (data-display)

| Campo | Valor |
|-------|-------|
| Slug | `data-display` |
| Plan | [`plan/data-display.md`](../plan/data-display.md) |
| Responsable | C |
| Rama | `feature/front-data-display` |
| Estado | Pendiente — código implementado y demo borrada; falta el recorrido manual |
| Bloqueos externos | Ninguno para el código. Los recorridos necesitan el backend en `dev` solo para iniciar sesión. |

**Nota de verificación:** todos los recorridos se hacen en `/data-display-demo` (plan §2, C-07) con `laura.perez@icesi.edu.co` / `password123`. La página se creó en T01 y se borró en T08 (`feature/front-persona-c`, PR #3): hoy no existe, así que el recorrido manual de las piezas se hace en las pantallas que las usan (`/debts`, `/savings-plans`, `/`, `/reports`, `/accounts`, …).

## Progreso

- [ ] T01 — `format.js`, página temporal y ejemplos de formato — código, lint y build hechos; **falta recorrido manual**
- [ ] T02 — `MoneyText` con color por tipo — código, lint y build hechos; **falta recorrido manual**
- [ ] T03 — `domainCodes.js` completo y `getCodeInfo` [P] — código, lint y build hechos; **falta recorrido manual**
- [ ] T04 — `PageHeader` con «Volver» y responsive [P] — código, lint y build hechos; **falta recorrido manual**
- [ ] T05 — `StatCard` con icono, color y carga — código, lint y build hechos; **falta recorrido manual**
- [ ] T06 — `ChartCard` con carga, vacío y alto fijo [P] — código, lint y build hechos; **falta recorrido manual**
- [ ] T07 — Demostración de `useFetch` (sin cambios al hook) [P] — código, lint y build hechos; **falta recorrido manual**
- [ ] T08 — Verificación final y borrado del demo — demo `/data-display-demo` borrado en `feature/front-persona-c` (las piezas ya las usan debts, dashboard-reports y savings-plans); **falta recorrido manual**

---

## T01 — `format.js`, página temporal y ejemplos de formato

**Cubre:** HU-01 (formato), HU-02, CA-01 a CA-03, CA-05 a CA-09, RN-01, RN-02, C-01 a C-03, plan §2, §6 (`format.js`), §12 pasos 1, 3, 4, cambios de memoria de §13
**Depende de:** —

**Archivos**

- `[modificar]` `src/utils/format.js`
- `[nuevo]` `src/pages/data-display-demo/DataDisplayDemoPage.jsx`
- `[nuevo]` `src/pages/data-display-demo/components/DemoFormatSection.jsx`
- `[modificar]` `src/router/router.jsx`
- `[modificar]` `.claude/memory/conventions.md`

**Cambios**

- `formatMoney`, `formatDate`, `todayInBogota(now)`, `currentMonthInBogota(now)` y `bogotaParts` (no exportada) según plan §6. Borrar los `TODO`.
- `DataDisplayDemoPage`: título (por ahora `Typography h4`; pasa a `PageHeader` en T04) y `Stack` de secciones.
- `DemoFormatSection`: tabla de ejemplos de `formatMoney` y `formatDate`, «hoy» real y con el instante fijo `2026-11-29T02:00:00Z`.
- Ruta temporal `data-display-demo` junto a `profile`.
- `conventions.md`: formato de dinero y fechas (plan §13).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (§12 pasos 1, 3, 4).

**Commit:** `feat(data-display): implement money and date formatting with temporary demo page (data-display T01)`

---

## T02 — `MoneyText` con color por tipo

**Cubre:** HU-01, CA-04, RN-04, RN-07, C-04, plan §6 (`MoneyText`), §12 paso 2
**Depende de:** T01

**Archivos**

- `[modificar]` `src/components/MoneyText.jsx`
- `[modificar]` `src/pages/data-display-demo/components/DemoFormatSection.jsx`

**Cambios**

- `MoneyText({ value, currency = 'COP', type })` con `TYPE_COLORS` y `Typography component="span" variant="inherit"`. Borrar el `TODO`.
- Demo: fila de `MoneyText` con `I`, `G`, `A`, `D` y sin tipo.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (§12 paso 2).

**Commit:** `feat(data-display): color MoneyText by income, expense and debt type (data-display T02)`

---

## T03 — `domainCodes.js` completo y `getCodeInfo` [P]

**Cubre:** HU-03, CA-10 a CA-12, RN-03, RN-04, plan §6 (`domainCodes.js`), §12 paso 5
**Depende de:** T01

**Archivos**

- `[modificar]` `src/constants/domainCodes.js`
- `[nuevo]` `src/pages/data-display-demo/components/DemoCodesSection.jsx`
- `[modificar]` `src/pages/data-display-demo/DataDisplayDemoPage.jsx`
- `[modificar]` `.claude/memory/conventions.md`

**Cambios**

- Las 10 tablas de plan §6 con `{ label, color }` y `getCodeInfo(table, code)`. Borrar el `TODO`.
- `DemoCodesSection`: una fila de `Chip`s por tabla y un código desconocido.
- `conventions.md`: colores de cada código y `getCodeInfo`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (§12 paso 5).

**Commit:** `feat(data-display): add every domain code table with labels and colors (data-display T03)`

---

## T04 — `PageHeader` con «Volver» y responsive [P]

**Cubre:** HU-04, CA-13 a CA-15, C-05, plan §6 (`PageHeader`), §12 pasos 6–7
**Depende de:** T01

**Archivos**

- `[modificar]` `src/components/PageHeader.jsx`
- `[nuevo]` `src/pages/data-display-demo/components/DemoHeaderSection.jsx`
- `[modificar]` `src/pages/data-display-demo/DataDisplayDemoPage.jsx`

**Cambios**

- `PageHeader({ title, subtitle, actions, backTo })` según plan §6 y §11. Borrar el `TODO`.
- El demo usa `PageHeader` como título (con subtítulo y una acción) y `DemoHeaderSection` muestra uno con `backTo`.

**Validación**

- `npm run lint` y `npm run build` en verde (las 17 páginas stub siguen compilando).
- Recorrido (§12 pasos 6–7).

**Commit:** `feat(data-display): add back button and responsive layout to PageHeader (data-display T04)`

---

## T05 — `StatCard` con icono, color y carga

**Cubre:** HU-05, CA-16 a CA-18, RN-06, plan §6 (`StatCard`), §12 paso 8
**Depende de:** T02

**Archivos**

- `[modificar]` `src/components/StatCard.jsx`
- `[nuevo]` `src/pages/data-display-demo/components/DemoStatCardsSection.jsx`
- `[modificar]` `src/pages/data-display-demo/DataDisplayDemoPage.jsx`

**Cambios**

- `StatCard({ label, value, icon, color = 'primary', loading = false })` según plan §6. Borrar el `TODO`.
- `DemoStatCardsSection`: cuatro tarjetas con `MoneyText` y botón «Simular carga».

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (§12 paso 8).

**Commit:** `feat(data-display): add icon, color and loading skeleton to StatCard (data-display T05)`

---

## T06 — `ChartCard` con carga, vacío y alto fijo [P]

**Cubre:** HU-06, CA-19 a CA-22, RN-06, plan §6 (`ChartCard`), §12 pasos 9–10
**Depende de:** T01

**Archivos**

- `[modificar]` `src/components/ChartCard.jsx`
- `[nuevo]` `src/pages/data-display-demo/components/DemoChartSection.jsx`
- `[modificar]` `src/pages/data-display-demo/DataDisplayDemoPage.jsx`

**Cambios**

- `ChartCard({ title, children, loading = false, empty = false, emptyMessage })` y `export const CHART_HEIGHT = 300`. Borrar el `TODO`.
- `DemoChartSection`: `BarChart` de ejemplo y botones de estado, con `ErrorAlert` al simular error.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (§12 pasos 9–10).

**Commit:** `feat(data-display): add loading, empty state and fixed height to ChartCard (data-display T06)`

---

## T07 — Demostración de `useFetch` (sin cambios al hook) [P]

**Cubre:** HU-07, CA-23 a CA-25, C-06, plan §5, §12 pasos 11–13
**Depende de:** T01

**Archivos**

- `[nuevo]` `src/pages/data-display-demo/components/DemoFetchSection.jsx`
- `[modificar]` `src/pages/data-display-demo/DataDisplayDemoPage.jsx`

**Cambios**

- `DemoFetchSection` con «servicio» simulado de 800 ms, selector de mes, «Recargar» e interruptor «Fallar» (error con forma de Axios, 500).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (§12 pasos 11–13).

**Commit:** `feat(data-display): add useFetch demo section (data-display T07)`

---

## T08 — Verificación final y borrado del demo

**Cubre:** todo el feature, C-07, RN-08, RN-09

**Cambios**

- Hacer el recorrido completo de §12 **antes** de borrar el demo.
- Borrar `src/pages/data-display-demo/` y la ruta temporal.
- Completar `.claude/tasks/data-display-report.md`; estados de spec, plan y tasks → `Implementado`; actualizar `AGENTS.md`.

**Validación**

- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde, con y sin el demo.
- [ ] Recorrido completo del plan (§12) con `laura.perez`. ADMIN y `sin.permisos`: N/A (las piezas no deciden permisos, RN-05).
- [ ] Requisito 8 del taller: solo tema y `sx`, colores semánticos, `Skeleton`/spinner/`EmptyState`, textos en español.
- [ ] HU-01 a HU-07 y RN-01 a RN-09 cubiertas.
- [ ] `grep -r "data-display-demo" src` sin resultados.

**Commit:** `chore(data-display): remove temporary demo page and verify feature (data-display T08)`
