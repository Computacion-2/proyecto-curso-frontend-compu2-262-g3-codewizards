/**
 * Convierte un error de Axios en un mensaje legible.
 * El backend responde ProblemDetail: { title, status, detail, errors?: { campo: mensaje } }.
 * Responsable: Jhostin (Persona A)
 */
// TODO: usar error.response.data.detail y exponer errors para los formularios.
export function getErrorMessage(_error) {
  return 'Ocurrió un error inesperado.';
}

export function getFieldErrors(_error) {
  return {};
}
