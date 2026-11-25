/**
 * Códigos del dominio que devuelve el API → etiqueta en español (y color del tema cuando aplica).
 * Tabla completa en .claude/memory/conventions.md («Dinero, fechas y códigos del dominio»).
 * Responsable: Persona C
 *
 * TODO: completar todas las tablas de la convención.
 */
export const CATEGORY_TYPES = {
  I: { label: 'Ingreso', color: 'success' },
  G: { label: 'Gasto', color: 'error' },
};
