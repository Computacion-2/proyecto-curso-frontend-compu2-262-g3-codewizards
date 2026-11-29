import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

import LoadingButton from './LoadingButton';

/**
 * Diálogo para crear o editar registros (los campos van como `children`).
 * Responsable: Juan José (Persona B)
 * Props: open, title, onClose, onSubmit, submitting (false), submitLabel ('Guardar'), error (''), children.
 */
export default function FormDialog({
  open,
  title,
  onClose,
  onSubmit,
  submitting = false,
  submitLabel = 'Guardar',
  error = '',
  children,
}) {
  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} fullWidth maxWidth="sm">
      <form noValidate onSubmit={onSubmit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          {/* Espacio superior para que el label flotante del primer TextField no se recorte. */}
          <Box sx={{ pt: 1 }}>
            {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
            {children}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={onClose} disabled={submitting}>Cancelar</Button>
          <LoadingButton type="submit" variant="contained" loading={submitting}>
            {submitLabel}
          </LoadingButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
