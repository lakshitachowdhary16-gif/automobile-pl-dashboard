import {
  AppBar,
  Avatar,
  Box,
  Button,
  FormControl,
  MenuItem,
  Select,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography
} from '@mui/material';
import { useState } from 'react';
import { Channel, Period, Scenario, Segment } from '../../types/dashboard';

interface Props {
  aiOpen: boolean;
  onToggleAi: () => void;
}

export function TopBar({ aiOpen, onToggleAi }: Props) {
  const [scenario, setScenario] = useState<Scenario>('Base');
  const [period, setPeriod] = useState<Period>('Quarterly');
  const [segments, setSegments] = useState<Segment[]>(['PV', '2W', 'CV']);
  const [channel, setChannel] = useState<Channel>('Combined');

  return (
    <AppBar position="sticky" color="primary" elevation={0} sx={{ height: 50 }}>
      <Toolbar variant="dense" sx={{ minHeight: 50, height: 50, gap: 1.2 }}>
        <Typography variant="h6" sx={{ whiteSpace: 'nowrap', mr: 1 }}>
          Automobile P&L Dashboard
        </Typography>
        <FormControl sx={{ minWidth: 126 }}>
          <Select value={scenario} onChange={(event) => setScenario(event.target.value as Scenario)} sx={{ bgcolor: 'white' }}>
            {(['Actual', 'Base', 'Optimistic', 'Downside', 'Custom'] as Scenario[]).map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 110 }}>
          <Select value={period} onChange={(event) => setPeriod(event.target.value as Period)} sx={{ bgcolor: 'white' }}>
            {(['FY26', 'FY25', 'Quarterly'] as Period[]).map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <ToggleButtonGroup
          size="small"
          value={segments}
          onChange={(_, next) => next.length && setSegments(next)}
          sx={{ bgcolor: 'rgba(255,255,255,.95)', '& .MuiToggleButton-root': { px: 1.1, py: 0.45 } }}
        >
          {(['PV', '2W', 'CV'] as Segment[]).map((segment) => (
            <ToggleButton key={segment} value={segment}>
              {segment}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <FormControl sx={{ minWidth: 120 }}>
          <Select value={channel} onChange={(event) => setChannel(event.target.value as Channel)} sx={{ bgcolor: 'white' }}>
            {(['Domestic', 'Export', 'Combined'] as Channel[]).map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Box sx={{ flex: 1 }} />
        <Button color="inherit" variant={aiOpen ? 'contained' : 'outlined'} onClick={onToggleAi} sx={{ borderColor: 'rgba(255,255,255,.7)' }}>
          AI Insights
        </Button>
        <Avatar sx={{ width: 28, height: 28, bgcolor: '#0f766e', fontSize: 12 }}>LC</Avatar>
      </Toolbar>
    </AppBar>
  );
}
