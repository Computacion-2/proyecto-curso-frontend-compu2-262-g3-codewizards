/**
 * Formateo de dinero y fechas (zona del negocio: America/Bogota).
 * Responsable: Persona C
 */
// TODO: Intl.NumberFormat('es-CO', { style: 'currency', currency }).
export function formatMoney(value, currency = 'COP') {
  return `${currency} ${value ?? 0}`;
}

// TODO: Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota' }).
export function formatDate(value) {
  return value ?? '';
}
