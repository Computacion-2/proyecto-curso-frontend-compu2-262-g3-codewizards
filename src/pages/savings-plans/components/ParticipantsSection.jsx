import { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useFetch from '../../../hooks/useFetch';
import ErrorAlert from '../../../components/ErrorAlert';
import InviteParticipantDialog from './InviteParticipantDialog';
import ParticipantsTable from './ParticipantsTable';

/**
 * Participantes de un plan. Carga sus propios datos con `useFetch` según el id del plan y avisa a la página con
 * `onChanged` cuando cambian, para que recargue el plan y el progreso (C-16).
 * Responsable: Persona C
 * Props: plan (SavingsPlanResponse), progress (progreso del plan | null), isOwner, onChanged()
 */
export default function ParticipantsSection({ plan, progress, isOwner, onChanged }) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const { data: participants, loading, error, reload } = useFetch(
    () => savingsPlanService.getParticipants(plan.id),
    [plan.id],
  );
  // Solo el propietario invita, y solo en planes compartidos y activos (RN-05, RN-07, RN-09).
  const canInvite = isOwner && plan.status === 'A' && plan.shared === 'S';

  const handleInvited = () => {
    setInviteOpen(false);
    reload();
    onChanged();
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" component="h2">Participantes</Typography>
        {canInvite ? (
          <Button variant="outlined" size="small" startIcon={<PersonAddIcon />} onClick={() => setInviteOpen(true)}>
            Invitar
          </Button>
        ) : null}
      </Stack>
      {error ? (
        <ErrorAlert error={error} onRetry={reload} />
      ) : (
        <ParticipantsTable participants={participants} progress={progress} ownerName={plan.ownerName} loading={loading} />
      )}
      {inviteOpen ? (
        <InviteParticipantDialog planId={plan.id} onClose={() => setInviteOpen(false)} onSaved={handleInvited} />
      ) : null}
    </Box>
  );
}
