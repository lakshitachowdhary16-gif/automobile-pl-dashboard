import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useCalculatedStore } from '../../stores/useCalculatedStore';
import { useDriverStore } from '../../stores/useDriverStore';
import { formatCrore, formatPercent } from '../../utils/formatters';

type AiResponse =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text: string; table?: Array<Record<string, string | number>>; chart?: Array<Record<string, string | number>> };

function AiTable({ rows }: { rows: Array<Record<string, string | number>> }) {
  const columns = Object.keys(rows[0] ?? {});
  return (
    <Table size="small" sx={{ mt: 1 }}>
      <TableHead>
        <TableRow>
          {columns.map((column) => (
            <TableCell key={column} sx={{ fontWeight: 900 }}>
              {column}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={index}>
            {columns.map((column) => (
              <TableCell key={column}>{row[column]}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function AiChart({ data }: { data: Array<Record<string, string | number>> }) {
  return (
    <Box sx={{ height: 180, mt: 1 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="segment" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="EBITDA" fill="#0f766e" />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}

export function AiInsightsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const driver = useDriverStore();
  const cube = useCalculatedStore.getState().getCube();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<AiResponse[]>([
    {
      role: 'assistant',
      text: `Base scenario EBITDA is ${formatCrore(cube.scenarios.Base.ebitda)} at ${formatPercent(cube.scenarios.Base.ebitdaPct)}. Promotions, steel and forex exposure are the fastest margin levers in the current setup.`
    }
  ]);

  const suggestions = useMemo(
    () => [
      'Top 3 margin eroders',
      'PV vs 2W vs CV EBITDA table',
      'Explain EBITDA margin vs Actual',
      'PAT impact of steel and forex'
    ],
    []
  );

  const makeMockResponse = (query: string): AiResponse => {
    const lower = query.toLowerCase();
    const rows = (['PV', '2W', 'CV'] as const).map((segment) => ({
      Segment: segment,
      'Actual EBITDA': formatCrore(cube.bySegment[segment].Actual.ebitda),
      'Base EBITDA': formatCrore(cube.bySegment[segment].Base.ebitda),
      'Base EBITDA %': formatPercent(cube.bySegment[segment].Base.ebitdaPct)
    }));
    if (lower.includes('table') || lower.includes('pv') || lower.includes('2w') || lower.includes('cv')) {
      return {
        role: 'assistant',
        text: 'Segment profit pool is led by PV in absolute EBITDA, while 2W remains the margin-rich pool. CV is more sensitive to commodity and volume changes.',
        table: rows
      };
    }
    if (lower.includes('chart') || lower.includes('comparison')) {
      return {
        role: 'assistant',
        text: 'Here is the Base EBITDA split by segment.',
        chart: (['PV', '2W', 'CV'] as const).map((segment) => ({ segment, EBITDA: Math.round(cube.bySegment[segment].Base.ebitda) }))
      };
    }
    if (lower.includes('steel') || lower.includes('forex')) {
      return {
        role: 'assistant',
        text: `Steel is at ₹${driver.commodities.steel}/kg and net forex exposure is ${driver.netForexExposurePct}%. A combined upward move compresses raw-material cost and import-linked buckets first, then flows almost directly into EBITDA before tax shields soften PAT.`
      };
    }
    return {
      role: 'assistant',
      text: `Base vs Actual EBITDA variance is ${(cube.scenarios.Base.ebitdaPct - cube.actual.ebitdaPct) * 100 >= 0 ? 'favourable' : 'unfavourable'} by ${Math.round((cube.scenarios.Base.ebitdaPct - cube.actual.ebitdaPct) * 100)} bps. The main swing factors are volume/mix, sales promotions, commodity prices, net forex exposure and royalty status.`
    };
  };

  const send = (text = input) => {
    if (!text.trim()) return;
    setMessages((current) => [...current, { role: 'user', text }, makeMockResponse(text)]);
    setInput('');
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      ModalProps={{ disableEnforceFocus: true }}
      sx={{ pointerEvents: 'none', '& .MuiDrawer-paper': { width: { xs: '92vw', md: '35vw' }, pointerEvents: 'auto' } }}
    >
      <Box sx={{ height: '100%', display: 'grid', gridTemplateRows: 'auto 1fr auto' }}>
        <Box sx={{ p: 1.4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography fontWeight={900}>AI Insights</Typography>
            <Chip size="small" label="Base scenario" color="secondary" sx={{ mt: 0.4, fontWeight: 800 }} />
          </Box>
          <IconButton size="small" onClick={onClose}>
            x
          </IconButton>
        </Box>
        <Divider />
        <Box sx={{ p: 1.4, overflow: 'auto', display: 'grid', alignContent: 'start', gap: 1 }}>
          {messages.map((message, index) => (
            <Paper
              key={index}
              sx={{
                p: 1,
                maxWidth: message.role === 'user' ? '82%' : '100%',
                justifySelf: message.role === 'user' ? 'end' : 'start',
                bgcolor: message.role === 'user' ? '#e6f4f1' : 'white'
              }}
            >
              <Typography variant="body2">{message.text}</Typography>
              {'table' in message && message.table && <AiTable rows={message.table} />}
              {'chart' in message && message.chart && <AiChart data={message.chart} />}
            </Paper>
          ))}
        </Box>
        <Box sx={{ p: 1.2, borderTop: '1px solid #e6e8eb' }}>
          <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap', mb: 1 }}>
            {suggestions.map((suggestion) => (
              <Chip key={suggestion} label={suggestion} size="small" onClick={() => send(suggestion)} />
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 0.8 }}>
            <TextField fullWidth placeholder="Ask about drivers, margin, PAT..." value={input} onChange={(event) => setInput(event.target.value)} />
            <Button variant="contained" onClick={() => send()}>
              Send
            </Button>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
}
