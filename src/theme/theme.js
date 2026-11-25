import { createTheme } from '@mui/material/styles';

// Paleta única de la aplicación. Ningún componente debe usar colores sueltos:
// siempre theme.palette.* (por ejemplo, success para ingresos y error para gastos).
// TODO (Persona A): ajustar paleta, tipografía y overrides de componentes.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1E5EFF' },
    secondary: { main: '#00A389' },
    success: { main: '#2E9E5B' },
    error: { main: '#D64545' },
    warning: { main: '#E8A317' },
    background: { default: '#F5F7FB', paper: '#FFFFFF' },
  },
  typography: {
    fontFamily: 'Roboto, system-ui, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
});
