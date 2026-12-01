# Informe de budgets

## Reutilización

Axios compartido, DataTable, FormDialog, ConfirmDialog, useFetch, useForm, useAuth, MoneyText, PageHeader, códigos de dominio y formatos de Bogotá. Se conservan las rutas y su protección. Los DTOs se contrastaron con origin/develop del backend local (1cbf2be).

## Verificación

- ESLint (`npm run lint --max-warnings 0`): 0 errores, 0 warnings; `npm run build` correcto (Vite mantiene el aviso de chunk > 500 kB).
- Ajustes aplicados antes del cierre (`fix(budgets)`): validación de año de 4 dígitos (`1000–9999`) alineada con `PeriodPolicy` del backend, uso de arreglo constante `EMPTY` y conservación de `0` al enviar `capAmount` (`BudgetDialogs`, `BudgetSuggestions`) para activar la validación `@Positive`.
- Recorrido E2E completo en navegador (`http://127.0.0.1:15173` → backend real en `127.0.0.1:18080`, 2026-12-01):
  - Periodo inicial (`diciembre 2026`): estado vacío («No hay presupuestos en este periodo.»); año inválido `202` muestra alerta preventiva («Ingresa un año válido (4 dígitos).»), deshabilita botones y no dispara peticiones `400`; `enero 2025` muestra diálogo de sugerencias vacío con solo «Cerrar».
  - Estados visuales de alerta: `octubre 2026` mostró `En rango` (`8,75 %`, verde) y `Cerca del tope` (`82,5 %`, warning); `noviembre 2026` con tope `$ 100` sobre consumo `$ 253` mostró `Excedido` (`253 %`, rojo) con exceso `$ 153` y disponible `-$ 153`.
  - CRUD directo y validaciones: selector limitado a categorías de gasto (`G`), `Tope = 0` devuelve `400` por campo («El tope debe ser mayor que cero.»), duplicado en `octubre 2026` devuelve `409` en el diálogo («Ya existe un presupuesto para esa categoría en ese mes y año.»), edición solo de `Tope` y eliminación vía `ConfirmDialog` (`204`).
  - Flujo de sugerencias (`diciembre 2026`): carga desde `2026-11` (`Gimnasio y Deporte`), ajuste a `150000`, confirmación (`201`, «Presupuestos creados.»), verificación posterior de estado vacío en `Sugerencias` al existir ya presupuesto en el periodo y limpieza final (`204`).
  - Vista móvil (`375x812`) sin overflow horizontal ni errores de consola; usuario `sin.permisos` en `/budgets` redirige a `/forbidden` (`403`).
- Pendientes: ninguno para `budgets`; documentos cerrados en `Implementado`.
