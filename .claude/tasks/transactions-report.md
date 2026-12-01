# Informe de transactions

## Reutilización

Axios compartido, DataTable, FormDialog, ConfirmDialog, useFetch, useForm, useAuth, MoneyText, PageHeader, códigos de dominio y formatos de Bogotá. Se conservan las rutas y su protección. Los DTOs se contrastaron con origin/develop del backend local (1cbf2be).

## Verificación

- ESLint (`npm run lint --max-warnings 0`): 0 errores, 0 warnings; `npm run build` correcto (Vite mantiene el aviso de chunk > 500 kB).
- Ajustes aplicados antes del cierre (`fix(transactions)`): cierre automático de `FinanceForm` en `403`, atributos `min: 0` y `step: '0.01'` en campos numéricos (`FinanceFields`), conservación de `0` al enviar (`transactionBody`, `recurringBody`, `confirmBody`) para activar la validación `@Positive`, y color semántico en `MoneyText` usando `row.categoryType`.
- Recorrido E2E completo en navegador (`http://127.0.0.1:15173` → backend real en `127.0.0.1:18080`, 2026-12-01):
  - `/transactions` con `laura.perez`: paginación `1–20 de 27` ↔ `21–27 de 27`, todos los filtros (`Cuenta`, `Categoría`, `Tipo`, `Desde`/`Hasta` válido e inválido con alerta preventiva), ordenamientos (`date,desc`, `date,asc`, `amount,desc`), validación `400` con `Monto = 0` («El monto debe ser mayor que cero.») y soporte en ingreso («El soporte solo aplica a movimientos de gasto.»), y ciclo crear (`1550.50`) / editar / eliminar (`204`).
  - `/recurring` con `laura.perez`: filtro por estado (`A`/`S`/`B`/Todos), exclusión de cuenta archivada al crear, prellenado de `cutoffDate` y `nextDate`, validación `400` con `0`, editar a `Suspendido` (oculta «Confirmar»), eliminar sin historial (`204`), conflicto `409` al confirmar con ocurrencia distinta, confirmación correcta (`201`, genera movimiento en `/transactions` y avanza `nextDate`), conflicto `409` al eliminar recurrente con movimiento asociado y limpieza final de datos de prueba.
  - Vista móvil (`375x812`) en `/transactions` y `/recurring` sin overflow horizontal ni errores de consola.
  - Seguridad con `sin.permisos`: `/transactions` y `/recurring` redirigen a `/forbidden` (403).
- Pendientes: ninguno para `transactions`; documentos cerrados en `Implementado`.
