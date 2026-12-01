# Informe de transactions

## Reutilización

Axios compartido, DataTable, FormDialog, ConfirmDialog, useFetch, useForm, useAuth, MoneyText, PageHeader, códigos de dominio y formatos de Bogotá. Se conservan las rutas y su protección. Los DTOs se contrastaron con origin/develop del backend local (1cbf2be).

## Verificación

- ESLint 0 errores/avisos y build correcto. Vite mantiene el aviso de tamaño del paquete.
- Navegador con Laura y el API real: tabla de movimientos, alta y edición, filtro por tipo, alta de recurrente y confirmación. El error de fecha de corte vacía se mostró por campo y el alta funcionó al prellenarla.
- REST con la misma instancia de prueba: segunda página filtrada y ordenada, borrado de un movimiento y 409 al reconfirmar la ocurrencia o borrar un recurrente con historial.
- Pendiente ampliar el recorrido visual a todos los filtros, botones de paginación con más de 20 filas y permisos en navegador.
