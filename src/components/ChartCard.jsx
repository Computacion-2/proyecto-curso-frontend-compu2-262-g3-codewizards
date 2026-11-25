import { Card, CardContent, Typography } from '@mui/material';

/**
 * Contenedor común para las gráficas de @mui/x-charts (dashboard y reportes).
 * Responsable: Persona C
 * Props: title, children, loading?, empty?
 * TODO: estado de carga, estado vacío (EmptyState) y altura fija.
 */
export default function ChartCard({ title, children }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>{title}</Typography>
        {children}
      </CardContent>
    </Card>
  );
}
