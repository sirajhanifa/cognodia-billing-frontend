import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import MuiTable from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import type { TableColumn } from '../interfaces/component.interface'
import { sky } from '../theme'

interface TableProps<T> {
  columns: TableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  emptyMessage?: string
}

// <T> means the table works with any kind of row: customers, invoices, ...
function Table<T>({ columns, rows, getRowId, emptyMessage = 'No data found' }: TableProps<T>) {
  return (
    <Paper sx={{ borderRadius: '12px', overflow: 'hidden' }}>
      {/* Only the table scrolls sideways on a narrow screen, not the footer */}
      <TableContainer>
        <MuiTable size="small" sx={{ '& .MuiTableCell-root': { px: 2, py: 1.25, fontSize: 13.5 } }}>
          <TableHead sx={{ bgcolor: sky[50] }}>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  align={column.align}
                  sx={{
                    '&.MuiTableCell-root': { fontSize: 11.5 },
                    color: 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={getRowId(row)} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                {columns.map((column) => (
                  <TableCell key={column.key} align={column.align}>
                    {column.render ? column.render(row) : String(row[column.key] ?? '-')}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </MuiTable>
      </TableContainer>
      {rows.length > 0 && (
        <Box sx={{ px: 2, py: 1, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary">
            {rows.length} {rows.length === 1 ? 'record' : 'records'}
          </Typography>
        </Box>
      )}
    </Paper>
  )
}

export default Table
