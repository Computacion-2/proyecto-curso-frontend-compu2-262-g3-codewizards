import { Link, useParams } from 'react-router';
import { Box, Button } from '@mui/material';

import * as debtService from '../../services/debtService';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import PageHeader from '../../components/PageHeader';
import DebtBalanceCards from './components/DebtBalanceCards';
import DebtInfoCard from './components/DebtInfoCard';

/**
 * Detalle de deuda: datos, saldo (total, abonado, pendiente), edición y abonos.
 * Responsable: Persona C
 */
export default function DebtDetailPage() {
  const { debtId } = useParams();
  const debtFetch = useFetch(() => debtService.getById(debtId), [debtId]);
  const balanceFetch = useFetch(() => debtService.getBalance(debtId), [debtId]);
  const debt = debtFetch.data;

  // Deuda inexistente o de otro usuario: el backend responde 404 (RN-01).
  if (debtFetch.error?.response?.status === 404) {
    return (
      <>
        <PageHeader title="Detalle de deuda" backTo="/debts" />
        <EmptyState
          message="No encontramos este recurso"
          action={<Button component={Link} to="/debts" variant="outlined">Volver a deudas</Button>}
        />
      </>
    );
  }

  const loadError = debtFetch.error ?? balanceFetch.error;
  const retry = () => {
    debtFetch.reload();
    balanceFetch.reload();
  };

  return (
    <>
      <PageHeader title={debt?.counterparty ?? 'Detalle de deuda'} backTo="/debts" />
      {loadError ? (
        <Box sx={{ mb: 3 }}><ErrorAlert error={loadError} onRetry={retry} /></Box>
      ) : (
        <>
          <DebtBalanceCards balance={balanceFetch.data} loading={balanceFetch.loading} />
          <DebtInfoCard debt={debt} loading={debtFetch.loading} />
        </>
      )}
    </>
  );
}
