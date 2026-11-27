import { Alert, Button } from '@mui/material';
import { getErrorMessage } from '../utils/apiError';

/**
 * Muestra el error de una carga (mensaje de utils/apiError) con botón «Reintentar» opcional.
 * Un 403 se muestra como advertencia y sin «Reintentar» (reintentar no cambia el resultado).
 * Responsable: Jhostin (Persona A)
 * Props: error, onRetry?
 */
export default function ErrorAlert({ error, onRetry }) {
  if (!error) {
    return null;
  }
  const forbidden = error.response?.status === 403;
  const retry = !forbidden && onRetry ? (
    <Button color="inherit" size="small" onClick={onRetry}>Reintentar</Button>
  ) : null;

  return (
    <Alert severity={forbidden ? 'warning' : 'error'} action={retry}>
      {getErrorMessage(error)}
    </Alert>
  );
}
