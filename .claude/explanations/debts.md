# Explicación para la sustentación: `debts`

> Documento de estudio. Cuenta **qué** se hizo en el feature `debts` (Persona C), **cómo**, **por qué** y qué hace cada parte del código.
> Fecha: 2026-11-29 · Rama: `feature/front-debts`.

---

## 1. La idea en una frase

La persona registra lo que **debe** (`D`, «Yo debo») y lo que **le deben** (`A`, «Me deben»), y los **abonos** que van pagando cada deuda. El **backend** calcula cuánto falta y cierra la deuda (`C`) cuando llega a cero; el frontend **muestra** eso y nunca lo calcula.

Son dos pantallas:

| Ruta | Página | Qué tiene |
|------|--------|-----------|
| `/debts` | `DebtsPage` | Resumen (cuánto debo, cuánto me deben, «Por vencer»), filtros, tabla y «Nueva deuda» |
| `/debts/:debtId` | `DebtDetailPage` | Saldo (total, abonado, pendiente), datos, editar, eliminar y abonos |

**Rúbrica que toca:**

| # | Requisito | Peso | Qué aporta |
|---|-----------|------|-----------|
| 2 | Páginas | 15 % | Dos páginas completas con 8 componentes propios |
| 3 | Hooks | 10 % | `useState`, `useFetch`, `useForm`, `useParams`, `useNavigate`, `useAuth`, `useNotification` |
| 4 | Enrutamiento | 10 % | Ruta con parámetro `/debts/:debtId`, `useParams`, `useNavigate`, `Link` |
| 6 | Axios + JWT | 15 % | `debtService` con 11 endpoints; el token lo pone el interceptor |
| 7 | Rutas protegidas | 15 % | `FINANCE_READ` en la ruta; botones solo con `FINANCE_WRITE` |
| 8 | Diseño | 10 % | Colores con significado, carga, vacío, confirmaciones, todo botón con acción |

---

## 2. Qué se hizo (flujo SDD)

| Paso | Archivo | Resultado |
|------|---------|-----------|
| Specify | `.claude/specs/debts.md` | 10 historias, 44 criterios, 16 reglas; contrato sacado del backend real |
| Clarify | misma spec, §10 | 6 decisiones tuyas (C-01…C-06) |
| Plan | `.claude/plan/debts.md` | Componentes, formularios, errores y 21 pasos de verificación; lo aprobaste |
| Tasks | `.claude/tasks/debts.md` | T00…T11 |
| Implement | `src/…` + `debts-report.md` | T00…T10 hechas, cada una con lint, build y commit |

**Tus decisiones, para poder defenderlas:**

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | El listado muestra total y estado, no el pendiente | `GET /debts` no trae el pendiente; pedirlo fila por fila serían N peticiones |
| C-02 | 2 tarjetas + tarjeta «Por vencer» | Usa todo lo que da `/debts/summary` (RF22) |
| C-03 | Editar/Eliminar solo en el detalle | Clic en la fila = ver; menos lógica repetida |
| C-04 | Fechas con `min`/`max` | El calendario no deja elegir días que el backend rechazaría |
| C-05 | Rama desde data-display + ui-kit de Juan José | Tener todas las piezas ya, sin esperar a `dev` |
| C-06 | Filtros en el cliente | El backend no recibe filtros; se filtra el arreglo ya cargado |

---

## 3. Pieza por pieza

### 3.1 `services/debtService.js` (T01)

Una función `async` por endpoint. Todas usan `api` (la instancia de Axios con el interceptor que pone `Authorization: Bearer <token>`) y devuelven `res.data`.

```js
export async function getBalance(id) {
  const res = await api.get(`/debts/${id}/balance`);
  return res.data;
}
```

- **No hay `try/catch`**: el error sube a quien llama (la página), que decide cómo mostrarlo.
- `remove` y no `delete` porque `delete` es palabra reservada de JavaScript.
- Las páginas lo importan como `import * as debtService from '...'` y llaman `debtService.getAll()`: se lee claro de dónde viene cada función.

### 3.2 `DebtsPage` (T02–T05)

```jsx
const summary = useFetch(() => debtService.getSummary(), []);
const { data: debts, loading, error, reload } = useFetch(() => debtService.getAll(), []);
```

- **Dos cargas independientes**: si falla el resumen, la tabla igual se ve (y al revés).
- `[]` como dependencias: se piden una vez al entrar.
- **Tres estados** de la lista: error → `ErrorAlert`; sin deudas → `EmptyState` con «Nueva deuda»; si no → filtros + tabla.
- `COLUMNS` es una **constante fuera del componente**: no se crea de nuevo en cada render. Cada columna puede traer `render(row)` para pintar un `Chip` o un `MoneyText` en vez del texto crudo.

**Filtros (T04, C-06):**

```js
const [filters, setFilters] = useState(EMPTY_FILTERS);   // { type: '', status: '' }

function applyFilters(debts, filters) {
  return (debts ?? []).filter(
    (debt) => (!filters.type || debt.type === filters.type) && (!filters.status || debt.status === filters.status),
  );
}
```

`''` significa «Todas»: `!filters.type` es verdadero y la condición deja pasar todo. Cambiar un filtro solo cambia el estado → React vuelve a renderizar → `applyFilters` se vuelve a calcular. **No hay petición nueva**: es un dato derivado, no se guarda en otro `useState`.

`DebtFilters` recibe `filters` y `onChange` (componente controlado). Su `handleChange` usa el mismo truco que `useForm`:

```js
onChange({ ...filters, [name]: value });   // copia y cambia solo la clave "type" o "status"
```

**Crear (T05):**

```jsx
const [createOpen, setCreateOpen] = useState(false);
{createOpen ? <DebtFormDialog onClose={...} onSaved={handleCreated} /> : null}
```

Al guardar: cerrar, `summary.reload()` y `reload()` → los totales y la tabla se actualizan.

### 3.3 `DebtSummary` y `UpcomingDebtList` (T03)

- `DebtSummary` pinta dos `StatCard` (`MoneyText type="D"` en rojo, `type="A"` en verde) y una `Card` «Por vencer».
- `UpcomingDebtList` se usa **dos veces** con props distintas (vencidas en `error`, próximas en `warning`): por eso es un componente.
- Cada ítem es un `ListItemButton` con `onClick={() => onSelect(debt.debtId)}` → navega al detalle. `key={debt.debtId}`, nunca el índice.
- `EMPTY_LIST` es una constante de módulo: `summary?.overdueDebts ?? EMPTY_LIST` evita crear un arreglo nuevo en cada render.

### 3.4 `DebtFormDialog` y `DebtPaymentFormDialog` (T05, T09)

Son el corazón de los formularios. Pasos de `save`:

1. **Validación del cliente** (solo lo obvio, mismo mensaje del backend). Si falla, `setFieldErrors` y **no** se llama al API.
2. `setSubmitting(true)` → el botón muestra carga y los campos se deshabilitan.
3. Se arma el **body con los campos exactos del DTO** (`toBody`): `Number(totalAmount)` porque el input da texto; descripción vacía → `null`.
4. Éxito → `notify('Deuda creada.', 'success')` y `onSaved()`.
5. Error:
   - 403 → notificación `warning`; 404 → notificación `error` y `onSaved()` (cierra y recarga).
   - Resto (400) → `setFieldErrors(getFieldErrors(error))` pone cada mensaje bajo su campo y `setFormError(getErrorMessage(error))` lo muestra en el `Alert` del diálogo.
6. `finally` → `setSubmitting(false)` pase lo que pase.

**¿Por qué funcionan los errores por campo sin traducir nada?** Porque cada `TextField` tiene `name` igual al campo del backend (`counterparty`, `totalAmount`…). Si el backend responde `errors: { totalAmount: '...' }`, cae justo en `errors.totalAmount`.

**El truco de montarlo solo cuando está abierto:**

```jsx
const { values, ... } = useForm(toFormValues(debt));
```

`useForm` usa `useState(initialValues)`, que **solo lee el valor inicial la primera vez que se monta**. Si el diálogo estuviera siempre montado, al abrirlo por segunda vez mostraría lo escrito antes. La primera idea fue reiniciarlo con `useEffect`, pero ESLint lo prohíbe (`set-state-in-effect`: cambiar estado dentro de un efecto provoca renders de más). Solución: la página lo pone **solo cuando está abierto** (`{createOpen ? <DebtFormDialog …/> : null}`). Cerrar = desmontar = se borra su estado; abrir = montar = arranca limpio.

**Fechas (C-04):** `htmlInput: { min: debt.originDate, max: todayInBogota() }` en el abono. Es **ayuda**, no seguridad: si alguien escribe la fecha a mano, el backend igual la rechaza y su mensaje se ve en el `Alert`.

### 3.5 `DebtDetailPage` (T06–T08)

```jsx
const { debtId } = useParams();                                    // "1" de /debts/1
const debtFetch = useFetch(() => debtService.getById(debtId), [debtId]);
const balanceFetch = useFetch(() => debtService.getBalance(debtId), [debtId]);
```

- `[debtId]`: si cambia la URL (otra deuda), se vuelve a pedir.
- **404** (deuda que no existe o es de otro usuario) → `DebtNotFound`: «No encontramos este recurso» + «Volver a deudas». El backend responde 404 y no 403 para no revelar que la deuda existe.
- **Eliminar**: `ConfirmDialog` → `debtService.remove` → «Deuda eliminada.» y `navigate('/debts')`. Si tiene abonos, el backend responde **409** y se muestra su `detail`: «No se puede eliminar una deuda que tiene abonos.».
- `reloadAll()` recarga deuda y saldo. Se usa después de editar y después de cualquier cambio en abonos, porque el **estado P/C puede cambiar** (cerrar al llegar a cero, reabrir al corregir).

**Componentes separados en el mismo archivo** (`DebtNotFound`, `DebtHeaderActions`, `DebtDetailContent`): ESLint limita la **complejidad ciclomática a 10** (cada `if`, `?:`, `&&`, `??`, `?.` suma un camino). Al separar, cada función tiene menos caminos y se lee mejor. Están al nivel del módulo, **no dentro** de otro componente (eso haría que React los recree en cada render).

### 3.6 `DebtBalanceCards` y `DebtInfoCard` (T06)

- Tres `StatCard`: total (`primary`), abonado (`success`), pendiente (`warning` si > 0, `success` si 0).
- `DebtInfoCard` muestra `Skeleton` mientras carga y «Sin descripción» si viene vacía.
- Los códigos se traducen con `getCodeInfo(DEBT_TYPES, debt.type)` → `{ label: 'Yo debo', color: 'error' }`.

### 3.7 `DebtPaymentsSection` (T08–T10)

Carga **sus propios** abonos con `useFetch` y, cuando cambian, llama a `onChanged()` para que la página recargue saldo y estado. Es **comunicación hijo → padre con un callback**.

```js
// formPayment: undefined = diálogo cerrado; null = registrar; abono = editar.
const [formPayment, setFormPayment] = useState(undefined);
```

Un solo estado cubre tres situaciones. `setFormPayment(null)` abre «Registrar abono»; `setFormPayment(row)` abre «Editar abono» con sus datos.

- «Registrar abono» solo si `canWrite && debt.status === 'P'`: una deuda cerrada no tiene saldo que abonar.
- Editar y eliminar abonos **sí** se permiten en deudas cerradas: corregir un abono puede reabrirla.
- `buildColumns(canWrite, onEdit, onDelete)` agrega la columna de acciones solo con permiso. Los `IconButton` llevan `Tooltip` y `aria-label` (accesibilidad: un icono solo no dice qué hace).

### 3.8 Permisos

```js
const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
```

- La **ruta** ya exige `FINANCE_READ` (`ProtectedRoute` en `router.jsx`): `sin.permisos` va a `/forbidden`.
- Los **botones** de escritura se **ocultan** sin `FINANCE_WRITE`.
- Pero **quien decide es el backend**: si igual llega un 403, se muestra como notificación `warning`.

---

## 4. Cómo viaja un abono (de punta a punta)

1. Clic en «Registrar abono» → `setFormPayment(null)` → se monta `DebtPaymentFormDialog`.
2. Escribe 40000 y hoy → `handleChange` actualiza `values` (`{ ...prev, [name]: value }`).
3. «Guardar» → `handleSubmit(save)` hace `preventDefault()` y llama `save(values)`.
4. `save` valida → `createPayment(1, { amount: 40000, date: '2026-11-29' })`.
5. Axios → interceptor agrega el token → `POST /debts/1/payments`.
6. Backend bloquea la deuda, suma, verifica que no pase del pendiente, guarda y recalcula el estado → 201.
7. `notify('Abono registrado.')` → `onSaved()` → la sección cierra el diálogo y hace `reload()` de abonos → `onChanged()` → la página hace `reloadAll()` → las tarjetas muestran el nuevo pendiente.

---

## 5. Decisiones y problemas

| Situación | Qué se hizo | Por qué |
|-----------|-------------|---------|
| En `dev` el ui-kit eran stubs | Rama desde data-display + merge del ui-kit de Juan José (C-05) | Tener `DataTable`, `FormDialog`, `ConfirmDialog` y `useForm` completos |
| Conflicto en `AGENTS.md` al fusionar | Se conservaron las dos filas | Cada rama actualizó la tabla de estado |
| «Nueva deuda» sin diálogo en T02 | Se agregó recién en T05 | Un botón sin acción incumple el requisito 8 |
| Reiniciar el formulario con `useEffect` | Montar el diálogo solo cuando está abierto | ESLint `set-state-in-effect` |
| Complejidad > 10 en el detalle y en abonos | Componentes pequeños en el mismo archivo | Regla `complexity` de ESLint |
| El listado no trae el pendiente | Se muestra en el detalle y en «Por vencer» (C-01) | No hacer N peticiones ni pedir cambios al backend |

---

## 6. Preguntas probables en la sustentación

**¿Por qué el frontend no calcula el pendiente (total − abonos)?**
Porque la fuente de verdad es el backend: él bloquea la deuda, valida sobrepagos con dos abonos al mismo tiempo y cierra/reabre la deuda. Si el frontend calculara, podría mostrar algo distinto a lo guardado.

**¿Qué pasa si dos personas abonan a la vez?**
El backend bloquea la deuda (`PESSIMISTIC_WRITE`); como máximo se guarda un abono que deje el saldo en cero o más. El otro recibe 400 y la pantalla muestra el mensaje.

**¿Por qué `useFetch` y no `useEffect` + `useState` en la página?**
Porque es la convención del proyecto: un solo hook que maneja `data`, `loading`, `error`, `reload` y descarta respuestas viejas. Cada página no repite esa lógica.

**¿Qué diferencia hay entre ocultar un botón y proteger la ruta?**
La ruta (`ProtectedRoute`) impide entrar a la página. Ocultar el botón es solo comodidad. La seguridad real es del backend, que responde 403.

**¿Por qué 404 y no 403 cuando Mateo abre la deuda de Laura?**
Para no confirmar que esa deuda existe. Para Mateo, es como si no existiera.

**¿Por qué los filtros no llaman al API?**
`GET /debts` no acepta parámetros y ya trajo todo. Filtrar en memoria es instantáneo; `applyFilters` es una función pura que se recalcula en cada render.

**¿Por qué `key={debt.debtId}` y no el índice?**
Si la lista cambia de orden o se borra un elemento, con el índice React confunde qué elemento es cuál. El `id` es estable.

**¿Qué es `slotProps={{ htmlInput: { min, max } }}`?**
La forma de MUI 9 de pasar atributos al `<input>` real. `min`/`max` en un `type="date"` limitan el calendario del navegador.

**¿Por qué `Number(values.totalAmount)` al enviar?**
Un `TextField type="number"` igual entrega texto (`"100000"`). El DTO espera un número.

---

## 7. Estado del feature

| Tarea | Código | Lint/Build | Recorrido en navegador |
|-------|--------|------------|------------------------|
| T00 Rama + ui-kit | ✅ | ✅ | — |
| T01 `debtService` | ✅ (contrato probado con `curl`) | ✅ | — |
| T02 Listado | ✅ | ✅ | ⏳ |
| T03 Resumen | ✅ | ✅ | ⏳ |
| T04 Filtros | ✅ | ✅ | ⏳ |
| T05 Crear | ✅ (400 probados con `curl`) | ✅ | ⏳ |
| T06 Detalle | ✅ | ✅ | ⏳ |
| T07 Editar/eliminar deuda | ✅ (409 probado con `curl`) | ✅ | ⏳ |
| T08 Lista de abonos | ✅ | ✅ | ⏳ |
| T09 Registrar/editar abono | ✅ | ✅ | ⏳ |
| T10 Eliminar abono | ✅ | ✅ | ⏳ |
| T11 Verificación final | — | — | ⏳ |

Para cerrar: con el backend recién iniciado y `npm run dev`, seguir los pasos 1–21 de §12 del plan con `laura.perez`, `mateo.rios`, `admin.sistema` y `sin.permisos`. Luego se marca T11 y los documentos pasan a `Implementado`.
