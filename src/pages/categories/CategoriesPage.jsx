import { useState } from 'react';
import { Chip } from '@mui/material';

import * as categoryService from '../../services/categoryService';
import useFetch from '../../hooks/useFetch';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import PageHeader from '../../components/PageHeader';
import { CATEGORY_TYPES, getCodeInfo } from '../../constants/domainCodes';
import CategoryFilters from './components/CategoryFilters';

function renderTypeChip(type) {
  const info = getCodeInfo(CATEGORY_TYPES, type);
  return <Chip label={info.label} color={info.color} size="small" />;
}

function renderScopeChip(isGlobal) {
  return <Chip label={isGlobal ? 'Global' : 'Propia'} color={isGlobal ? 'primary' : 'default'} size="small" />;
}

const COLUMNS = [
  { field: 'name', header: 'Nombre' },
  { field: 'type', header: 'Tipo', render: (row) => renderTypeChip(row.type) },
  { field: 'global', header: 'Alcance', render: (row) => renderScopeChip(row.global) },
];

function matchesScope(category, scope) {
  if (scope === 'own') {
    return !category.global;
  }
  if (scope === 'global') {
    return Boolean(category.global);
  }
  return true;
}

function applyCategoryFilters(categories, scope, typeFilter) {
  return (categories ?? []).filter(
    (category) => matchesScope(category, scope) && (!typeFilter || category.type === typeFilter),
  );
}

/**
 * Categorías: globales del sistema y propias del usuario, con filtros por alcance y tipo.
 * Responsable: Juan José (Persona B)
 */
export default function CategoriesPage() {
  const [scope, setScope] = useState('all');
  const [typeFilter, setTypeFilter] = useState('');
  const { data: categories, loading, error, reload } = useFetch(() => categoryService.getAll(), []);

  const hasNoCategories = !loading && !error && categories?.length === 0;

  return (
    <>
      <PageHeader title="Categorías" subtitle="Categorías globales y propias para clasificar tus movimientos" />
      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoCategories ? <EmptyState message="Aún no hay categorías registradas." /> : null}
      {!error && !hasNoCategories ? (
        <>
          <CategoryFilters
            scope={scope}
            type={typeFilter}
            onScopeChange={setScope}
            onTypeChange={setTypeFilter}
          />
          <DataTable
            columns={COLUMNS}
            rows={applyCategoryFilters(categories, scope, typeFilter)}
            loading={loading}
            emptyMessage="No hay categorías con estos filtros."
          />
        </>
      ) : null}
    </>
  );
}
