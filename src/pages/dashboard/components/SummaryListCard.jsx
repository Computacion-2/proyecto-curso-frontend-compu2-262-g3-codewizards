import { Link } from 'react-router';
import { Box, Button, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';

import EmptyState from '../../../components/EmptyState';

// Claves fijas para las tres filas de carga (nunca el índice del arreglo).
const SKELETON_KEYS = ['a', 'b', 'c'];

/**
 * Tarjeta de lista corta del Inicio (presupuestos, deudas): título, enlace «Ver …» y cuerpo con
 * tres estados (cargando, vacío o la lista que llega en children).
 * Responsable: Persona C
 * Props: title, linkLabel, linkTo, loading, empty, emptyMessage, children
 */
export default function SummaryListCard({ title, linkLabel, linkTo, loading, empty, emptyMessage, children }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6" component="h2">{title}</Typography>
          <Button size="small" component={Link} to={linkTo}>{linkLabel}</Button>
        </Stack>
        <SummaryListBody loading={loading} empty={empty} emptyMessage={emptyMessage}>
          {children}
        </SummaryListBody>
      </CardContent>
    </Card>
  );
}

// Cuerpo de la tarjeta: cargando, vacío o la lista (en ese orden), sin ternarios anidados.
function SummaryListBody({ loading, empty, emptyMessage, children }) {
  if (loading) {
    return (
      <Box aria-label="Cargando">
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} variant="rounded" height={48} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }
  if (empty) {
    return <EmptyState message={emptyMessage} />;
  }
  return children;
}
