import {
  Box,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from '@mui/material';

import EmptyState from './EmptyState';

const defaultGetRowId = (row) => row.id;
const CLICKABLE_ROW_SX = { cursor: 'pointer' };
const LOADER_BOX_SX = { display: 'flex', justifyContent: 'center', py: 6 };

function renderCell(column, row) {
  return column.render ? column.render(row) : row[column.field];
}

function getRowHandler(onRowClick, row) {
  return onRowClick ? () => onRowClick(row) : undefined;
}

function isPaginated(total, page, onPageChange) {
  return Number.isInteger(total) && Number.isInteger(page) && Boolean(onPageChange);
}

function formatDisplayedRows({ from, to, count }) {
  return `${from}–${to} de ${count}`;
}

/**
 * Tabla genérica reutilizada por todos los listados.
 * Responsable: Juan José (Persona B)
 * Props:
 *   columns: [{ field, header, render?(row) }]
 *   rows: []
 *   loading (false), emptyMessage ('No hay registros.'), onRowClick?(row), getRowId ((row) => row.id)
 *   page?, size (20), total?, onPageChange?(page)   ← paginación del backend (Page de Spring)
 */
export default function DataTable({
  columns,
  rows,
  loading = false,
  emptyMessage = 'No hay registros.',
  onRowClick,
  getRowId = defaultGetRowId,
  page,
  size = 20,
  total,
  onPageChange,
}) {
  if (loading) {
    return (
      <Paper variant="outlined">
        <Box sx={LOADER_BOX_SX}>
          <CircularProgress />
        </Box>
      </Paper>
    );
  }

  const safeRows = rows ?? [];
  if (safeRows.length === 0) {
    return (
      <Paper variant="outlined">
        <EmptyState message={emptyMessage} />
      </Paper>
    );
  }

  const clickable = Boolean(onRowClick);
  const rowSx = clickable ? CLICKABLE_ROW_SX : undefined;

  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.field}>{col.header}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {safeRows.map((row) => (
              <TableRow
                key={getRowId(row)}
                hover={clickable}
                onClick={getRowHandler(onRowClick, row)}
                sx={rowSx}
              >
                {columns.map((col) => (
                  <TableCell key={col.field}>{renderCell(col, row)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {isPaginated(total, page, onPageChange) ? (
        <TablePagination
          component="div"
          count={total}
          page={page}
          rowsPerPage={size}
          onPageChange={(_event, newPage) => onPageChange(newPage)}
          rowsPerPageOptions={[]}
          labelDisplayedRows={formatDisplayedRows}
        />
      ) : null}
    </Paper>
  );
}
