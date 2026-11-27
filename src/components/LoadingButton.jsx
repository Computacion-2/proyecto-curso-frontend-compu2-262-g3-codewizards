import { Button } from '@mui/material';

/**
 * Botón con estado de carga: spinner, no se puede volver a pulsar y conserva su ancho.
 * Responsable: Jhostin (Persona A)
 * Props: loading (false), disabled, ...props de Button de MUI
 */
export default function LoadingButton({ loading = false, disabled = false, children, ...props }) {
  return (
    <Button loading={loading} disabled={loading || disabled} {...props}>
      {children}
    </Button>
  );
}
