import { useState } from 'react';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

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

/**
 * Pantalla de un catálogo (monedas, programas o tipos de cuenta): listado y creación.
 * Las tres páginas de administración solo cambian la `config`, por eso la lógica vive aquí una sola vez.
 * Responsable: Jhostin (Persona A)
 * Props: config { title, subtitle, noun, nounLower, feminine, columns, fields, getAll, create, getKey }
 */
export default function CatalogManager({ config }) {
  const { notify } = useNotification();
  const { data, loading, error, reload } = useFetch(() => config.getAll(), []);
  const [formOpen, setFormOpen] = useState(false);

  const hasNoRows = !loading && !error && data?.length === 0;
  const showTable = !error && !hasNoRows;

  const handleSaved = () => {
    setFormOpen(false);
    notify(successMessage(config, 'cread'), 'success');
    reload();
  };

  const newButton = (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>
      {`${config.feminine ? 'Nueva' : 'Nuevo'} ${config.nounLower}`}
    </Button>
  );

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle} actions={newButton} />
      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoRows ? <EmptyState message={`No hay ${config.nounLower}s registrados.`} action={newButton} /> : null}
      {showTable ? (
        <DataTable columns={config.columns} rows={data} loading={loading} getRowId={config.getKey} />
      ) : null}
      {formOpen ? (
        <CatalogFormDialog config={config} onClose={() => setFormOpen(false)} onSaved={handleSaved} />
      ) : null}
    </>
  );
}
