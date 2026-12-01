import { Box } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import HourglassBottomIcon from '@mui/icons-material/HourglassBottom';
import PaymentsIcon from '@mui/icons-material/Payments';

import MoneyText from '../../../components/MoneyText';
import StatCard from '../../../components/StatCard';

const THREE_COLUMNS_SX = { display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2, mb: 3 };

/**
 * Saldo de una deuda: monto total, abonado y pendiente. Los calcula el backend (RN-03).
 * Responsable: Persona C
 * Props: balance ({ totalAmount, paidAmount, pendingAmount } | null), loading
 */
export default function DebtBalanceCards({ balance, loading }) {
  const pending = Number(balance?.pendingAmount ?? 0);

  return (
    <Box sx={THREE_COLUMNS_SX}>
      <StatCard
        label="Monto total"
        value={<MoneyText value={balance?.totalAmount} />}
        icon={AccountBalanceWalletIcon}
        color="primary"
        loading={loading}
      />
      <StatCard
        label="Abonado"
        value={<MoneyText value={balance?.paidAmount} />}
        icon={PaymentsIcon}
        color="success"
        loading={loading}
      />
      <StatCard
        label="Pendiente"
        value={<MoneyText value={balance?.pendingAmount} />}
        icon={HourglassBottomIcon}
        color={pending > 0 ? 'warning' : 'success'}
        loading={loading}
      />
    </Box>
  );
}
