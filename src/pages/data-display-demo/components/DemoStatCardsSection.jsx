import { useState } from 'react';
import { Button, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

import MoneyText from '../../../components/MoneyText';
import StatCard from '../../../components/StatCard';

// Montos de ejemplo con la forma del backend (positivos, 2 decimales); el color lo da el tipo.
const STATS = [
  { id: 'balance', label: 'Saldo total', value: 3250000.75, color: 'primary', icon: AccountBalanceWalletOutlinedIcon },
  { id: 'income', label: 'Ingresos del mes', value: 4100000, type: 'I', color: 'success', icon: TrendingUpIcon },
  { id: 'expense', label: 'Gastos del mes', value: 1850000.5, type: 'G', color: 'error', icon: TrendingDownIcon },
  { id: 'debt', label: 'Total que debo', value: 600000, type: 'D', color: 'warning', icon: WarningAmberOutlinedIcon },
];

/**
 * TEMPORAL (data-display T05, se borra en T08): cuatro StatCard con montos y estado de carga.
 * Responsable: Persona C
 */
export default function DemoStatCardsSection() {
  const [loading, setLoading] = useState(false);

  const handleSimulateLoading = async () => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setLoading(false);
  };

  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6" component="h2">Indicadores (StatCard)</Typography>
            <Button variant="outlined" onClick={handleSimulateLoading} disabled={loading}>Simular carga</Button>
          </Stack>
          <Grid container spacing={2}>
            {STATS.map((stat) => (
              <Grid key={stat.id} size={{ xs: 12, sm: 6, md: 3 }}>
                <StatCard
                  label={stat.label}
                  value={<MoneyText value={stat.value} type={stat.type} />}
                  icon={stat.icon}
                  color={stat.color}
                  loading={loading}
                />
              </Grid>
            ))}
          </Grid>
        </Stack>
      </CardContent>
    </Card>
  );
}
