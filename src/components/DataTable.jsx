import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

/**
 * Tabla genérica reutilizada por todos los listados.
 * Responsable: Persona B (la usan todos: entregarla primero)
 * Props:
 *   columns: [{ field, header, render?(row) }]
 *   rows: []
 *   loading?, emptyMessage?, onRowClick?(row)
 *   page?, size?, total?, onPageChange?(page)   ← paginación del backend (Page de Spring)
 * TODO: render personalizado, loading, EmptyState, paginación (TablePagination) y hover.
 */
export default function DataTable({ columns, rows }) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          {columns.map((col) => (
            <TableCell key={col.field}>{col.header}</TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            {columns.map((col) => (
              <TableCell key={col.field}>{row[col.field]}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
