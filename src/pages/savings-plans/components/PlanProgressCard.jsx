import { Box, Card, CardContent, LinearProgress, Skeleton, Stack, Typography } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import FlagIcon from '@mui/icons-material/Flag';
import HourglassBottomIcon from '@mui/icons-material/HourglassBottom';
import SavingsIcon from '@mui/icons-material/Savings';

import MoneyText from '../../../components/MoneyText';
import StatCard from '../../../components/StatCard';
import { formatPercent } from '../../../utils/format';

const CARDS_SX = { display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 };

/** Barra del avance limitada a 100 (RN-03) con el porcentaje del backend a la derecha. */
function ProgressBar({ percentage, loading }) {
  if (loading) {
    return <Skeleton variant="rounded" height={10} sx={{ mb: 3 }} />;
  }
  const value = Number(percentage ?? 0);
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 3 }}>
      <LinearProgress
        variant="determinate"
        value={Math.min(value, 100)}
        color={value >= 100 ? 'success' : 'primary'}
        sx={{ flexGrow: 1, height: 10, borderRadius: 5 }}
      />
      <Typography variant="h6" component="span">{formatPercent(value)}</Typography>
    </Stack>
  );
}

/** Aporte mensual sugerido; `null` cuando la fecha objetivo ya pasó (CA-14). */
function MonthlyValue({ monthlyRequired }) {
  if (monthlyRequired === null) {
    return <Typography variant="body1" component="span">La fecha objetivo ya pasó</Typography>;
  }
  return <MoneyText value={monthlyRequired} />;
}

/**
 * Progreso del plan: barra, meta, acumulado, faltante y aporte mensual sugerido. Todo lo calcula el backend (RN-03).
 * Responsable: Persona C
 * Props: progress ({ targetAmount, accumulatedAmount, percentage, remainingAmount, monthlyRequired } | null), loading
 */
export default function PlanProgressCard({ progress, loading }) {
  const remaining = Number(progress?.remainingAmount ?? 0);

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>Progreso</Typography>
        <ProgressBar percentage={progress?.percentage} loading={loading} />
        <Box sx={CARDS_SX}>
          <StatCard
            label="Meta" value={<MoneyText value={progress?.targetAmount} />}
            icon={FlagIcon} color="primary" loading={loading}
          />
          <StatCard
            label="Acumulado" value={<MoneyText value={progress?.accumulatedAmount} />}
            icon={SavingsIcon} color="success" loading={loading}
          />
          <StatCard
            label="Falta" value={<MoneyText value={progress?.remainingAmount} />}
            icon={HourglassBottomIcon} color={remaining > 0 ? 'warning' : 'success'} loading={loading}
          />
          <StatCard
            label="Aporte mensual sugerido" value={<MonthlyValue monthlyRequired={progress?.monthlyRequired ?? null} />}
            icon={CalendarMonthIcon} color="primary" loading={loading}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
