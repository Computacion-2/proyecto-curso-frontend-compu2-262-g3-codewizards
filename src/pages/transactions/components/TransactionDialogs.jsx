import FinanceDelete from './FinanceDelete';
import FinanceForm from './FinanceForm';
import * as transactions from '../../../services/transactionService';
import {
  AMOUNT_FIELD, catalogFields, DATE_FIELD, DESCRIPTION_FIELD, RECEIPT_FIELD, transactionBody, transactionValues,
} from '../transactionFields';

// Responsable: Persona B.
export default function TransactionDialogs({ dialog, accounts, categories, onClose, onChanged }) {
  const { mode, row } = dialog;
  if (mode === 'delete') {
    return <FinanceDelete title="Eliminar movimiento" message="¿Quieres eliminar este movimiento?"
      remove={() => transactions.remove(row.id)} onClose={onClose}
      onRemoved={(success) => onChanged(success, 'Movimiento eliminado.', true)} />;
  }

  const fields = [...catalogFields(accounts, categories, row?.financialAccountId),
    AMOUNT_FIELD, DATE_FIELD, DESCRIPTION_FIELD, RECEIPT_FIELD];
  return (
    <FinanceForm
      title={row ? 'Editar movimiento' : 'Nuevo movimiento'}
      fields={fields}
      initial={transactionValues(row)}
      save={(values) => row ? transactions.update(row.id, transactionBody(values)) : transactions.create(transactionBody(values))}
      onSaved={(success) => onChanged(success, row ? 'Movimiento actualizado.' : 'Movimiento creado.')}
      onClose={onClose}
    />
  );
}
