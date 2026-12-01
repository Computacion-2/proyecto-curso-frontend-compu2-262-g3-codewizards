import useFetch from '../../../hooks/useFetch';
import DataTable from '../../../components/DataTable';
import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import PageHeader from '../../../components/PageHeader';

/**
 * Pantalla de un catálogo (monedas, programas o tipos de cuenta): carga el listado y lo muestra en una tabla.
 * Las tres páginas de administración solo cambian la `config`, por eso la lógica vive aquí una sola vez.
 * Responsable: Jhostin (Persona A)
 * Props: config { title, subtitle, nounLower, columns, getAll, getKey }
 */
export default function CatalogManager({ config }) {
  const { data, loading, error, reload } = useFetch(() => config.getAll(), []);

  const hasNoRows = !loading && !error && data?.length === 0;
  const showTable = !error && !hasNoRows;

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle} />
      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoRows ? <EmptyState message={`No hay ${config.nounLower}s registrados.`} /> : null}
      {showTable ? (
        <DataTable columns={config.columns} rows={data} loading={loading} getRowId={config.getKey} />
      ) : null}
    </>
  );
}
