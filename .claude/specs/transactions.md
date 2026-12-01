# Movimientos y recurrentes

Estado: Implementado. Responsable: Persona B.

- HU-01. Con FINANCE_READ, consultar movimientos por cuenta, categoría, tipo y fechas, ordenar por fecha o monto y navegar entre páginas.
- HU-02. Con FINANCE_WRITE, crear, editar y eliminar movimientos propios. Mostrar validaciones por campo y pedir confirmación antes de eliminar.
- HU-03. Con FINANCE_READ, consultar recurrentes y filtrar por estado. Mostrar frecuencia y próxima fecha.
- HU-04. Con FINANCE_WRITE, crear, editar, eliminar y confirmar recurrentes. Una confirmación correcta registra un movimiento y actualiza el listado. Mostrar el mensaje del backend si una ocurrencia ya fue confirmada.

Cada lista muestra carga, error recuperable o estado vacío. Quien carece de FINANCE_READ no entra a las rutas. Quien carece de FINANCE_WRITE puede consultar pero no ve acciones de escritura. En creación solo se ofrecen cuentas activas. El backend decide si una cuenta, categoría u ocurrencia es válida y controla fechas futuras y conflictos.

Fuentes: PRD y arquitectura del frontend, planes REST transactions y review-transactions-budgets del backend. Fuera de alcance: cambios REST, nuevas dependencias y cambios de sesión.
