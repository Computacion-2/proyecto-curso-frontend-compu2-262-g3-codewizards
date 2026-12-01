import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';

import * as accountService from '../../../services/accountService';
import useFetch from '../../../hooks/useFetch';
import ErrorAlert from '../../../components/ErrorAlert';
import MoneyText from '../../../components/MoneyText';

function BalanceRow({ label, value, type, bold = false }) {
  const variant = bold ? 'subtitle1' : 'body2';
  const weight = bold ? 700 : 400;
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant={variant} color={bold ? 'text.primary' : 'text.secondary'} sx={{ fontWeight: weight }}>
        {label}
      </Typography>
      <Typography variant={variant} component="span" sx={{ fontWeight: weight }}>
        <MoneyText value={value} type={type} />
      </Typography>
    </Stack>
  );
}

function getCurrentType(currentBalance) {
  return Number(currentBalance) < 0 ? 'G' : 'I';
}

/**
 * Diálogo de solo lectura con la composición del saldo de una cuenta (activas y archivadas).
 * Responsable: Juan José (Persona B)
 * Props: account ({ id, name }), onClose
 */
export default function AccountBalanceDialog({ account, onClose }) {
  const { data, loading, error, reload } = useFetch(
    () => accountService.getBalance(account.id),
    [account.id],
  );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Saldo de {account.name}</DialogTitle>
      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : null}
        {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
        {!loading && !error && data ? (
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            <BalanceRow label="Saldo inicial" value={data.initialBalance} />
            <BalanceRow
              label="Neto de movimientos"
              value={data.transactionsNet}
              type={Number(data.transactionsNet) < 0 ? 'G' : 'I'}
            />
            <BalanceRow label="Aportes activos a planes" value={data.activeContributions} />
            <Divider />
            <BalanceRow label="Saldo actual" value={data.currentBalance} type={getCurrentType(data.currentBalance)} bold />
          </Stack>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}
