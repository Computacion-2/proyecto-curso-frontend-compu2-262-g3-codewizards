# Spec: <Nombre del feature>

| Campo | Valor |
|-------|-------|
| Slug | `<feature>` |
| Responsable | <Nombre> |
| Estado | Borrador |
| Última actualización | <AAAA-MM-DD> |
| Fuentes | `.claude/memory/prd.md`; backend: `specs/<x>.md`, `plan/<x>.md` |

## 1. Contexto y objetivo

<Qué podrá hacer la persona usuaria en la interfaz y qué requisito del taller cubre. 3–5 líneas.>

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| USER | `FINANCE_READ` / `FINANCE_WRITE` / `SAVINGS_MANAGE` | <...> |
| ADMIN | `ADMIN` | <...> |
| Sin permisos (`sin.permisos@icesi.edu.co`) | — | <redirección a `/forbidden` / 403> |

## 3. Historias de usuario

### HU-01: <título>
Como <rol> quiero <acción en la interfaz> para <beneficio>.

**Criterios de aceptación**

- **CA-01** — Dado <contexto>, cuando <acción>, entonces <lo que se ve: datos, mensaje, navegación>.
- **CA-02** — Dado que la carga está en curso / no hay datos / el API falla, cuando <...>, entonces <...>. *(estado)*
- **CA-03** — Dado <...>, cuando el API responde <400/403/404/409>, entonces <cómo se muestra>. *(error)*

### HU-02: <título>
...

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | <Regla de negocio que la interfaz debe reflejar (la valida el backend).> | backend `<feature>` RN-xx / RFxx |
| RN-02 | <Regla de interfaz: visibilidad, confirmación, formato.> | `conventions.md` / decisión |

## 5. Datos que se muestran

| Dato | Origen (endpoint y campo) | Formato | HU |
|------|---------------------------|---------|----|
| <Saldo actual> | `GET /accounts/{id}/balance` → `currentBalance` | `MoneyText` | HU-01 |

## 6. Pantallas y acciones

| Pantalla / acción | Ruta | Protección | Endpoint (plan del backend) | HU |
|-------------------|------|------------|-----------------------------|----|
| Listado de <recurso> | `/<recursos>` | `FINANCE_READ` | E1 `GET /<recursos>` | HU-01 |
| Crear <recurso> | (diálogo en el listado) | `FINANCE_WRITE` | E3 `POST /<recursos>` | HU-02 |
| Editar <recurso> | (diálogo) | `FINANCE_WRITE` | E4 `PUT /<recursos>/{id}` | HU-03 |
| Eliminar <recurso> | (confirmación) | `FINANCE_WRITE` | E5 `DELETE /<recursos>/{id}` | HU-04 |

## 7. Dependencias

- **Necesita de:** <feature del frontend> — <componente, hook o servicio>.
- **Ofrece a:** <feature> — <qué>.
- **Backend:** <features del backend cuyo contrato consume>.

## 8. Fuera de alcance

- <...>

## 9. Preguntas abiertas

- [NECESITA ACLARACIÓN] <pregunta concreta, con las opciones posibles si las hay>.

## 10. Clarificaciones

<Lo llena `sdd-clarify`.>
