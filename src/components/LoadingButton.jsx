import { Button } from '@mui/material';

/**
 * Botón con estado de carga (usa la prop `loading` de MUI).
 * Responsable: Jhostin (Persona A)
 * Props: loading, ...props de Button
 * TODO: spinner y texto alternativo mientras carga.
 */
export default function LoadingButton({ loading = false, children, ...props }) {
  return (
    <Button loading={loading} disabled={loading} {...props}>
      {children}
    </Button>
  );
}
