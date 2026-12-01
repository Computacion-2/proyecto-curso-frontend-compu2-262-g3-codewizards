import { useState } from 'react';
import { Button, IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

import useFetch from '../../../hooks/useFetch';
import useNotification from '../../../hooks/useNotification';
import ConfirmDialog from '../../../components/ConfirmDialog';
import DataTable from '../../../components/DataTable';
import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import PageHeader from '../../../components/PageHeader';
import { getErrorMessage } from '../../../utils/apiError';
import CatalogFormDialog from './CatalogFormDialog';

/** «Moneda creada.» / «Tipo de cuenta creado.»: el participio concuerda con el género del sustantivo. */
function successMessage(config, stem) {
  return `${config.noun} ${stem}${config.feminine ? 'a' : 'o'}.`;
}

/** Texto del botón de crear: «Nueva moneda» / «Nuevo programa». */
function getNewLabel(config) {
  return `${config.feminine ? 'Nueva' : 'Nuevo'} ${config.nounLower}`;
}

/** Texto de la confirmación de eliminar; vacío mientras no hay fila seleccionada. */
function getDeleteMessage(config, row) {
  return row ? `¿Eliminar ${config.getName(row)}? Esta acción no se puede deshacer.` : '';
}

/** Error de una acción: advertencia si el backend responde 403 y error en los demás casos (409, 404, red…). */
function notifyActionError(error, notify) {
  notify(getErrorMessage(error), error.response?.status === 403 ? 'warning' : 'error');
}

/** Columnas de la config más la columna «Acciones» (un botón por acción, con su `aria-label`). */
function buildColumns(config, { onEdit, onDelete }) {
  const actions = {
    field: 'actions',
    header: 'Acciones',
    render: (row) => (
      <>
        <Tooltip title="Editar">
          <IconButton aria-label={`Editar ${config.nounLower}`} onClick={() => onEdit(row)}>
            <EditIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Eliminar">
          <IconButton aria-label={`Eliminar ${config.nounLower}`} color="error" onClick={() => onDelete(row)}>
            <DeleteIcon />
          </IconButton>
        </Tooltip>
      </>
    ),
  };
  return [...config.columns, actions];
}

/**
 * Pantalla de un catálogo (monedas, programas o tipos de cuenta): listado, creación, edición y eliminación con confirmación.
 * Las tres páginas de administración solo cambian la `config`, por eso la lógica vive aquí una sola vez.
 * Responsable: Jhostin (Persona A)
 * Props: config { title, subtitle, noun, nounLower, feminine, columns, fields, getAll, create, update, remove, getKey, getName }
 */
export default function CatalogManager({ config }) {
  const { notify } = useNotification();
  const { data, loading, error, reload } = useFetch(() => config.getAll(), []);
  // null = diálogo cerrado; { editing: null } = crear; { editing: fila } = editar.
  const [dialog, setDialog] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hasNoRows = !loading && !error && data?.length === 0;
  const showTable = !error && !hasNoRows;

  const closeDialog = () => setDialog(null);
  const handleSaved = () => {
    notify(successMessage(config, dialog.editing ? 'actualizad' : 'cread'), 'success');
    closeDialog();
    reload();
  };
  const handleMissing = () => {
    closeDialog();
    reload();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await config.remove(config.getKey(toDelete));
      notify(successMessage(config, 'eliminad'), 'success');
    } catch (deleteError) {
      notifyActionError(deleteError, notify);
    } finally {
      setDeleting(false);
      setToDelete(null);
      reload();
    }
  };

  const newButton = (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ editing: null })}>
      {getNewLabel(config)}
    </Button>
  );

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle} actions={newButton} />
      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoRows ? <EmptyState message={`No hay ${config.nounLower}s registrados.`} action={newButton} /> : null}
      {showTable ? (
        <DataTable
          columns={buildColumns(config, { onEdit: (row) => setDialog({ editing: row }), onDelete: setToDelete })}
          rows={data}
          loading={loading}
          getRowId={config.getKey}
        />
      ) : null}
      {dialog ? (
        <CatalogFormDialog
          config={config}
          editing={dialog.editing}
          onClose={closeDialog}
          onSaved={handleSaved}
          onMissing={handleMissing}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Eliminar ${config.nounLower}`}
        message={getDeleteMessage(config, toDelete)}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
