import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import useFetch from '../../../hooks/useFetch';
import * as budgets from '../../../services/budgetService';
import FinanceForm from '../../transactions/components/FinanceForm';

const fieldName = (index) => `items[${index}].capAmount`;

function SuggestionForm({ rows, period, onClose, onSaved }) {
  const values = {};
  const fields = rows.map((row, index) => {
    const name = fieldName(index);
    values[name] = row.capAmount;
    return { name, label: `Tope para ${row.categoryName}`, type: 'number', required: true };
  });

  function save(edited) {
    const items = rows.map((row, index) => ({
      categoryId: row.categoryId,
      capAmount: edited[fieldName(index)] === '' ? null : Number(edited[fieldName(index)]),
    }));
    return budgets.confirmSuggestions({ ...period, items });
  }

  return <FinanceForm title="Sugerencias del mes anterior" fields={fields} initial={values}
    save={save} onSaved={onSaved} onClose={onClose} submitLabel="Confirmar sugerencias" />;
}

function SuggestionState({ query }) {
  if (query.loading) {
    return <CircularProgress size={28} aria-label="Cargando sugerencias" />;
  }
  if (query.error) {
    return <ErrorAlert error={query.error} onRetry={query.reload} />;
  }
  return <EmptyState message="No hay sugerencias para este periodo." />;
}

// Responsable: Persona B.
export default function BudgetSuggestions({ period, onClose, onSaved }) {
  const query = useFetch(() => budgets.getSuggestions(period), [period]);
  if (!query.loading && !query.error && query.data?.length) {
    return <SuggestionForm rows={query.data} period={period} onClose={onClose} onSaved={onSaved} />;
  }
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Sugerencias del mes anterior</DialogTitle>
      <DialogContent><SuggestionState query={query} /></DialogContent>
      <DialogActions><Button onClick={onClose}>Cerrar</Button></DialogActions>
    </Dialog>
  );
}
