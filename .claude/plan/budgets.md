# Plan de presupuestos

Estado: Implementado. Responsable: Persona B. Base: feature/front-accounts-categories.

1. Completar budgetService.js. Implementar GET/POST /budgets, GET/PUT/DELETE por ID, GET /budgets/{id}/execution, GET /budgets/execution, GET /budgets/suggestions y POST /budgets/suggestions/confirm sobre la instancia Axios existente.
2. En /budgets, cargar ejecución por month y year con useFetch y los valores iniciales de currentMonthInBogota. Identificar filas por budgetId. Mostrar capAmount, consumedAmount, availableAmount, percentage y exceededAmount cuando corresponda con MoneyText. Usar BUDGET_ALERT_LEVELS y LinearProgress acotado entre 0 y 100, manteniendo visible el porcentaje real.
3. Crear con categoryId (categorías tipo G), month, year y capAmount. Editar solo capAmount. Reusar FormDialog, useForm y ConfirmDialog. Mantener el periodo y recargar la ejecución tras una mutación.
4. Consultar sugerencias para el periodo seleccionado. Permitir ajustar topes con una lista simple, y confirmar con { month, year, items: [{ categoryId, capAmount }] }. Bloquear el envío vacío y dejar el diálogo abierto en caso de error. No recalcular la sugerencia en el cliente.
5. Mantener FINANCE_READ para la ruta y FINANCE_WRITE para mutaciones. Presentar 400 por campo o aviso, 403 como permiso, 404 recargando y 409 con detalle del servidor.
6. Verificar con lint y build. En navegador con el backend dev, cambiar periodo, comprobar vacío y ejecución, crear, editar y eliminar, comprobar conflicto por categoría y periodo repetidos, ajustar y confirmar sugerencias. Comprobar usuario sin permisos y vista móvil.

