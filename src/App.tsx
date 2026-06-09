import { Box } from '@mui/material';
import { useState } from 'react';
import { AiInsightsDrawer } from './components/ai/AiInsightsDrawer';
import { AnalyticsGrid } from './components/charts/AnalyticsGrid';
import { DriverPanel } from './components/drivers/DriverPanel';
import { KpiInsightsStrip } from './components/kpi/KpiInsightsStrip';
import { PnLTable } from './components/pnl/PnLTable';
import { TopBar } from './components/topbar/TopBar';

export default function App() {
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <Box className="app-shell">
      <TopBar aiOpen={aiOpen} onToggleAi={() => setAiOpen((value) => !value)} />
      <KpiInsightsStrip />
      <Box className="main-grid">
        <DriverPanel />
        <Box className="workspace">
          <PnLTable />
          <AnalyticsGrid />
        </Box>
      </Box>
      <AiInsightsDrawer open={aiOpen} onClose={() => setAiOpen(false)} />
    </Box>
  );
}
