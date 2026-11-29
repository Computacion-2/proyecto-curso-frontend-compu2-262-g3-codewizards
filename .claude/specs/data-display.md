# Spec: Presentación de datos (data-display)

| Campo | Valor |
|-------|-------|
| Slug | `data-display` |
| Responsable | C |
| Estado | Clarificada |
| Última actualización | 2026-11-29 |
| Fuentes | `.claude/memory/prd.md` (backlog), `.claude/memory/conventions.md` («Dinero, fechas y códigos del dominio», «Diseño»), `.claude/memory/architecture.md` (contrato JSON, zona horaria). Backend: no disponible en esta máquina; los códigos del dominio se toman de la tabla de `conventions.md`, que ya cita el modelo del backend. |

## 1. Contexto y objetivo

Todas las pantallas de negocio (deudas, planes de ahorro, inicio, reportes, cuentas, movimientos, presupuestos) muestran **montos, fechas, códigos del dominio, títulos de página, indicadores y gráficas**. Este feature entrega esas piezas de presentación una sola vez, para que se vean igual en toda la app. Cubre los requisitos 1 (componentes reutilizables), 3 (hooks: `useFetch`) y 8 (diseño: color semántico, carga, vacío) de la rúbrica.

`useFetch` ya fue implementado por `auth` (T08b) y verificado contra el backend; aquí solo se documenta su contrato y se valida su uso (C-06: se deja como está por ahora).

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| Cualquier usuario con sesión | — | Ve montos, fechas, etiquetas, títulos, indicadores y gráficas en las páginas que tenga permitidas. Las piezas no deciden permisos. |
| Sin permisos (`sin.permisos@icesi.edu.co`) | — | No llega a las páginas que las usan (redirige a `/forbidden`). |

## 3. Historias de usuario

### HU-01: Ver montos con formato de moneda y color con significado
Como persona usuaria quiero ver los montos con el formato de mi moneda y en verde o rojo según sean ingreso o gasto, para entender de un vistazo cuánto entra y cuánto sale.

**Criterios de aceptación**

- **CA-01** — Dado el monto `1234567.5` en `COP`, cuando se muestra, entonces se ve con separadores de miles, el símbolo de la moneda en formato `es-CO` y **sin decimales**: «$ 1.234.568» (C-02).
- **CA-02** — Dado un monto `null` o ausente, cuando se muestra, entonces se ve «$ 0» con el mismo formato (nunca «null», «undefined» ni «NaN»).
- **CA-03** — Dado un monto sin moneda indicada, cuando se muestra, entonces se usa `COP`. La moneda la indica la página que muestra el monto; cuando exista `profile`, la toma de las preferencias del usuario (C-01).
- **CA-04** — Dado un monto de tipo ingreso (`I`) o «me deben» (`A`), cuando se muestra, entonces se ve en el color `success` del tema; de tipo gasto (`G`) o «yo debo» (`D`), en `error`; sin tipo, en el color de texto normal (C-04).
- **CA-05** — Dada otra moneda (por ejemplo `USD`), cuando se muestra, entonces se ve con el símbolo y los decimales propios de esa moneda en formato `es-CO`: «US$ 1.234,50».

### HU-02: Ver fechas en formato local y calcular «hoy» en Bogotá
Como persona usuaria quiero ver las fechas en formato colombiano y que «hoy» y «este mes» correspondan a la hora de Colombia, para que lo que registro de noche no aparezca con el día equivocado.

**Criterios de aceptación**

- **CA-06** — Dada la fecha `2026-11-28` (formato del backend `yyyy-MM-dd`), cuando se muestra, entonces se ve «28 de nov de 2026» (formato medio de `es-CO`, C-03), nunca el 27 por la conversión a UTC.
- **CA-07** — Dada una fecha vacía o `null`, cuando se muestra, entonces se ve un texto vacío (sin «Invalid Date»).
- **CA-08** — Dado que en Bogotá son las 21:00 del 28 de noviembre (02:00 del 29 en UTC), cuando una pantalla pide «hoy», entonces obtiene `2026-11-28`.
- **CA-09** — Dado el mismo instante, cuando una pantalla pide el mes en curso, entonces obtiene `{ month: 11, year: 2026 }`.

### HU-03: Ver los códigos del dominio como texto en español
Como persona usuaria quiero ver «Pendiente», «Yo debo» o «Compartido» en lugar de `P`, `D` o `S`, para entender el estado de cada registro.

**Criterios de aceptación**

- **CA-10** — Dado cualquier código de la tabla de `conventions.md` (`Category.type`, `FinancialAccount.status`, `RecurringTransaction.frequency` y `status`, `Debt.type` y `status`, `SavingsPlan.shared` y `status`, `PlanParticipant.status`, `PlanContribution.status`), cuando una pantalla lo muestra, entonces ve su etiqueta en español con tildes.
- **CA-11** — Dado un código con color semántico (ingreso/gasto, yo debo/me deben, estados activos/cerrados), cuando se muestra como etiqueta, entonces usa un color del tema y no un color suelto (RN-04).
- **CA-12** — Dado un código que no está en la tabla, cuando se muestra, entonces se ve el código tal cual y no se rompe la pantalla.

### HU-04: Ver un encabezado de página coherente
Como persona usuaria quiero que cada página tenga un título visible, una descripción opcional y sus acciones principales a la derecha, para saber dónde estoy y qué puedo hacer.

**Criterios de aceptación**

- **CA-13** — Dada una página con título, descripción y acción («Nueva deuda»), cuando se renderiza en escritorio, entonces el título (`h4`) y la descripción quedan a la izquierda y la acción a la derecha, en la misma fila.
- **CA-14** — Dada la misma página en un ancho de 375 px, cuando se renderiza, entonces la acción baja debajo del título sin desbordar la pantalla.
- **CA-15** — Dada una página de detalle (`/debts/:debtId`, `/savings-plans/:planId`), cuando se renderiza, entonces junto al título se ve un botón «Volver» que lleva al listado; la ruta de vuelta la indica la página al encabezado (C-05).

### HU-05: Ver indicadores en tarjetas
Como persona usuaria quiero ver los totales importantes (saldo, ingresos del mes, gastos del mes, total que debo) en tarjetas con icono y color, para leer el resumen sin entrar al detalle.

**Criterios de aceptación**

- **CA-16** — Dado un indicador con etiqueta, valor, icono y color, cuando se renderiza, entonces se ve la etiqueta en texto secundario, el valor grande y el icono con el color indicado (`success`, `error`, `warning`, `primary`).
- **CA-17** — Dado que el dato todavía está cargando, cuando se renderiza, entonces en lugar del valor se ve un `Skeleton` del mismo tamaño (la tarjeta no salta de alto al cargar).
- **CA-18** — Dado un valor que es un monto, cuando se renderiza, entonces se ve con el formato de HU-01.

### HU-06: Ver gráficas dentro de una tarjeta con estados de carga y vacío
Como persona usuaria quiero que las gráficas del inicio y de reportes tengan título, se vean mientras cargan y me digan cuando no hay datos, para no confundir «sin datos» con «roto».

**Criterios de aceptación**

- **CA-19** — Dada una gráfica con datos, cuando se renderiza, entonces se ve dentro de una tarjeta con su título y una altura fija igual para todas las gráficas.
- **CA-20** — Dado que los datos están cargando, cuando se renderiza, entonces se ve un indicador de carga del mismo alto que la gráfica.
- **CA-21** — Dado que no hay datos para el periodo, cuando se renderiza, entonces se ve el estado vacío (icono y mensaje) en lugar de la gráfica, con el mismo alto.
- **CA-22** — Dado un error al cargar, cuando la página lo recibe, entonces lo muestra con `ErrorAlert` (con «Reintentar»), según `architecture.md`; la tarjeta no recibe ni pinta errores.

### HU-07: Cargar datos de una página con estados de carga y error (contrato existente)
Como integrante del equipo quiero una forma única de cargar datos de un servicio con `data`, `loading`, `error` y `reload`, para que todas las páginas muestren carga, error y recarga igual.

**Criterios de aceptación**

- **CA-23** — Dada una página que carga datos, cuando la petición está en curso, entonces `loading` es verdadero y la página muestra su estado de carga.
- **CA-24** — Dado un error del API al cargar, cuando termina, entonces `error` trae el error de Axios y la página lo muestra con `ErrorAlert`; «Reintentar» vuelve a pedir los datos.
- **CA-25** — Dado que cambia un filtro (mes, plan, deuda), cuando cambian las dependencias, entonces se vuelven a pedir los datos y una respuesta vieja que llegue tarde se descarta.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Montos con `Intl.NumberFormat('es-CO')` y la moneda de las preferencias del usuario; `COP` por defecto. | `conventions.md` → Dinero |
| RN-02 | Fechas en `es-CO`, zona `America/Bogota`. «Hoy» y el mes en curso se calculan en esa zona, nunca con `new Date().toISOString()` (UTC). | `conventions.md`; `architecture.md` → Zona horaria |
| RN-03 | Los códigos del dominio se traducen con una sola tabla; nunca se pintan crudos en las páginas. Si el backend agrega un código, se actualiza la tabla y `conventions.md` en el mismo commit. | `conventions.md` → Códigos del dominio |
| RN-04 | Color semántico fijo: ingresos y «me deben» → `success`; gastos y «yo debo» → `error`; avisos de presupuesto → `warning`; acción principal → `primary`. Solo colores del tema. | `conventions.md` → Diseño |
| RN-05 | Las piezas son presentacionales: no llaman servicios, no leen contextos de dominio y no deciden permisos. | `architecture.md` → Capas |
| RN-06 | Cargas con `Skeleton` o `CircularProgress`; vacíos con `EmptyState`. | `conventions.md` → Diseño |
| RN-07 | Los montos del backend siempre son positivos: el signo y el color los da el tipo (`I`/`G`, `D`/`A`), no el valor. | `architecture.md` → Contrato JSON |
| RN-08 | Cada archivo pasa los límites de ESLint del proyecto (`npm run lint` con 0 warnings). | `conventions.md` → Calidad |
| RN-09 | La verificación manual se hace en una página temporal `/data-display-demo` con datos que tienen la **forma exacta** del backend (montos numéricos positivos, fechas `yyyy-MM-dd`, códigos del modelo), para que al conectar las piezas al backend real no cambie nada. La página se borra al cerrar el feature. | C-07 |

## 5. Datos que se muestran

| Dato | Origen | Formato | HU |
|------|--------|---------|----|
| Montos | Campos numéricos de cada endpoint (`amount`, `balance`, `targetAmount`, …) | Moneda `es-CO` | HU-01, HU-05 |
| Moneda del usuario | La pasa la página; luego, preferencias del perfil (`profile`) (C-01) | Código ISO (`COP`, `USD`) | HU-01 |
| Fechas | Campos `yyyy-MM-dd` (`date`, `dueDate`, …) | «28 de nov de 2026» (C-03) | HU-02 |
| Códigos | `type`, `status`, `frequency`, `shared` de cada recurso | Etiqueta en español + color | HU-03 |
| Series de gráficas | Endpoints de `dashboard-reports` (`/reports/**`) | Lo define ese feature | HU-06 |

## 6. Pantallas y acciones

Este feature no agrega rutas definitivas. Para verificarlo se crea la ruta **temporal** `/data-display-demo` (solo exige sesión, sin ítem de menú) que se borra al cerrar el feature (C-07). Sus piezas las usan:

| Feature | Qué usa |
|---------|---------|
| `debts` | Encabezado, montos (yo debo / me deben), fechas, códigos de deuda, indicadores del resumen, carga de datos |
| `savings-plans` | Encabezado con volver, montos, códigos de plan, participante y aporte, indicadores de progreso |
| `dashboard-reports` | Indicadores del mes, tarjetas de gráficas, montos, «mes en curso» |
| `accounts-categories`, `transactions`, `budgets` | Montos, fechas, códigos, encabezado, «hoy» |

## 7. Dependencias

- **Necesita de:** `front-foundation` — `EmptyState`, tema (`theme.js`). `auth` — `useFetch` ya implementado.
- **Ofrece a:** `debts`, `savings-plans`, `dashboard-reports`, `accounts-categories`, `transactions`, `budgets`, `profile`.
- **Backend:** ninguno directo. Los códigos del dominio son los del modelo del backend (copiados en `conventions.md`).

## 8. Fuera de alcance

- Las gráficas concretas (barras, torta, líneas) y sus datos: son de `dashboard-reports`.
- Leer las preferencias del usuario del API: es de `profile` (C-01).
- Cambiar `useFetch` (C-06): queda pendiente de lo que acuerde la persona con A.

## 9. Preguntas abiertas

Ninguna. Resueltas en la Ronda 1 (C-01 a C-07).

## 10. Clarificaciones

### Ronda 1 — 2026-11-29

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿Con qué moneda se formatean los montos? (P-01) | A) La pasa la página, `COP` por defecto · B) Contexto global · C) Siempre `COP` | A: respeta que solo haya dos contextos globales; `profile` aportará la preferencia. | HU-01, CA-03, §5 |
| C-02 | ¿Decimales en `COP`? (P-02) | A) Sin decimales · B) Con 2 decimales | A: «$ 1.234.568», como se leen los pesos; otras monedas conservan sus decimales. | CA-01, CA-02, CA-05 |
| C-03 | ¿Formato de fecha? (P-03) | A) Corto «28/11/2026» · B) Medio · C) Largo | B: el formato medio de `es-CO` que da `Intl` es «28 de nov de 2026». | CA-06, §5 |
| C-04 | ¿Color de montos de deudas? (P-04) | A) Por tipo `D`/`A` · B) Prop de color libre | A: la regla de color queda en un solo lugar (`A` → `success`, `D` → `error`). | CA-04, RN-04 |
| C-05 | ¿Quién pone el botón de volver? (P-05) | A) El encabezado, con la ruta de vuelta · B) Cada página | A: todas las páginas de detalle se ven igual. | HU-04, CA-15 |
| C-06 | ¿Se simplifica `useFetch` a conceptos de S14–S16? (P-06) | A) Dejarlo y documentarlo · B) Simplificarlo | A por ahora: la persona lo hablará con A (Jhostin). Si deciden simplificarlo, se abre una revisión de esta spec. | HU-07, §8 |
| C-07 | ¿Cómo se verifica sin páginas que usen las piezas? (P-07) | A) Al usarlas en `debts` · B) Página demo temporal | B: página `/data-display-demo` con datos con la forma exacta del backend, para después usar las piezas con el backend sin errores. Se borra al cerrar. | RN-09, §6 |

**Cambios aplicados a la spec**

- CA-01, CA-02, CA-05: ejemplos con el formato real de `Intl` `es-CO` (sin decimales en `COP`).
- CA-03: la moneda la pasa la página.
- CA-04 y RN-04: tipos `D`/`A` además de `I`/`G`.
- CA-06: «28 de nov de 2026».
- CA-15: botón «Volver» en el encabezado.
- RN-09 nueva y §6: página temporal de verificación.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `conventions.md` → Dinero: agregar «`COP` sin decimales; el resto de monedas con sus decimales» y el formato de fecha «28 de nov de 2026». Se aplica en la tarea de `format` si la persona lo confirma al aprobar el plan.
