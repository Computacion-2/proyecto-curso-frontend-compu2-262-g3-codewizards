import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Stack } from '@mui/material';
import ArchiveIcon from '@mui/icons-material/Archive';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import LogoutIcon from '@mui/icons-material/Logout';
import TaskAltIcon from '@mui/icons-material/TaskAlt';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useNotification from '../../../hooks/useNotification';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { getErrorMessage } from '../../../utils/apiError';
import SavingsPlanFormDialog from './SavingsPlanFormDialog';

// Una entrada por acción con confirmación: así un solo ConfirmDialog sirve para todas (complexity ≤ 10).
const ACTIONS = {
  close: {
    label: 'Cerrar plan',
    icon: TaskAltIcon,
    color: 'success',
    title: 'Cerrar plan',
    message: (plan) => `¿Cerrar el plan ${plan.name}? Ya no se podrán agregar aportes ni invitaciones.`,
    confirmLabel: 'Cerrar plan',
    confirmColor: 'primary',
    run: (plan) => savingsPlanService.close(plan.id),
    success: 'Plan cerrado.',
    navigates: false,
  },
  archive: {
    label: 'Archivar',
    icon: ArchiveIcon,
    color: 'primary',
    title: 'Archivar plan',
    message: (plan) => `¿Archivar el plan ${plan.name}? Los aportes se conservan.`,
    confirmLabel: 'Archivar',
    confirmColor: 'primary',
    run: (plan) => savingsPlanService.archive(plan.id),
    success: 'Plan archivado.',
    navigates: false,
  },
  leave: {
    label: 'Salir del plan',
    icon: LogoutIcon,
    color: 'warning',
    title: 'Salir del plan',
    message: (plan) => `¿Salir del plan ${plan.name}? Tus aportes se conservan y seguirán contando en el acumulado.`,
    confirmLabel: 'Salir',
    confirmColor: 'error',
    run: (plan) => savingsPlanService.leave(plan.id),
    success: 'Saliste del plan.',
    navigates: true,
  },
  // 409 si el plan tiene historial o participantes adicionales (CA-62): lo decide el backend.
  remove: {
    label: 'Eliminar',
    icon: DeleteIcon,
    color: 'error',
    title: 'Eliminar plan',
    message: (plan) => `¿Eliminar el plan ${plan.name}?`,
    confirmLabel: 'Eliminar',
    confirmColor: 'error',
    run: (plan) => savingsPlanService.remove(plan.id),
    success: 'Plan eliminado.',
    navigates: true,
  },
};

// «Editar» no pide confirmación: abre el formulario del plan (HU-13).
const EDIT_BUTTON = { label: 'Editar', icon: EditIcon, color: 'primary' };

/** Severidad de la notificación de una acción fallida (architecture.md → Manejo de errores). */
function errorSeverity(error) {
  return error.response?.status === 403 ? 'warning' : 'error';
}

/**
 * Acciones del propietario (RN-07, RN-08): cerrar solo activo y con la meta alcanzada (C-09); archivar si no lo
 * está; editar solo activo (CA-58); eliminar siempre (CA-61).
 */
function ownerActions(plan, progress) {
  const active = plan.status === 'A';
  const goalReached = Number(progress?.accumulatedAmount) >= Number(plan.targetAmount);
  const keys = [];
  if (active && goalReached) {
    keys.push('close');
  }
  if (plan.status !== 'R') {
    keys.push('archive');
  }
  if (active) {
    keys.push('edit');
  }
  keys.push('remove');
  return keys;
}

/** Acciones de un participante que no es propietario: salir, solo de un plan activo (RN-06, CA-52). */
function memberActions(plan) {
  return plan.status === 'A' ? ['leave'] : [];
}

/** Qué botones se ven, calculado en el render (S15: dato derivado). */
function visibleActions({ plan, progress, isOwner }) {
  return isOwner ? ownerActions(plan, progress) : memberActions(plan);
}

/**
 * Botones del encabezado del detalle: cerrar, archivar, salir y eliminar (con confirmación) y editar (formulario).
 * Responsable: Persona C
 * Props: plan (SavingsPlanResponse), progress (progreso del plan | null), isOwner, onChanged()
 */
export default function PlanActions({ plan, progress, isOwner, onChanged }) {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [pending, setPending] = useState(null);
  const [running, setRunning] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const action = pending ? ACTIONS[pending] : null;

  const openAction = (key) => (key === 'edit' ? setEditOpen(true) : setPending(key));

  // El diálogo ya notifica «Plan actualizado.»; aquí se cierra y se recarga el detalle.
  const handleEdited = () => {
    setEditOpen(false);
    onChanged();
  };

  const handleConfirm = async () => {
    setRunning(true);
    try {
      await action.run(plan);
      notify(action.success, 'success');
      if (action.navigates) {
        navigate('/savings-plans');
        return;
      }
      onChanged();
    } catch (error) {
      notify(getErrorMessage(error), errorSeverity(error));
      onChanged();
    } finally {
      setRunning(false);
      setPending(null);
    }
  };

  return (
    <>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
        {visibleActions({ plan, progress, isOwner }).map((key) => {
          const { label, icon: Icon, color } = key === 'edit' ? EDIT_BUTTON : ACTIONS[key];
          return (
            <Button key={key} variant="outlined" color={color} startIcon={<Icon />} onClick={() => openAction(key)}>
              {label}
            </Button>
          );
        })}
      </Stack>
      <ConfirmDialog
        open={Boolean(action)}
        title={action?.title ?? ''}
        message={action ? action.message(plan) : ''}
        confirmLabel={action?.confirmLabel}
        confirmColor={action?.confirmColor}
        loading={running}
        onConfirm={handleConfirm}
        onCancel={() => setPending(null)}
      />
      {editOpen ? <SavingsPlanFormDialog plan={plan} onClose={() => setEditOpen(false)} onSaved={handleEdited} /> : null}
    </>
  );
}
