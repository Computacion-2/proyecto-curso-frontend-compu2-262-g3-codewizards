import { useState } from 'react';
import { Box, Button, Chip, IconButton, MenuItem, Stack, TextField, Tooltip } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';

import * as accountService from '../../services/accountService';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import { ACCOUNT_STATUSES, getCodeInfo } from '../../constants/domainCodes';
import { hasPermission, PERMISSIONS } from '../../utils/authorities';
import AccountBalanceDialog from './components/AccountBalanceDialog';
import AccountFormDialog from './components/AccountFormDialog';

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

function buildColumns({ balancesById, canWrite, onViewBalance, onEdit }) {
  return [
    { field: 'name', header: 'Nombre' },
    { field: 'accountTypeName', header: 'Tipo' },
    { field: 'status', header: 'Estado', render: (row) => renderStatusChip(row.status) },
    { field: 'currentBalance', header: 'Saldo actual', render: (row) => renderCurrentBalance(row, balancesById) },
    {
      field: 'actions',
      header: 'Acciones',
      render: (row) => (
        <Stack direction="row" spacing={0.5}>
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
          {canWrite ? (
            <Tooltip title="Editar">
              <IconButton
                size="small"
                aria-label={`Editar ${row.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit(row);
                }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : null}
        </Stack>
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

function renderAccountsSection({
  accounts, loading, error, reload, statusFilter, onFilterChange, columns, createButton, onRowClick,
}) {
  if (error) {
    return <ErrorAlert error={error} onRetry={reload} />;
  }
  if (!loading && accounts?.length === 0) {
    return <EmptyState message="Aún no tienes cuentas registradas." action={createButton} />;
  }
  return (
    <>
      <TextField
        select
        size="small"
        label="Estado"
        value={statusFilter}
        onChange={(event) => onFilterChange(event.target.value)}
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
        onRowClick={onRowClick}
      />
    </>
  );
}

/**
 * Cuentas financieras: saldo consolidado de activas, listado filtrable, detalle de saldo y CRUD.
 * Responsable: Juan José (Persona B)
 */
export default function AccountsPage() {
  const { user } = useAuth();
  const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
  const [statusFilter, setStatusFilter] = useState('');
  const [balanceAccount, setBalanceAccount] = useState(null);
  const [formAccount, setFormAccount] = useState(undefined);

  const consolidated = useFetch(() => accountService.getConsolidatedBalance(), []);
  const { data: accounts, loading, error, reload } = useFetch(() => accountService.getAll(), []);

  const balancesById = buildBalancesById(consolidated.data);
  const columns = buildColumns({
    balancesById,
    canWrite,
    onViewBalance: setBalanceAccount,
    onEdit: setFormAccount,
  });

  const handleSaved = () => {
    setFormAccount(undefined);
    reload();
    consolidated.reload();
  };

  const createButton = canWrite ? (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormAccount(null)}>
      Nueva cuenta
    </Button>
  ) : null;

  return (
    <>
      <PageHeader title="Cuentas" subtitle="Tus cuentas financieras y su saldo consolidado" actions={createButton} />
      {renderConsolidatedSection(consolidated)}
      {renderAccountsSection({
        accounts,
        loading,
        error,
        reload,
        statusFilter,
        onFilterChange: setStatusFilter,
        columns,
        createButton,
        onRowClick: setBalanceAccount,
      })}

      {balanceAccount ? (
        <AccountBalanceDialog account={balanceAccount} onClose={() => setBalanceAccount(null)} />
      ) : null}

      {formAccount !== undefined ? (
        <AccountFormDialog
          account={formAccount}
          onClose={() => setFormAccount(undefined)}
          onSaved={handleSaved}
        />
      ) : null}
    </>
  );
}
