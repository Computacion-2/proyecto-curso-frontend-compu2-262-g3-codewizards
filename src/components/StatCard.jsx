import { Box, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';

/**
 * Tarjeta de indicador (saldo, ingresos del mes, gastos del mes, total que debo…).
 * Responsable: Persona C
 * Props: label, value (número o nodo, por ejemplo <MoneyText />), icon? (componente de icono),
 *        color ('primary' | 'success' | 'error' | 'warning'…), loading (false → Skeleton en el valor)
 */
export default function StatCard({ label, value, icon: Icon, color = 'primary', loading = false }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography variant="body2" color="text.secondary">{label}</Typography>
            <Typography variant="h5" component="div">
              {loading ? <Skeleton variant="text" width="60%" /> : value}
            </Typography>
          </Box>
          {Icon ? (
            <Box
              sx={{
                width: 48,
                height: 48,
                flexShrink: 0,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: `${color}.main`,
                color: `${color}.contrastText`,
              }}
            >
              <Icon />
            </Box>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
