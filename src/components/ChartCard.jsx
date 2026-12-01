import { Box, Card, CardContent, CircularProgress, Typography } from '@mui/material';

import EmptyState from './EmptyState';

/** Alto de toda gráfica: la gráfica usa `height={CHART_HEIGHT}` para llenar la tarjeta. */
export const CHART_HEIGHT = 300;

/**
 * Contenedor común para las gráficas de @mui/x-charts (dashboard y reportes), con alto fijo.
 * No recibe errores: la página los muestra con ErrorAlert fuera de la tarjeta.
 * Responsable: Persona C
 * Props: title, children (la gráfica), loading (false), empty (false),
 *        emptyMessage ('No hay datos para este periodo.')
 */
export default function ChartCard({
  title,
  children,
  loading = false,
  empty = false,
  emptyMessage = 'No hay datos para este periodo.',
}) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>{title}</Typography>
        <Box sx={{ height: CHART_HEIGHT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChartCardBody loading={loading} empty={empty} emptyMessage={emptyMessage}>
            {children}
          </ChartCardBody>
        </Box>
      </CardContent>
    </Card>
  );
}

// Contenido de la caja: cargando, vacío o la gráfica (en ese orden).
function ChartCardBody({ loading, empty, emptyMessage, children }) {
  if (loading) {
    return <CircularProgress aria-label="Cargando gráfica" />;
  }
  if (empty) {
    return <EmptyState message={emptyMessage} />;
  }
  return <Box sx={{ width: '100%', height: '100%' }}>{children}</Box>;
}
