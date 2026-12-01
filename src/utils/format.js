/**
 * Formateo de dinero y fechas (zona del negocio: America/Bogota). Funciones puras, sin React.
 * Responsable: Persona C
 *
 * - formatMoney(1234567.5) → «$ 1.234.568» (COP sin decimales); formatMoney(1234.5, 'USD') → «US$ 1.234,50».
 * - formatDate('2026-11-28') → «28 de nov de 2026» (el día nunca se corre por la zona horaria).
 * - todayInBogota() → '2026-11-28' y currentMonthInBogota() → { month: 11, year: 2026 }, en hora de Colombia.
 * - formatCompactMoney(134000) → «$134 k», formatCompactMoney(1500000) → «$1,5 M» (ejes de las gráficas).
 * - formatPercent(73.88) → «73,88 %», formatPercent(100) → «100 %» (el porcentaje ya viene del backend).
 * - MONTH_NAMES[9] → «octubre» y shortMonth(9) → «sep» (meses 1–12).
 */
const LOCALE = 'es-CO';
const BUSINESS_TIME_ZONE = 'America/Bogota';
const NO_DECIMALS = { minimumFractionDigits: 0, maximumFractionDigits: 0 };

/** Nombres de los meses en minúscula; el índice 0 es enero (mes 1). */
export const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** Monto con el formato de su moneda; COP sin decimales y `null` como 0. */
export function formatMoney(value, currency = 'COP') {
  const digits = currency === 'COP' ? NO_DECIMALS : {};
  const formatter = new Intl.NumberFormat(LOCALE, { style: 'currency', currency, ...digits });
  return formatter.format(Number(value ?? 0));
}

/** Monto abreviado para ejes de gráficas («$134 k», «$1,5 M»); `null` como 0. */
export function formatCompactMoney(value, currency = 'COP') {
  const formatter = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  });
  return formatter.format(Number(value ?? 0));
}

/** Porcentaje del backend (0–100 o más) como «73,88 %»; hasta dos decimales. */
export function formatPercent(value) {
  const formatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
  return `${formatter.format(Number(value ?? 0))} %`;
}

/** Mes 1–12 abreviado a tres letras: 9 → «sep», 10 → «oct». */
export function shortMonth(month) {
  return MONTH_NAMES[month - 1].slice(0, 3);
}

/** Fecha 'yyyy-MM-dd' del backend como «28 de nov de 2026»; vacío si no hay fecha. */
export function formatDate(value) {
  if (!value) {
    return '';
  }
  // Se arma la fecha en UTC y se formatea en UTC: así «2026-11-28» siempre es el 28.
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const formatter = new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return formatter.format(date);
}

// Año, mes y día (textos '2026', '11', '28') del instante `date` visto desde Bogotá.
function bogotaParts(date) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = {};
  formatter.formatToParts(date).forEach((part) => {
    parts[part.type] = part.value;
  });
  return { year: parts.year, month: parts.month, day: parts.day };
}

/** Fecha de hoy en Bogotá como 'yyyy-MM-dd' (nunca toISOString, que es UTC). */
export function todayInBogota(now = new Date()) {
  const { year, month, day } = bogotaParts(now);
  return `${year}-${month}-${day}`;
}

/** Mes en curso en Bogotá como números: { month: 11, year: 2026 }. */
export function currentMonthInBogota(now = new Date()) {
  const { year, month } = bogotaParts(now);
  return { month: Number(month), year: Number(year) };
}
