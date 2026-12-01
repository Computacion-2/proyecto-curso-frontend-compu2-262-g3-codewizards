import { api } from '../api/axiosClient';

/**
 * Catálogos públicos y su administración (ADMIN)
 * Responsable: Jhostin (Persona A)
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET  /public/currencies, /public/currencies/{code}
 *   GET  /public/academic-programs, /public/academic-programs/{id}
 *   POST|PUT|DELETE /currencies[/{code}]          (ADMIN)
 *   POST|PUT|DELETE /academic-programs[/{id}]      (ADMIN)
 *   GET|POST|PUT|DELETE /account-types[/{id}]     (lectura FINANCE_READ, escritura ADMIN)
 *
 * Implementado por `auth`: los dos listados públicos del registro.
 * El resto lo implementa `admin-catalogs`.
 */

/** Monedas disponibles, sin sesión: `{ code, name, symbol }[]`. */
export async function getPublicCurrencies() {
  const res = await api.get('/public/currencies');
  return res.data;
}

/** Programas académicos disponibles, sin sesión: `{ id, name }[]`. */
export async function getPublicAcademicPrograms() {
  const res = await api.get('/public/academic-programs');
  return res.data;
}

/**
 * Tipos de cuenta financiera (lectura FINANCE_READ): `{ id, name }[]`.
 * Agregado por Persona B para `accounts-categories` (C-05); conservar al implementar `admin-catalogs`.
 */
export async function getAccountTypes() {
  const res = await api.get('/account-types');
  return res.data;
}
