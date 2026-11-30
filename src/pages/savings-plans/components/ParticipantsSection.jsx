import { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useFetch from '../../../hooks/useFetch';
import useNotification from '../../../hooks/useNotification';
import ConfirmDialog from '../../../components/ConfirmDialog';
import ErrorAlert from '../../../components/ErrorAlert';
import { getErrorMessage } from '../../../utils/apiError';
import InviteParticipantDialog from './InviteParticipantDialog';
import ParticipantGoalDialog from './ParticipantGoalDialog';
import ParticipantsTable from './ParticipantsTable';

/**
 * Participantes de un plan. Carga sus propios datos con `useFetch` según el id del plan y avisa a la página con
 * `onChanged` cuando cambian, para que recargue el plan y el progreso (C-16).
 * Responsable: Persona C
 * Props: plan (SavingsPlanResponse), progress (progreso del plan | null), isOwner, onChanged()
 */
export default function ParticipantsSection({ plan, progress, isOwner, onChanged }) {
  const { notify } = useNotification();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [toWithdraw, setToWithdraw] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [goalParticipant, setGoalParticipant] = useState(null);
  const { data: participants, loading, error, reload } = useFetch(
    () => savingsPlanService.getParticipants(plan.id),
    [plan.id],
  );
  // Solo el propietario invita, y solo en planes compartidos y activos (RN-05, RN-07, RN-09).
  const canInvite = isOwner && plan.status === 'A' && plan.shared === 'S';
  // Retirar participantes: solo el propietario y con el plan activo (RN-05, RN-07).
  const canManage = isOwner && plan.status === 'A';

  // Invitar o cambiar una meta: cerrar el diálogo, recargar la tabla y avisar a la página (C-16).
  const handleInvited = () => {
    setInviteOpen(false);
    reload();
    onChanged();
  };

  const handleGoalSaved = () => {
    setGoalParticipant(null);
    reload();
    onChanged();
  };

  // Retirar no borra: el participante queda «Retirado» y sus aportes se conservan (RN-04).
  const handleWithdraw = async () => {
    setWithdrawing(true);
    try {
      await savingsPlanService.withdrawParticipant(plan.id, toWithdraw.id);
      notify('Participante retirado.', 'success');
    } catch (error) {
      notify(getErrorMessage(error), error.response?.status === 403 ? 'warning' : 'error');
    } finally {
      setWithdrawing(false);
      setToWithdraw(null);
      reload();
      onChanged();
    }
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
        <ParticipantsTable
          participants={participants} progress={progress} ownerName={plan.ownerName} loading={loading}
          canManage={canManage} onEditGoal={setGoalParticipant} onWithdraw={setToWithdraw}
        />
      )}
      {inviteOpen ? (
        <InviteParticipantDialog planId={plan.id} onClose={() => setInviteOpen(false)} onSaved={handleInvited} />
      ) : null}
      {goalParticipant ? (
        <ParticipantGoalDialog
          planId={plan.id} participant={goalParticipant}
          onClose={() => setGoalParticipant(null)} onSaved={handleGoalSaved}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(toWithdraw)}
        title="Retirar participante"
        message={toWithdraw ? `¿Retirar a ${toWithdraw.participantName} del plan? Sus aportes se conservan.` : ''}
        confirmLabel="Retirar"
        loading={withdrawing}
        onConfirm={handleWithdraw}
        onCancel={() => setToWithdraw(null)}
      />
    </Box>
  );
}
