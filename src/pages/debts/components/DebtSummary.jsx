import { Box, Card, CardContent, CircularProgress, Typography } from '@mui/material';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import EventIcon from '@mui/icons-material/Event';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

import ErrorAlert from '../../../components/ErrorAlert';
import MoneyText from '../../../components/MoneyText';
import StatCard from '../../../components/StatCard';
import UpcomingDebtList from './UpcomingDebtList';

const TWO_COLUMNS_SX = { display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 };
const EMPTY_LIST = [];

/**
 * Resumen de deudas (RF22): total que debo, total que me deben y la tarjeta «Por vencer»
 * con las vencidas y las que vencen en los próximos 30 días.
 * Responsable: Persona C
 * Props: summary ({ totalOwed, totalReceivable, overdueDebts, upcomingDebts } | null), loading, error,
 *        onRetry, onSelect(debtId)
 */
export default function DebtSummary({ summary, loading, error, onRetry, onSelect }) {
  if (error) {
    return <Box sx={{ mb: 3 }}><ErrorAlert error={error} onRetry={onRetry} /></Box>;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
      <Box sx={TWO_COLUMNS_SX}>
        <StatCard
          label="Total que debo"
          value={<MoneyText value={summary?.totalOwed} type="D" />}
          icon={TrendingDownIcon}
          color="error"
          loading={loading}
        />
        <StatCard
          label="Total que me deben"
          value={<MoneyText value={summary?.totalReceivable} type="A" />}
          icon={TrendingUpIcon}
          color="success"
          loading={loading}
        />
      </Box>
      <Card>
        <CardContent>
          <Typography variant="h6" component="h2" gutterBottom>Por vencer</Typography>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}><CircularProgress size={32} /></Box>
          ) : (
            <Box sx={TWO_COLUMNS_SX}>
              <UpcomingDebtList
                title="Vencidas"
                icon={EventBusyIcon}
                color="error"
                debts={summary?.overdueDebts ?? EMPTY_LIST}
                emptyMessage="No hay deudas vencidas."
                onSelect={onSelect}
              />
              <UpcomingDebtList
                title="Próximos 30 días"
                icon={EventIcon}
                color="warning"
                debts={summary?.upcomingDebts ?? EMPTY_LIST}
                emptyMessage="No hay deudas por vencer en los próximos 30 días."
                onSelect={onSelect}
              />
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
