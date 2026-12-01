import { useState } from 'react';
import { Button, Chip, IconButton, Stack, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

import * as categoryService from '../../services/categoryService';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import PageHeader from '../../components/PageHeader';
import { CATEGORY_TYPES, getCodeInfo } from '../../constants/domainCodes';
import { getErrorMessage } from '../../utils/apiError';
import { hasPermission, hasRole, PERMISSIONS, ROLES } from '../../utils/authorities';
import CategoryFilters from './components/CategoryFilters';
import CategoryFormDialog from './components/CategoryFormDialog';

function renderTypeChip(type) {
  const info = getCodeInfo(CATEGORY_TYPES, type);
  return <Chip label={info.label} color={info.color} size="small" />;
}

function renderScopeChip(isGlobal) {
  return <Chip label={isGlobal ? 'Global' : 'Propia'} color={isGlobal ? 'primary' : 'default'} size="small" />;
}

const BASE_COLUMNS = [
  { field: 'name', header: 'Nombre' },
  { field: 'type', header: 'Tipo', render: (row) => renderTypeChip(row.type) },
  { field: 'global', header: 'Alcance', render: (row) => renderScopeChip(row.global) },
];

function buildColumns(canWrite, isAdmin, onEdit, onDelete) {
  if (!canWrite) {
    return BASE_COLUMNS;
  }
  const actionsColumn = {
    field: 'actions',
    header: 'Acciones',
    render: (row) => {
      if (row.global && !isAdmin) {
        return null;
      }
      return (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Editar">
            <IconButton size="small" aria-label={`Editar ${row.name}`} onClick={() => onEdit(row)}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton size="small" color="error" aria-label={`Eliminar ${row.name}`} onClick={() => onDelete(row)}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      );
    },
  };
  return [...BASE_COLUMNS, actionsColumn];
}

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

function renderCategoriesBody({
  categories, loading, error, reload, scope, typeFilter, onScopeChange, onTypeChange, columns, createButton, globalOnly,
}) {
  if (error) {
    return <ErrorAlert error={error} onRetry={reload} />;
  }
  if (!loading && categories?.length === 0) {
    return <EmptyState message="Aún no hay categorías registradas." action={createButton} />;
  }
  return (
    <>
      <CategoryFilters
        scope={scope}
        type={typeFilter}
        onScopeChange={onScopeChange}
        onTypeChange={onTypeChange}
        globalOnly={globalOnly}
      />
      <DataTable
        columns={columns}
        rows={applyCategoryFilters(categories, scope, typeFilter)}
        loading={loading}
        emptyMessage="No hay categorías con estos filtros."
      />
    </>
  );
}

/**
 * Categorías: globales del sistema y propias del usuario, con filtros y CRUD según rol/permiso.
 * Responsable: Juan José (Persona B)
 */
export default function CategoriesPage() {
  const { user } = useAuth();
  const { notify } = useNotification();
  const isAdmin = hasRole(user, ROLES.ADMIN);
  const canWriteOwn = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
  // Un ADMIN sin FINANCE_WRITE (CATALOG_ADMIN) solo gestiona categorías globales; el backend rechaza las propias.
  const globalOnly = isAdmin && !canWriteOwn;
  const canWrite = canWriteOwn || hasPermission(user, PERMISSIONS.CATALOG_ADMIN);

  const [scope, setScope] = useState('all');
  const [typeFilter, setTypeFilter] = useState('');
  const [formCategory, setFormCategory] = useState(undefined);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data: categories, loading, error, reload } = useFetch(() => categoryService.getAll(), []);

  const handleSaved = () => {
    setFormCategory(undefined);
    reload();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await categoryService.remove(deleteTarget.id);
      notify('Categoría eliminada.', 'success');
      reload();
    } catch (deleteError) {
      const status = deleteError.response?.status;
      notify(getErrorMessage(deleteError), status === 403 ? 'warning' : 'error');
      if (status === 404) {
        reload();
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const createButton = canWrite ? (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormCategory(null)}>
      Nueva categoría
    </Button>
  ) : null;

  return (
    <>
      <PageHeader
        title="Categorías"
        subtitle={globalOnly ? 'Categorías globales del sistema' : 'Categorías globales y propias para clasificar tus movimientos'}
        actions={createButton}
      />

      {renderCategoriesBody({
        categories,
        loading,
        error,
        reload,
        // Un ADMIN sin FINANCE_WRITE no tiene categorías propias: solo se muestran las globales.
        scope: globalOnly ? 'global' : scope,
        globalOnly,
        typeFilter,
        onScopeChange: setScope,
        onTypeChange: setTypeFilter,
        columns: buildColumns(canWrite, isAdmin, setFormCategory, setDeleteTarget),
        createButton,
      })}

      {formCategory !== undefined ? (
        <CategoryFormDialog
          category={formCategory}
          isAdmin={isAdmin}
          globalOnly={globalOnly}
          onClose={() => setFormCategory(undefined)}
          onSaved={handleSaved}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar categoría"
        message={deleteTarget ? `¿Eliminar la categoría «${deleteTarget.name}»? Esta acción no se puede deshacer.` : ''}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
