import { Box } from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

import MoneyText from '../../../components/MoneyText';
import StatCard from '../../../components/StatCard';

const THREE_COLUMNS_SX = { display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2, mb: 3 };

// Color del balance según su signo (dato derivado en el render, sin efecto): positivo verde,
// negativo rojo y cero neutro (MoneyText sin tipo, icono primary).
function getBalanceStyle(balance) {
  const value = Number(balance ?? 0);
  if (value > 0) {
    return { type: 'I', color: 'success' };
  }
  if (value < 0) {
    return { type: 'G', color: 'error' };
  }
  return { type: undefined, color: 'primary' };
}

/**
 * Indicadores del mes en curso: ingresos, gastos y balance (valores del backend, RN-02).
 * Responsable: Persona C
 * Props: summary ({ totalIncome, totalExpense, balance } | null mientras carga), loading
 */
export default function MonthTotals({ summary, loading }) {
  const balanceStyle = getBalanceStyle(summary?.balance);

  return (
    <Box sx={THREE_COLUMNS_SX}>
      <StatCard
        label="Ingresos del mes"
        value={<MoneyText value={summary?.totalIncome} type="I" />}
        icon={TrendingUpIcon}
        color="success"
        loading={loading}
      />
      <StatCard
        label="Gastos del mes"
        value={<MoneyText value={summary?.totalExpense} type="G" />}
        icon={TrendingDownIcon}
        color="error"
        loading={loading}
      />
      <StatCard
        label="Balance del mes"
        value={<MoneyText value={summary?.balance} type={balanceStyle.type} />}
        icon={AccountBalanceIcon}
        color={balanceStyle.color}
        loading={loading}
      />
    </Box>
  );
}
