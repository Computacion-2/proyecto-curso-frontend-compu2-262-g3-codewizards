/**
 * Único lugar que lee el ProblemDetail del backend y lo convierte en mensajes para la interfaz.
 * El backend responde: { type, title, status, detail, instance, errors?: { campo: mensaje } }.
 * Nunca se muestra `title`, `status` crudo ni el texto de Axios.
 * Responsable: Jhostin (Persona A)
 */
const UNEXPECTED = 'Ocurrió un error inesperado.';
const NO_CONNECTION = 'No se pudo conectar con el servidor.';

// Texto por estado cuando la respuesta no trae `detail` (por ejemplo, el 401 de rutas protegidas).
const STATUS_MESSAGES = {
  400: 'La solicitud no es válida.',
  401: 'Tu sesión expiró. Inicia sesión de nuevo.',
  403: 'No tienes permiso para realizar esta acción.',
  404: 'No encontramos este recurso.',
  409: 'La operación no se pudo completar por un conflicto con otros datos.',
};
const SERVER_ERROR = 'Ocurrió un error inesperado. Intenta de nuevo más tarde.';

function messageForStatus(status) {
  if (status >= 500) {
    return SERVER_ERROR;
  }
  return STATUS_MESSAGES[status] ?? UNEXPECTED;
}

/** Mensaje en español para mostrar al usuario a partir de cualquier error. */
export function getErrorMessage(error) {
  if (error?.isAxiosError !== true) {
    return UNEXPECTED;
  }
  if (!error.response) {
    return NO_CONNECTION;
  }
  const { data, status } = error.response;
  const detail = data?.detail;
  if (typeof detail === 'string' && detail.trim() !== '') {
    return detail;
  }
  return messageForStatus(status);
}

/** Errores de Bean Validation como objeto `campo → mensaje`; `{}` si no hay. */
export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (errors && typeof errors === 'object' && !Array.isArray(errors)) {
    return errors;
  }
  return {};
}
