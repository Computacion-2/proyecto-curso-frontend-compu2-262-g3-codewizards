import { useCallback, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { NotificationContext } from './NotificationContext';

const AUTO_HIDE_MS = 5000;
const INITIAL_STATE = { open: false, message: '', severity: 'info' };

/**
 * Notificaciones globales (Snackbar + Alert de MUI) para éxito y errores del API.
 * Responsable: Jhostin (Persona A)
 *
 * Expone `notify(message, severity = 'info')` con severity `success | error | warning | info`.
 * Hay un solo aviso a la vez: uno nuevo reemplaza al visible.
 */
export default function NotificationProvider({ children }) {
  const [state, setState] = useState(INITIAL_STATE);

  const notify = useCallback((message, severity = 'info') => {
    setState({ open: true, message, severity });
  }, []);

  const handleClose = useCallback((_event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <NotificationContext value={value}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={AUTO_HIDE_MS}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        sx={{ maxWidth: { xs: 'calc(100% - 32px)', sm: 480 } }}
      >
        <Alert
          variant="filled"
          severity={state.severity}
          onClose={handleClose}
          sx={{ width: '100%', wordBreak: 'break-word' }}
        >
          {state.message}
        </Alert>
      </Snackbar>
    </NotificationContext>
  );
}
