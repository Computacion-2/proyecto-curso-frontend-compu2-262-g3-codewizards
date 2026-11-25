import PageHeader from '../../components/PageHeader';

/**
 * Cuentas
 * Responsable: Persona B
 *
 * TODO:
 *  - Listado de cuentas con su saldo (GET /accounts/{id}/balance).
 *  - Saldo consolidado arriba (GET /accounts/balance) con StatCard.
 *  - Crear, editar y desactivar/eliminar con FormDialog y ConfirmDialog.
 *  - Ocultar acciones de escritura si no tiene FINANCE_WRITE.
 */
export default function AccountsPage() {
  return <PageHeader title="Cuentas" />;
}
