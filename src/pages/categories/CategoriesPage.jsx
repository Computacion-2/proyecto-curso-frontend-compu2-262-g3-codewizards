import PageHeader from '../../components/PageHeader';

/**
 * Categorías
 * Responsable: Persona B
 *
 * TODO:
 *  - Pestañas o filtro: propias y globales; tipo ingreso/gasto.
 *  - CRUD de propias; las globales solo las edita un ADMIN (global: true).
 *  - 403 si un USER intenta editar una global.
 */
export default function CategoriesPage() {
  return <PageHeader title="Categorías" />;
}
