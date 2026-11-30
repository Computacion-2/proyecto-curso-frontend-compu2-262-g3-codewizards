import { Box, Stack, Typography } from '@mui/material';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useFetch from '../../../hooks/useFetch';
import ErrorAlert from '../../../components/ErrorAlert';
import ParticipantsTable from './ParticipantsTable';

/**
 * Participantes de un plan. Carga sus propios datos con `useFetch` según el id del plan.
 * Responsable: Persona C
 * Props: plan (SavingsPlanResponse), progress (progreso del plan | null)
 */
export default function ParticipantsSection({ plan, progress }) {
  const { data: participants, loading, error, reload } = useFetch(
    () => savingsPlanService.getParticipants(plan.id),
    [plan.id],
  );

  return (
    <Box sx={{ mb: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" component="h2">Participantes</Typography>
      </Stack>
      {error ? (
        <ErrorAlert error={error} onRetry={reload} />
      ) : (
        <ParticipantsTable participants={participants} progress={progress} ownerName={plan.ownerName} loading={loading} />
      )}
    </Box>
  );
}
