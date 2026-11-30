import { Box, Paper, Stack, Typography } from '@mui/material';

import * as debtService from '../../../services/debtService';
import useFetch from '../../../hooks/useFetch';
import DataTable from '../../../components/DataTable';
import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import MoneyText from '../../../components/MoneyText';
import { formatDate } from '../../../utils/format';

const COLUMNS = [
  { field: 'date', header: 'Fecha', render: (row) => formatDate(row.date) },
  { field: 'amount', header: 'Monto', render: (row) => <MoneyText value={row.amount} /> },
];

/**
 * Abonos de una deuda. Carga sus propios datos y avisa a la página con `onChanged` cuando cambian,
 * para que ella recargue el saldo y el estado de la deuda (plan §13).
 * Responsable: Persona C
 * Props: debt (DebtResponse), canWrite, onChanged()
 */
export default function DebtPaymentsSection({ debt }) {
  const { data: payments, loading, error, reload } = useFetch(() => debtService.getPayments(debt.id), [debt.id]);

  const hasNoPayments = !loading && !error && payments?.length === 0;

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" component="h2">Abonos</Typography>
      </Stack>
      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoPayments ? (
        <Paper variant="outlined"><EmptyState message="Aún no hay abonos" /></Paper>
      ) : null}
      {!error && !hasNoPayments ? <DataTable columns={COLUMNS} rows={payments ?? []} loading={loading} /> : null}
    </Box>
  );
}
