import { Card, CardContent, Typography } from '@mui/material';

/**
 * Tarjeta de indicador (saldo, ingresos del mes, gastos del mes…).
 * Responsable: Persona C
 * Props: label, value, icon?, color? ('success' | 'error' | 'primary'…)
 * TODO: icono, color según tipo y estado de carga (Skeleton).
 */
export default function StatCard({ label, value }) {
  return (
    <Card>
      <CardContent>
        <Typography color="text.secondary">{label}</Typography>
        <Typography variant="h5">{value}</Typography>
      </CardContent>
    </Card>
  );
}
