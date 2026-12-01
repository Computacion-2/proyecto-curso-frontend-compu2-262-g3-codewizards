import { getPublicAcademicPrograms } from '../../services/catalogService';
import CatalogManager from './components/CatalogManager';

const CONFIG = {
  title: 'Programas académicos',
  subtitle: 'Programas que las personas pueden elegir al registrarse y en su perfil',
  nounLower: 'programa',
  columns: [{ field: 'name', header: 'Nombre' }],
  getAll: getPublicAcademicPrograms,
  getKey: (row) => row.id,
};

/**
 * Programas académicos (solo ADMIN): CRUD del catálogo.
 * Responsable: Jhostin (Persona A)
 */
export default function AcademicProgramsPage() {
  return <CatalogManager config={CONFIG} />;
}
