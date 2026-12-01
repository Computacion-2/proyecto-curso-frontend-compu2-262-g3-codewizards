import {
  createAcademicProgram,
  getPublicAcademicPrograms,
  removeAcademicProgram,
  updateAcademicProgram,
} from '../../services/catalogService';
import CatalogManager from './components/CatalogManager';

const CONFIG = {
  title: 'Programas académicos',
  subtitle: 'Programas que las personas pueden elegir al registrarse y en su perfil',
  noun: 'Programa',
  nounLower: 'programa',
  feminine: false,
  fields: [{ name: 'name', label: 'Nombre', maxLength: 100 }],
  columns: [{ field: 'name', header: 'Nombre' }],
  getAll: getPublicAcademicPrograms,
  create: createAcademicProgram,
  update: updateAcademicProgram,
  remove: removeAcademicProgram,
  getKey: (row) => row.id,
  getName: (row) => row.name,
};

/**
 * Programas académicos (solo ADMIN): CRUD del catálogo.
 * Responsable: Jhostin (Persona A)
 */
export default function AcademicProgramsPage() {
  return <CatalogManager config={CONFIG} />;
}
