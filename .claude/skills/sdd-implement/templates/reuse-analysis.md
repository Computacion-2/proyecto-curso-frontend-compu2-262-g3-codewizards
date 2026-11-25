# Informe de implementación: <Nombre del feature>

| Campo | Valor |
|-------|-------|
| Slug | `<feature>` |
| Rama | `feature/front-<feature>` |
| Fecha de inicio | <AAAA-MM-DD> |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `DataTable` | `components/` | listado |
| `useFetch` | `hooks/` | carga de datos |
| <servicio / util / patrón de página> | <ruta> | <uso> |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `xService` | `services/` | agregar `getBalance(id)` |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| <...> | <...> |

### Contradicciones entre el código, la memoria y el backend

- <Ninguna / descripción y propuesta>.

### Impacto en el plan

- <Ninguno / cambio propuesto al plan, pendiente de aprobación>.
