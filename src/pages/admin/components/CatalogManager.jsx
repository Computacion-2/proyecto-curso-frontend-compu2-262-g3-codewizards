import { useState } from 'react';
import { Button, IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';

import useFetch from '../../../hooks/useFetch';
import useNotification from '../../../hooks/useNotification';
import DataTable from '../../../components/DataTable';
import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import PageHeader from '../../../components/PageHeader';
import CatalogFormDialog from './CatalogFormDialog';

/** «Moneda creada.» / «Tipo de cuenta creado.»: el participio concuerda con el género del sustantivo. */
function successMessage(config, stem) {
  return `${config.noun} ${stem}${config.feminine ? 'a' : 'o'}.`;
}

/** Columnas de la config más la columna «Acciones» (un botón por acción, con su `aria-label`). */
function buildColumns(config, onEdit) {
  const actions = {
    field: 'actions',
    header: 'Acciones',
    render: (row) => (
      <Tooltip title="Editar">
        <IconButton aria-label={`Editar ${config.nounLower}`} onClick={() => onEdit(row)}>
          <EditIcon />
        </IconButton>
      </Tooltip>
    ),
  };
  return [...config.columns, actions];
}

/**
 * Pantalla de un catálogo (monedas, programas o tipos de cuenta): listado, creación y edición.
 * Las tres páginas de administración solo cambian la `config`, por eso la lógica vive aquí una sola vez.
 * Responsable: Jhostin (Persona A)
 * Props: config { title, subtitle, noun, nounLower, feminine, columns, fields, getAll, create, update, getKey }
 */
export default function CatalogManager({ config }) {
  const { notify } = useNotification();
  const { data, loading, error, reload } = useFetch(() => config.getAll(), []);
  // null = diálogo cerrado; { editing: null } = crear; { editing: fila } = editar.
  const [dialog, setDialog] = useState(null);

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

  const newButton = (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ editing: null })}>
      {`${config.feminine ? 'Nueva' : 'Nuevo'} ${config.nounLower}`}
    </Button>
  );

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle} actions={newButton} />
      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoRows ? <EmptyState message={`No hay ${config.nounLower}s registrados.`} action={newButton} /> : null}
      {showTable ? (
        <DataTable
          columns={buildColumns(config, (row) => setDialog({ editing: row }))}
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
    </>
  );
}
