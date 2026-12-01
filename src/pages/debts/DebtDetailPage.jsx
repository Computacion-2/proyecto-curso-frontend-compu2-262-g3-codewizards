import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Box, Button, Stack } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

import * as debtService from '../../services/debtService';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import PageHeader from '../../components/PageHeader';
import { getErrorMessage } from '../../utils/apiError';
import { hasPermission, PERMISSIONS } from '../../utils/authorities';
import DebtBalanceCards from './components/DebtBalanceCards';
import DebtFormDialog from './components/DebtFormDialog';
import DebtInfoCard from './components/DebtInfoCard';
import DebtPaymentsSection from './components/DebtPaymentsSection';

/** Severidad de la notificación de una acción fallida (architecture.md → Manejo de errores). */
function errorSeverity(error) {
  return error.response?.status === 403 ? 'warning' : 'error';
}

/** Deuda inexistente o de otro usuario: el backend responde 404 (RN-01). */
function DebtNotFound() {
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

/** Editar y eliminar solo desde el detalle (C-03). */
function DebtHeaderActions({ onEdit, onDelete }) {
  return (
    <Stack direction="row" spacing={1}>
      <Button variant="outlined" startIcon={<EditIcon />} onClick={onEdit}>Editar</Button>
      <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={onDelete}>Eliminar</Button>
    </Stack>
  );
}

/** Saldo, datos y abonos de la deuda; si alguna carga falla, ErrorAlert con «Reintentar». */
function DebtDetailContent({ debtFetch, balanceFetch, canWrite, onChanged }) {
  const loadError = debtFetch.error ?? balanceFetch.error;
  if (loadError) {
    return <Box sx={{ mb: 3 }}><ErrorAlert error={loadError} onRetry={onChanged} /></Box>;
  }
  const debt = debtFetch.data;
  return (
    <>
      <DebtBalanceCards balance={balanceFetch.data} loading={balanceFetch.loading} />
      <DebtInfoCard debt={debt} loading={debtFetch.loading} />
      {debt ? <DebtPaymentsSection debt={debt} canWrite={canWrite} onChanged={onChanged} /> : null}
    </>
  );
}

/**
 * Detalle de deuda: datos, saldo (total, abonado, pendiente), edición, eliminación y abonos.
 * Responsable: Persona C
 */
export default function DebtDetailPage() {
  const { debtId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useNotification();
  const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const debtFetch = useFetch(() => debtService.getById(debtId), [debtId]);
  const balanceFetch = useFetch(() => debtService.getBalance(debtId), [debtId]);
  const debt = debtFetch.data;

  // Después de editar la deuda o cambiar sus abonos, el estado P/C y el saldo pueden cambiar (RN-04).
  const reloadAll = () => {
    debtFetch.reload();
    balanceFetch.reload();
  };

  const handleEdited = () => {
    setEditOpen(false);
    reloadAll();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await debtService.remove(debt.id);
      notify('Deuda eliminada.', 'success');
      navigate('/debts');
    } catch (error) {
      // 409: la deuda tiene abonos (RN-06); el backend ya redacta el motivo.
      notify(getErrorMessage(error), errorSeverity(error));
      setDeleteOpen(false);
      if (error.response?.status === 404) {
        reloadAll();
      }
    } finally {
      setDeleting(false);
    }
  };

  if (debtFetch.error?.response?.status === 404) {
    return <DebtNotFound />;
  }

  // Botones de escritura solo con FINANCE_WRITE (RN-11) y cuando la deuda ya cargó.
  const actions = canWrite && debt ? (
    <DebtHeaderActions onEdit={() => setEditOpen(true)} onDelete={() => setDeleteOpen(true)} />
  ) : null;
  const title = debt ? debt.counterparty : 'Detalle de deuda';

  return (
    <>
      <PageHeader title={title} backTo="/debts" actions={actions} />
      <DebtDetailContent
        debtFetch={debtFetch}
        balanceFetch={balanceFetch}
        canWrite={canWrite}
        onChanged={reloadAll}
      />
      {editOpen ? <DebtFormDialog debt={debt} onClose={() => setEditOpen(false)} onSaved={handleEdited} /> : null}
      <ConfirmDialog
        open={deleteOpen}
        title="Eliminar deuda"
        message={`¿Eliminar la deuda con ${title}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );
}
