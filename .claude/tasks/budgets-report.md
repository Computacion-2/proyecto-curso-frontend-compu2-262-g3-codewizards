# Informe de budgets

## Reutilización

Axios compartido, DataTable, FormDialog, ConfirmDialog, useFetch, useForm, useAuth, MoneyText, PageHeader, códigos de dominio y formatos de Bogotá. Se conservan las rutas y su protección. Los DTOs se contrastaron con origin/develop del backend local (1cbf2be).

## Verificación

- ESLint 0 errores/avisos y build correcto. Vite mantiene el aviso de tamaño del paquete.
- Navegador con Laura y el API real: periodo actual, estado vacío, carga de sugerencias, modificación de tope, confirmación del lote, visualización de ejecución y edición de un presupuesto.
- REST con la misma instancia de prueba: conflicto 409 por duplicado y eliminación 204.
- Pendiente comprobar todos los estados visuales de alerta, alta directa y permisos en navegador.
