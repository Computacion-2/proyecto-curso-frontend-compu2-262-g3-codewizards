import { useState } from 'react';
import { Box, Button, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import UndoIcon from '@mui/icons-material/Undo';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useFetch from '../../../hooks/useFetch';
import useNotification from '../../../hooks/useNotification';
import ConfirmDialog from '../../../components/ConfirmDialog';
import DataTable from '../../../components/DataTable';
import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import MoneyText from '../../../components/MoneyText';
import { CONTRIBUTION_STATUSES, getCodeInfo } from '../../../constants/domainCodes';
import { getErrorMessage } from '../../../utils/apiError';
import { formatDate, formatMoney } from '../../../utils/format';
import ContributionFormDialog from './ContributionFormDialog';

/** Las filas «Retirado» se ven en gris (RN-04: el retiro no borra el aporte). */
function cellSx(row) {
  return row.status === 'R' ? { color: 'text.disabled' } : undefined;
}

function StatusChip({ status }) {
  const info = getCodeInfo(CONTRIBUTION_STATUSES, status);
  return <Chip label={info.label} color={info.color} size="small" />;
}

const BASE_COLUMNS = [
  {
    field: 'date',
    header: 'Fecha',
    render: (row) => <Box component="span" sx={cellSx(row)}>{formatDate(row.date)}</Box>,
  },
  {
    field: 'participantName',
    header: 'Participante',
    render: (row) => <Box component="span" sx={cellSx(row)}>{row.participantName}</Box>,
  },
  {
    field: 'amount',
    header: 'Monto',
    render: (row) => <Box component="span" sx={cellSx(row)}><MoneyText value={row.amount} /></Box>,
  },
  { field: 'status', header: 'Estado', render: (row) => <StatusChip status={row.status} /> },
];

/** Columnas con «Retirar aporte» solo en mis aportes activos (RN-19, C-02), en cualquier estado del plan (RN-07). */
function buildColumns(myIds, onWithdraw) {
  const actions = {
    field: 'actions',
    header: 'Acciones',
    render: (row) => (myIds.includes(row.id) && row.status === 'A' ? (
      <Tooltip title="Retirar aporte">
        <IconButton size="small" color="error" aria-label="Retirar aporte" onClick={() => onWithdraw(row)}>
          <UndoIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    ) : null),
  };
  return [...BASE_COLUMNS, actions];
}

/**
 * Del más reciente al más antiguo (CA-20): fecha desc. y luego id desc. Las fechas son textos «AAAA-MM-DD»,
 * así que compararlas con < y > da el orden cronológico.
 */
function byNewest(a, b) {
  if (a.date !== b.date) {
    return a.date < b.date ? 1 : -1;
  }
  return b.id - a.id;
}

/** Cuerpo de la sección: error de carga, estado vacío o tabla. */
function ContributionsBody({ contributionsFetch, rows, columns, emptyAction }) {
  const { loading, error, reload } = contributionsFetch;
  if (error) {
    return <ErrorAlert error={error} onRetry={reload} />;
  }
  if (!loading && rows.length === 0) {
    return <Paper variant="outlined"><EmptyState message="Aún no hay aportes" action={emptyAction} /></Paper>;
  }
  return <DataTable columns={columns} rows={rows} loading={loading} />;
}

/**
 * Aportes de un plan. Carga sus propios datos con `useFetch` según el id del plan y avisa a la página con
 * `onChanged` cuando cambian, para que recargue el progreso (CA-25).
 * Responsable: Persona C
 * Props: plan (SavingsPlanResponse), onChanged()
 */
export default function ContributionsSection({ plan, onChanged }) {
  const { notify } = useNotification();
  const [formOpen, setFormOpen] = useState(false);
  const [toWithdraw, setToWithdraw] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const contributionsFetch = useFetch(() => savingsPlanService.getContributions(plan.id), [plan.id]);
  // Mis aportes con ?mine=true (C-02): si falla, simplemente no aparece «Retirar».
  const mineFetch = useFetch(() => savingsPlanService.getContributions(plan.id, { mine: true }), [plan.id]);
  // Ids de mis aportes (dato derivado en el render): «Retirar» solo aparece en los que están aquí.
  const myIds = (mineFetch.data ?? []).map((contribution) => contribution.id);
  // Copia antes de ordenar: `sort` muta el arreglo y `data` es estado de useFetch (S14/S15: no mutar).
  const rows = [...(contributionsFetch.data ?? [])].sort(byNewest);
  // Solo un plan activo admite aportes (RN-07, CA-30).
  const contributeButton = plan.status === 'A' ? (
    <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>
      Aportar
    </Button>
  ) : null;

  // Tras aportar o retirar se recargan las dos listas y la página recarga el progreso (CA-25).
  const reloadAll = () => {
    contributionsFetch.reload();
    mineFetch.reload();
    onChanged();
  };

  const handleSaved = () => {
    setFormOpen(false);
    reloadAll();
  };

  // Retirar no borra: el aporte queda «Retirado» y deja de contar en el acumulado (RN-04).
  const handleWithdraw = async () => {
    setWithdrawing(true);
    try {
      await savingsPlanService.withdrawContribution(plan.id, toWithdraw.id);
      notify('Aporte retirado.', 'success');
    } catch (error) {
      notify(getErrorMessage(error), error.response?.status === 403 ? 'warning' : 'error');
    } finally {
      setWithdrawing(false);
      setToWithdraw(null);
      reloadAll();
    }
  };
  const withdrawMessage = toWithdraw
    ? `¿Retirar el aporte de ${formatMoney(toWithdraw.amount)} del ${formatDate(toWithdraw.date)}? Dejará de contar en el acumulado.`
    : '';

  return (
    <Box sx={{ mb: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" component="h2">Aportes</Typography>
        {contributeButton}
      </Stack>
      <ContributionsBody
        contributionsFetch={contributionsFetch} rows={rows} columns={buildColumns(myIds, setToWithdraw)}
        emptyAction={contributeButton}
      />
      {formOpen ? (
        <ContributionFormDialog planId={plan.id} onClose={() => setFormOpen(false)} onSaved={handleSaved} />
      ) : null}
      <ConfirmDialog
        open={Boolean(toWithdraw)}
        title="Retirar aporte"
        message={withdrawMessage}
        confirmLabel="Retirar"
        loading={withdrawing}
        onConfirm={handleWithdraw}
        onCancel={() => setToWithdraw(null)}
      />
    </Box>
  );
}
