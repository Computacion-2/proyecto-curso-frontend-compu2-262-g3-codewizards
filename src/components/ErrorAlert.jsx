import { Alert } from '@mui/material';

/**
 * Muestra el error de una carga (ProblemDetail.detail) con botón de reintentar.
 * Responsable: Jhostin (Persona A)
 * Props: error, onRetry?
 * TODO: usar utils/apiError.getErrorMessage y acción "Reintentar".
 */
export default function ErrorAlert({ error }) {
  if (!error) {
    return null;
  }
  return <Alert severity="error">Ocurrió un error.</Alert>;
}
