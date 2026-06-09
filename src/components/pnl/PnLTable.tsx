import { Box, Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useCalculatedStore } from '../../stores/useCalculatedStore';
import { useDriverStore } from '../../stores/useDriverStore';
import { formatBps, formatCrore, formatPercent, formatSignedPercent } from '../../utils/formatters';

const columns = [
  'Actual',
  'Sim Base',
  'Sim Optimistic',
  'Sim Downside',
  'Var% Base vs Actual',
  'Prev Quarter',
  'Var% vs Prev Q',
  'Same Quarter LY',
  'Var% vs SQLY'
];

function formatCell(value: number, isPercent: boolean) {
  return isPercent ? formatPercent(value) : formatCrore(value);
}

function Variance({ value, isBps }: { value: number; isBps: boolean }) {
  const color = value >= 0 ? 'success' : Math.abs(value) < 3 ? 'warning' : 'error';
  return <Chip size="small" color={color} label={isBps ? formatBps(value) : formatSignedPercent(value)} sx={{ height: 21, fontWeight: 900 }} />;
}

export function PnLTable() {
  useDriverStore();
  const rows = useCalculatedStore.getState().getPnLTableRows();

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 1, pb: 0.5, alignItems: 'center' }}>
        <Typography fontWeight={900}>P&L Statement</Typography>
        <Typography variant="caption" color="text.secondary">
          Q1FY26 | All figures in ₹ Crore | Simulated columns recalculate live
        </Typography>
      </Box>
      <TableContainer sx={{ maxHeight: 520 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ minWidth: 190, left: 0, position: 'sticky', zIndex: 4, bgcolor: '#eef4f6', fontWeight: 900 }}>P&L Line</TableCell>
              {columns.map((column) => (
                <TableCell key={column} align="right" sx={{ whiteSpace: 'nowrap', bgcolor: '#eef4f6', fontWeight: 900 }}>
                  {column}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.key} hover sx={{ bgcolor: row.highlight ? '#f0fdfa' : 'inherit' }}>
                <TableCell
                  sx={{
                    position: 'sticky',
                    left: 0,
                    zIndex: 2,
                    bgcolor: row.highlight ? '#dff7f0' : 'white',
                    fontWeight: row.highlight ? 900 : 600,
                    borderLeft: row.highlight ? '4px solid #0f766e' : '4px solid transparent'
                  }}
                >
                  {row.label}
                </TableCell>
                <TableCell align="right">{formatCell(row.actual, row.isPercent)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>
                  {formatCell(row.simBase, row.isPercent)}
                </TableCell>
                <TableCell align="right">{formatCell(row.simOptimistic, row.isPercent)}</TableCell>
                <TableCell align="right">{formatCell(row.simDownside, row.isPercent)}</TableCell>
                <TableCell align="right">
                  <Variance value={row.varBaseVsActual} isBps={row.isPercent} />
                </TableCell>
                <TableCell align="right">{formatCell(row.prevQuarter, row.isPercent)}</TableCell>
                <TableCell align="right">
                  <Variance value={row.varVsPrevQ} isBps={row.isPercent} />
                </TableCell>
                <TableCell align="right">{formatCell(row.sameQuarterLY, row.isPercent)}</TableCell>
                <TableCell align="right">
                  <Variance value={row.varVsSQLY} isBps={row.isPercent} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
