import { alpha, createTheme } from '@mui/material/styles';

/**
 * Tema único de la aplicación: paleta, tipografía y overrides de componentes.
 * Responsable: Jhostin (Persona A)
 *
 * Ningún componente usa colores sueltos: siempre theme.palette.* (success para ingresos y «me deben»,
 * error para gastos y «yo debo», warning para avisos de presupuesto, primary para la acción principal).
 *
 * Contraste (WCAG AA, mínimo 4.5:1) del texto sobre cada color `main`:
 *   primary #1E5EFF con blanco 5.12 · secondary #007A67 con blanco 5.28 · success #1F7A45 con blanco 5.35
 *   error #C62F2F con blanco 5.46 · warning #E8A317 con texto oscuro #1A1A1A 8.02.
 */
const TEXT_ON_WARNING = '#1A1A1A';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1E5EFF', contrastText: '#FFFFFF' },
    secondary: { main: '#007A67', contrastText: '#FFFFFF' },
    success: { main: '#1F7A45', contrastText: '#FFFFFF' },
    error: { main: '#C62F2F', contrastText: '#FFFFFF' },
    warning: { main: '#E8A317', contrastText: TEXT_ON_WARNING },
    background: { default: '#F5F7FB', paper: '#FFFFFF' },
  },
  typography: {
    fontFamily: 'Roboto, system-ui, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 500 },
    button: { textTransform: 'none', fontWeight: 500 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
    },
    MuiAlert: {
      styleOverrides: { root: { alignItems: 'center' } },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: t.shape.borderRadius,
          // `NavLink` marca la ruta activa con `aria-current="page"` (no con `Mui-selected`).
          '&.Mui-selected, &[aria-current="page"]': {
            backgroundColor: alpha(t.palette.primary.main, 0.12),
            color: t.palette.primary.main,
            fontWeight: 500,
            '& .MuiListItemIcon-root': { color: t.palette.primary.main },
          },
          '&.Mui-selected:hover, &[aria-current="page"]:hover': { backgroundColor: alpha(t.palette.primary.main, 0.18) },
          '&.Mui-focusVisible': { outline: `2px solid ${t.palette.primary.main}`, outlineOffset: -2 },
        }),
      },
    },
  },
});
