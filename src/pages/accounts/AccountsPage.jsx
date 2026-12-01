import { useState } from 'react';
import { Box, Chip, IconButton, MenuItem, TextField, Tooltip } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import VisibilityIcon from '@mui/icons-material/Visibility';

import * as accountService from '../../services/accountService';
import useFetch from '../../hooks/useFetch';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import { ACCOUNT_STATUSES, getCodeInfo } from '../../constants/domainCodes';
import AccountBalanceDialog from './components/AccountBalanceDialog';

const STATUS_OPTIONS = Object.entries(ACCOUNT_STATUSES);
const SUMMARY_SX = { mb: 3, maxWidth: { xs: '100%', sm: 360 } };
const FILTER_SX = { minWidth: 180, mb: 2 };

function buildBalancesById(consolidated) {
  const balances = {};
  (consolidated?.accounts ?? []).forEach((item) => {
    balances[item.accountId] = item.currentBalance;
  });
  return balances;
}

function renderStatusChip(status) {
  const info = getCodeInfo(ACCOUNT_STATUSES, status);
  return <Chip label={info.label} color={info.color} size="small" />;
}

function renderCurrentBalance(row, balancesById) {
  const currentBalance = balancesById[row.id];
  if (row.status === 'A' && currentBalance !== undefined) {
    return <MoneyText value={currentBalance} />;
  }
  return '—';
}

function applyStatusFilter(accounts, statusFilter) {
  if (!statusFilter) {
    return accounts ?? [];
  }
  return (accounts ?? []).filter((account) => account.status === statusFilter);
}

function buildColumns(balancesById, onViewBalance) {
  return [
    { field: 'name', header: 'Nombre' },
    { field: 'accountTypeName', header: 'Tipo' },
    { field: 'status', header: 'Estado', render: (row) => renderStatusChip(row.status) },
    { field: 'currentBalance', header: 'Saldo actual', render: (row) => renderCurrentBalance(row, balancesById) },
    {
      field: 'actions',
      header: 'Acciones',
      render: (row) => (
        <Tooltip title="Ver saldo">
          <IconButton
            size="small"
            aria-label={`Ver saldo de ${row.name}`}
            onClick={(event) => {
              event.stopPropagation();
              onViewBalance(row);
            }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ];
}

function renderConsolidatedSection(consolidated) {
  if (consolidated.error) {
    return (
      <Box sx={{ mb: 3 }}>
        <ErrorAlert error={consolidated.error} onRetry={consolidated.reload} />
      </Box>
    );
  }
  return (
    <Box sx={SUMMARY_SX}>
      <StatCard
        label="Saldo consolidado (activas)"
        value={<MoneyText value={consolidated.data?.totalBalance} />}
        icon={AccountBalanceWalletIcon}
        color="primary"
        loading={consolidated.loading}
      />
    </Box>
  );
}

/**
 * Cuentas financieras: saldo consolidado de activas, listado filtrable y detalle de saldo.
 * Responsable: Juan José (Persona B)
 */
export default function AccountsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [balanceAccount, setBalanceAccount] = useState(null);
  const consolidated = useFetch(() => accountService.getConsolidatedBalance(), []);
  const { data: accounts, loading, error, reload } = useFetch(() => accountService.getAll(), []);

  const balancesById = buildBalancesById(consolidated.data);
  const columns = buildColumns(balancesById, setBalanceAccount);
  const hasNoAccounts = !loading && !error && accounts?.length === 0;

  return (
    <>
      <PageHeader title="Cuentas" subtitle="Tus cuentas financieras y su saldo consolidado" />
      {renderConsolidatedSection(consolidated)}

      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoAccounts ? <EmptyState message="Aún no tienes cuentas registradas." /> : null}

      {!error && !hasNoAccounts ? (
        <>
          <TextField
            select
            size="small"
            label="Estado"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            sx={FILTER_SX}
          >
            <MenuItem value="">Todas</MenuItem>
            {STATUS_OPTIONS.map(([code, info]) => (
              <MenuItem key={code} value={code}>{info.label}</MenuItem>
            ))}
          </TextField>
          <DataTable
            columns={columns}
            rows={applyStatusFilter(accounts, statusFilter)}
            loading={loading}
            emptyMessage="No hay cuentas con este estado."
            onRowClick={setBalanceAccount}
          />
        </>
      ) : null}

      {balanceAccount ? (
        <AccountBalanceDialog account={balanceAccount} onClose={() => setBalanceAccount(null)} />
      ) : null}
    </>
  );
}
