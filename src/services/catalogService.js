import { api } from '../api/axiosClient';

/**
 * Catálogos públicos y su administración (ADMIN)
 * Responsable: Jhostin (Persona A)
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET  /public/currencies, /public/academic-programs        (sin sesión; son los únicos listados de monedas y programas)
 *   POST|PUT|DELETE /currencies[/{code}]                       (ADMIN)
 *   POST|PUT|DELETE /academic-programs[/{id}]                  (ADMIN)
 *   GET|POST|PUT|DELETE /account-types[/{id}]                  (lectura FINANCE_READ, escritura ADMIN)
 *
 * Un solo archivo para los tres catálogos: los nombres llevan el recurso (`createCurrency`, `removeAccountType`).
 */

/** Monedas disponibles, sin sesión: `{ code, name, symbol }[]`. */
export async function getPublicCurrencies() {
  const res = await api.get('/public/currencies');
  return res.data;
}

/** Crea una moneda (ADMIN). Body: `{ code, name, symbol }`. El backend guarda el código en mayúsculas. */
export async function createCurrency(body) {
  const res = await api.post('/currencies', body);
  return res.data;
}

/** Actualiza nombre y símbolo de una moneda (ADMIN). Body: `{ name, symbol }`; el código sale de la ruta. */
export async function updateCurrency(code, body) {
  const res = await api.put(`/currencies/${code}`, body);
  return res.data;
}

/** Elimina una moneda (ADMIN). 409 si está en uso o es `COP`. */
export async function removeCurrency(code) {
  const res = await api.delete(`/currencies/${code}`);
  return res.data;
}

/** Programas académicos disponibles, sin sesión: `{ id, name }[]`. */
export async function getPublicAcademicPrograms() {
  const res = await api.get('/public/academic-programs');
  return res.data;
}

/** Crea un programa académico (ADMIN). Body: `{ name }`. */
export async function createAcademicProgram(body) {
  const res = await api.post('/academic-programs', body);
  return res.data;
}

/** Renombra un programa académico (ADMIN). Body: `{ name }`. */
export async function updateAcademicProgram(id, body) {
  const res = await api.put(`/academic-programs/${id}`, body);
  return res.data;
}

/** Elimina un programa académico (ADMIN). 409 si está asignado a alguien. */
export async function removeAcademicProgram(id) {
  const res = await api.delete(`/academic-programs/${id}`);
  return res.data;
}

/** Tipos de cuenta (`FINANCE_READ`): `{ id, name }[]`. */
export async function getAccountTypes() {
  const res = await api.get('/account-types');
  return res.data;
}

/** Crea un tipo de cuenta (ADMIN). Body: `{ name }`. */
export async function createAccountType(body) {
  const res = await api.post('/account-types', body);
  return res.data;
}

/** Renombra un tipo de cuenta (ADMIN). Body: `{ name }`. */
export async function updateAccountType(id, body) {
  const res = await api.put(`/account-types/${id}`, body);
  return res.data;
}

/** Elimina un tipo de cuenta (ADMIN). 409 si tiene cuentas asociadas. */
export async function removeAccountType(id) {
  const res = await api.delete(`/account-types/${id}`);
  return res.data;
}
