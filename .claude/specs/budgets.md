# Presupuestos

Estado: Implementado. Responsable: Persona B.

- HU-01. Con FINANCE_READ, elegir mes/año y consultar tope, consumo, saldo, porcentaje y nivel de alerta por presupuesto.
- HU-02. Con FINANCE_WRITE, crear un presupuesto de categoría de gasto, editar su tope y eliminarlo con confirmación. Mostrar el motivo si ya existe para categoría y periodo.
- HU-03. Con FINANCE_WRITE, consultar sugerencias del mes anterior para el periodo elegido, ajustar los topes y confirmar el grupo. La lista de ejecución se actualiza al confirmar. Si no hay sugerencias, se indica y no se envía una confirmación vacía.

Mostrar carga, error y estado vacío. Usar el periodo actual en Bogotá por defecto. Mostrar el nivel devuelto por el backend. Mantener la ruta restringida a FINANCE_READ y ocultar acciones de escritura sin FINANCE_WRITE.

Fuentes: PRD y arquitectura del frontend, planes REST budgets y review-transactions-budgets. Fuera de alcance: cambios REST o dependencias nuevas.
