# Convenciones (Frontend)

## Idioma

- Código (componentes, funciones, variables, props, archivos), commits y nombres de rama: **inglés**.
- Todo texto visible para el usuario (títulos, botones, mensajes, `helperText`, notificaciones), comentarios de encabezado, specs, planes y tareas: **español con tildes**.
- Los mensajes de error del backend (`detail`, `errors`) ya vienen en español: se muestran tal cual, sin reescribirlos.

## Archivos y nombres

| Elemento | Convención | Ejemplo |
|----------|------------|---------|
| Componente | `PascalCase.jsx`, un componente por archivo, `export default function` | `ConfirmDialog.jsx` |
| Página | `pages/<feature>/<Nombre>Page.jsx` | `pages/debts/DebtDetailPage.jsx` |
| Componente propio de una página | `pages/<feature>/components/<Nombre>.jsx` | `pages/accounts/components/AccountForm.jsx` |
| Hook | `hooks/use<Nombre>.js`, `export default function` | `useFetch.js` |
| Servicio | `services/<recurso>Service.js`, exports con nombre | `accountService.js` |
| Contexto | objeto en `context/<X>Context.js`, provider en `context/<X>Provider.jsx` | `AuthContext.js` + `AuthProvider.jsx` |
| Utilidad | `utils/<tema>.js`, exports con nombre, funciones puras | `utils/format.js` |
| Constantes | `UPPER_SNAKE_CASE` | `TOKEN_KEY`, `DOMAIN_CODES` |
| Rutas del frontend | inglés, plural, kebab-case, iguales al recurso del backend | `/savings-plans/:planId` |

- Imports en este orden, separados por una línea: React → librerías (`react-router`, `@mui/*`) → módulos propios (`../services`, `../hooks`, `../components`).
- Rutas relativas (no hay alias `@/`).
- Cada archivo empieza con un comentario JSDoc corto: qué hace, **responsable** y, en componentes, sus props.

## Componentes

- Solo componentes de función. Props desestructuradas en la firma; valores por defecto en la desestructuración (`{ loading = false }`), nunca objetos o arreglos literales como default (`@eslint-react/no-unstable-default-props`).
- **Componentes reutilizables** (`components/`): presentacionales. No importan servicios ni `useAuth`; reciben datos y callbacks por props (`onConfirm`, `onSubmit`, `onRowClick`). Se suben a `components/` solo cuando los usan dos features o más.
- **Páginas:** orquestan datos (`useFetch`), acciones (servicios), permisos (`hasPermission`), notificaciones y navegación. Si una página pasa los límites de ESLint (120 líneas por función, 250 por archivo, complejidad 10), se divide en componentes en `pages/<feature>/components/`.
- Listas: `key` estable (el `id` del recurso), nunca el índice.
- Renderizado condicional con ternario a `null` o `Boolean(x) &&`; nunca `{count && ...}` con números (`no-leaked-conditional-rendering`).
- No se definen componentes dentro de otros componentes.

## Hooks

- La carga de datos de una página se hace con `useFetch`, no con `useEffect` + `useState` sueltos en la página.
- Todo `useEffect` declara sus dependencias completas (`react-hooks/exhaustive-deps` es error) y limpia lo que crea (listeners, timers, interceptores, `AbortController`).
- Un hook personalizado se crea cuando la lógica con estado se repite en dos sitios o cuando aísla una responsabilidad clara (sesión, formulario, carga). Si no llama a otro hook, no lleva el prefijo `use`.
- Valores de contexto memorizados con `useMemo` y callbacks que salen del provider con `useCallback` (`no-unstable-context-value`).

## Servicios y API

- Siempre a través de `api` (`api/axiosClient.js`); nunca `axios` ni `fetch` directo.
- Rutas sin `/rest` (ya está en `baseURL`). Query params con `{ params }`, no concatenados en la URL.
- Nombres de funciones por operación:

| Operación | Nombre | Ejemplo |
|-----------|--------|---------|
| Listar | `getAll(params?)` | `api.get('/transactions', { params })` |
| Consultar por id | `getById(id)` | `api.get(`/accounts/${id}`)` |
| Crear | `create(body)` | `api.post('/accounts', body)` |
| Actualizar | `update(id, body)` | `api.put(`/accounts/${id}`, body)` |
| Eliminar | `remove(id)` (`delete` es palabra reservada) | `api.delete(`/accounts/${id}`)` |
| Sub-recurso o acción | verbo + recurso | `getBalance(id)`, `confirm(id)`, `getPayments(debtId)`, `acceptInvitation(planId)` |

- Cada función es `async`, devuelve `res.data` y **no** captura errores.
- El body tiene exactamente los campos del request DTO del backend (ver su plan); nada de campos extra ni del dueño.

## Formularios

- Controlados, con `useForm(initialValues)`: `values`, `errors`, `handleChange`, `setFieldErrors`, `reset`.
- `TextField` de MUI con `name` igual al campo del backend (`amount`, `categoryId`) para que `errors[name]` de `ProblemDetail` caiga en su `helperText` sin traducción.
- Validación del cliente solo para lo obvio (obligatorio, formato, número positivo), con el **mismo mensaje** que el backend. La validación que cuenta es la del servidor.
- Mientras se envía: botón con `loading`, campos y botón de cancelar deshabilitados. Al terminar con éxito: cerrar el diálogo, notificación `success`, `reload()` del listado.
- Acciones destructivas o irreversibles (eliminar, cerrar plan, retirar aporte, confirmar recurrente) pasan por `ConfirmDialog`.
- Fechas en `<TextField type="date">` con valor `yyyy-MM-dd`; montos con `type="number"` y `inputProps={{ min: 0, step: '0.01' }}`; relaciones con `Select` cargado desde su servicio.

## Errores y notificaciones

Seguir la tabla de [`architecture.md`](architecture.md#manejo-de-errores-del-api). En código:

```jsx
try {
  await accountService.create(values);
  notify('Cuenta creada.', 'success');
  closeDialog();
  reload();
} catch (error) {
  setFieldErrors(getFieldErrors(error));
  setFormError(getErrorMessage(error));
}
```

- No se usan `alert`, `confirm` ni `console.log` (ESLint los prohíbe). `console.error` solo en errores inesperados de programación.
- Textos de éxito: oración corta en pasado y con punto («Movimiento eliminado.»).

## Autorización en la UI

- Rutas protegidas como en el router (`architecture.md#rutas`); el menú (`navItems.js`) declara el mismo `role` o `permission` que su ruta.
- Botones de escritura (crear, editar, eliminar) solo si `hasPermission(user, FINANCE_WRITE)`; las categorías globales y los catálogos los gestiona el ADMIN: `hasRole(user, ADMIN)` y, en categorías, el permiso `CATALOG_ADMIN` (un ADMIN sin `FINANCE_WRITE` solo crea globales). Se ocultan, no se dejan visibles sin acción.
- Las constantes vienen de `utils/authorities.js` (`ROLES`, `PERMISSIONS`); no se escriben strings como `'ROLE_ADMIN'` en las páginas.

## Diseño

- **Solo MUI** con el tema de `theme/theme.js`. Estilos con la prop `sx` usando tokens del tema (`color: 'success.main'`, `p: 2`, `borderRadius: 1`).
- Prohibido: colores hex o `rgb()` fuera de `theme.js`, atributo `style`, archivos `.css` nuevos (solo existe `index.css`), otras librerías de UI.
- Semántica de color fija: ingresos y «me deben» → `success`; gastos y «yo debo» → `error`; avisos de presupuesto → `warning`; acción principal → `primary`.
- Espaciado con la escala del tema (múltiplos de 8 px). Títulos de página con `PageHeader` (`variant="h4"`), tarjetas con `Card`.
- **Todo botón o enlace tiene una acción** (navegar, abrir diálogo, enviar). Nada decorativo con apariencia clicable.
- Feedback en todo elemento interactivo: hover y foco (los da MUI, no se quitan), `disabled` cuando la acción no aplica, `loading` mientras espera al API. Las cargas de página muestran `Skeleton` o `CircularProgress`, y los listados vacíos, `EmptyState` con una acción.
- Identidad: sin logo de imagen; icono de `@mui/icons-material` + «Finanzas Personales». `ErrorAlert` muestra el 403 como `warning` y sin «Reintentar».
- Navegación: menú lateral con el ítem activo resaltado (`NavLink`), título de página visible, botón de volver en las páginas de detalle.

## Dinero, fechas y códigos del dominio

- Montos con `MoneyText` o `formatMoney(value, currency)` (`Intl.NumberFormat('es-CO')`). Los montos se muestran siempre en `COP` («$ 1.234.568»): el backend guarda solo números y no convierte entre monedas, así que la moneda elegida en el perfil es informativa y no cambia cómo se ven los montos. La función admite otras monedas por si algún día se convierte («US$ 1.234,50»).
- Fechas `yyyy-MM-dd` del backend con `formatDate` → «28 de nov de 2026» (formato medio de `es-CO`; el día no se corre por la zona horaria).
- «Hoy» y el mes en curso con `todayInBogota()` / `currentMonthInBogota()` de `utils/format`; nunca `new Date().toISOString().slice(0, 10)`.
- Los códigos que devuelve la API se traducen con `constants/domainCodes.js`; nunca se pintan crudos (`'G'`, `'accepted'`):

| Campo | Valores |
|-------|---------|
| `Category.type` | `I` Ingreso · `G` Gasto |
| `FinancialAccount.status` | `A` Activa · `R` Archivada |
| `RecurringTransaction.frequency` | `S` Semanal · `Q` Quincenal · `M` Mensual · `T` Trimestral · `SM` Semestral · `A` Anual |
| `RecurringTransaction.status` | `A` Activo · `S` Suspendido · `B` Descontinuado |
| `Debt.type` | `D` Yo debo · `A` Me deben |
| `Debt.status` | `P` Pendiente · `C` Cerrada |
| `SavingsPlan.shared` | `S` Compartido · `N` Individual |
| `SavingsPlan.status` | `A` Activo · `C` Cerrado · `R` Archivado |
| `PlanParticipant.status` | `invited` Invitado · `accepted` Aceptado · `rejected` Rechazado · `withdrawn` Retirado |
| `PlanContribution.status` | `A` Activo · `R` Retirado |
| `BudgetExecution.alertLevel` | `OK` En rango · `NEAR` Cerca del tope · `EXCEEDED` Excedido |

En `domainCodes.js` cada tabla es `{ código: { label, color } }` y se lee con `getCodeInfo(TABLA, código)` (un código desconocido se muestra tal cual, en gris). Color del `Chip`: activo, aceptado, ingreso y «me deben» → `success`; gasto, «yo debo» y rechazado → `error`; pendiente, invitado y suspendido → `warning`; compartido → `primary`; cerrado, archivado, retirado, individual y las frecuencias → `default`. Niveles de presupuesto: en rango → `success`; cerca del tope → `warning`; excedido → `error`.

Si el backend agrega un código, se actualiza esta tabla y `domainCodes.js` en el mismo commit.

## Calidad (ESLint)

- `npm run lint` (`eslint . --max-warnings 0`) termina sin errores ni warnings antes de cada commit.
- No se bajan reglas ni se agregan `eslint-disable`. Ya no hay excepciones: los servicios que eran stubs están implementados y `src/` no tiene ningún `eslint-disable`.
- Reglas propias (además de los presets): `eqeqeq`, `curly`, `prefer-const`, `no-var`, `no-console` (salvo `error`), `no-alert`, `no-nested-ternary`, `no-param-reassign`, `prefer-template`, `complexity ≤ 10`, `max-depth ≤ 3`, `max-params ≤ 4`, `max-lines ≤ 250`, `max-lines-per-function ≤ 120`, `react-hooks/exhaustive-deps` como error y `react-refresh/only-export-components`.

## Verificación

No hay pruebas automatizadas en el alcance (ver `prd.md`). Cada tarea se verifica con:

1. `npm run lint` sin errores ni warnings.
2. `npm run build` sin errores.
3. **Recorrido manual** contra el backend real (`dev`, base recién iniciada) en `http://localhost:5173`, con los usuarios semilla del `prd.md`: el camino feliz y los errores del criterio de aceptación (400 con errores por campo, 403, 404, 409) y, cuando aplique, con `laura.perez`, `admin.sistema` y `sin.permisos`. Se anota en la tarea qué se comprobó.

## Git

- Ramas `feature/front-<slug>` desde `dev` (si el slug ya empieza por `front-`, no se repite: `feature/front-foundation`). PR hacia `dev`, revisado por otro integrante; se fusiona con *merge commit* o *rebase* (no *squash*). Nunca directo a `main`.
- Conventional Commits en inglés, un commit por tarea, con su id: `feat(debts): add payments table to debt detail (debts T04)`.
- `.env` no se versiona; `.env.example` sí.
- Los agentes no hacen `git push`, no abren PR y no fusionan: eso lo hace la persona.
