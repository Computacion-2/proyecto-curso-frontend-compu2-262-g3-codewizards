import { useState } from 'react';
import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useFetch from '../../../hooks/useFetch';
import DataTable from '../../../components/DataTable';
import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import MoneyText from '../../../components/MoneyText';
import { CONTRIBUTION_STATUSES, getCodeInfo } from '../../../constants/domainCodes';
import { formatDate } from '../../../utils/format';
import ContributionFormDialog from './ContributionFormDialog';

/** Las filas «Retirado» se ven en gris (RN-04: el retiro no borra el aporte). */
function cellSx(row) {
  return row.status === 'R' ? { color: 'text.disabled' } : undefined;
}

function StatusChip({ status }) {
  const info = getCodeInfo(CONTRIBUTION_STATUSES, status);
  return <Chip label={info.label} color={info.color} size="small" />;
}

const COLUMNS = [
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

/** Del más reciente al más antiguo (CA-20): fecha desc. y luego id desc. */
function byNewest(a, b) {
  return b.date.localeCompare(a.date) || b.id - a.id;
}

/** Cuerpo de la sección: error de carga, estado vacío o tabla. */
function ContributionsBody({ contributionsFetch, rows, emptyAction }) {
  const { loading, error, reload } = contributionsFetch;
  if (error) {
    return <ErrorAlert error={error} onRetry={reload} />;
  }
  if (!loading && rows.length === 0) {
    return <Paper variant="outlined"><EmptyState message="Aún no hay aportes" action={emptyAction} /></Paper>;
  }
  return <DataTable columns={COLUMNS} rows={rows} loading={loading} />;
}

/**
 * Aportes de un plan. Carga sus propios datos con `useFetch` según el id del plan y avisa a la página con
 * `onChanged` cuando cambian, para que recargue el progreso (CA-25).
 * Responsable: Persona C
 * Props: plan (SavingsPlanResponse), onChanged()
 */
export default function ContributionsSection({ plan, onChanged }) {
  const [formOpen, setFormOpen] = useState(false);
  const contributionsFetch = useFetch(() => savingsPlanService.getContributions(plan.id), [plan.id]);
  // Copia antes de ordenar: `sort` muta el arreglo y `data` es estado de useFetch (S14/S15: no mutar).
  const rows = [...(contributionsFetch.data ?? [])].sort(byNewest);
  // Solo un plan activo admite aportes (RN-07, CA-30).
  const contributeButton = plan.status === 'A' ? (
    <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>
      Aportar
    </Button>
  ) : null;

  const handleSaved = () => {
    setFormOpen(false);
    contributionsFetch.reload();
    onChanged();
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" component="h2">Aportes</Typography>
        {contributeButton}
      </Stack>
      <ContributionsBody contributionsFetch={contributionsFetch} rows={rows} emptyAction={contributeButton} />
      {formOpen ? (
        <ContributionFormDialog planId={plan.id} onClose={() => setFormOpen(false)} onSaved={handleSaved} />
      ) : null}
    </Box>
  );
}
