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

// TODO: fecha de hoy en America/Bogota como 'yyyy-MM-dd' (Intl con timeZone; nunca toISOString, que es UTC).
export function todayInBogota() {
  return '';
}

// TODO: { month, year } del mes en curso en America/Bogota.
export function currentMonthInBogota() {
  return { month: 0, year: 0 };
}
