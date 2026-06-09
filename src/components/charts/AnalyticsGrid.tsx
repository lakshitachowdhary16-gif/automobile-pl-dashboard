import { Box, Card, CardContent, Typography } from '@mui/material';
import type React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { useCalculatedStore } from '../../stores/useCalculatedStore';
import { useDriverStore } from '../../stores/useDriverStore';
import {
  getCommodityHeatmap,
  getEbitdaWaterfall,
  getPatBridge,
  getPowertrainMix,
  getSegmentProfitPool,
  getTrendData
} from '../../utils/chartData';
import { baseData } from '../../utils/seedData';
import { formatCrore, formatCurrencyUnit } from '../../utils/formatters';

const croreTooltip = (value: unknown) => formatCrore(Number(value) || 0);

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardContent sx={{ p: 1.2, '&:last-child': { pb: 1.2 } }}>
        <Typography fontWeight={900} sx={{ mb: 0.8 }}>
          {title}
        </Typography>
        <Box sx={{ height: 250 }}>{children}</Box>
      </CardContent>
    </Card>
  );
}

function Waterfall({ data }: { data: Array<{ name: string; start: number; value: number; fill: string }> }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={58} />
        <YAxis tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
        <Tooltip formatter={croreTooltip} />
        <Bar dataKey="start" stackId="a" fill="transparent" />
        <Bar dataKey="value" stackId="a">
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function CommodityHeatmap() {
  const driver = useDriverStore();
  const data = getCommodityHeatmap(driver);
  const moves = ['-20%', '-10%', '+10%', '+20%'];
  const commodities = ['steel', 'aluminium', 'copper', 'rubber', 'polymers'];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '96px repeat(4, 1fr)', gap: 0.5, height: '100%', alignContent: 'center' }}>
      <Box />
      {moves.map((move) => (
        <Typography key={move} align="center" variant="caption" fontWeight={900}>
          {move}
        </Typography>
      ))}
      {commodities.map((commodity) => (
        <Box key={commodity} sx={{ display: 'contents' }}>
          <Typography variant="caption" fontWeight={900} sx={{ textTransform: 'capitalize', alignSelf: 'center' }}>
            {commodity}
          </Typography>
          {moves.map((move) => {
            const item = data.find((row) => row.commodity === commodity && row.move === move);
            const value = item?.impact ?? 0;
            const good = value >= 0;
            return (
              <Box
                key={`${commodity}-${move}`}
                sx={{
                  p: 0.8,
                  textAlign: 'center',
                  borderRadius: 1,
                  bgcolor: good ? 'rgba(18,128,92,.14)' : 'rgba(180,35,24,.14)',
                  color: good ? '#0f6848' : '#9a1b13',
                  fontWeight: 900
                }}
              >
                {value >= 0 ? '+' : ''}
                {Math.round(value)} bps
              </Box>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}

export function AnalyticsGrid() {
  const driver = useDriverStore();
  const cube = useCalculatedStore.getState().getCube();
  const waterfall = getEbitdaWaterfall(cube, driver);
  const patBridge = getPatBridge(cube);
  const segmentPool = getSegmentProfitPool(cube);
  const trend = getTrendData(cube);
  const powertrain = getPowertrainMix(cube, driver);
  const promotionTrend = trend.map((row, index) => ({
    period: row.period,
    promo: index === trend.length - 1 ? driver.salesPromotion.PV : 19000 + index * 950,
    netAsp: index === trend.length - 1 ? baseData.actual.segments.PV.grossAsp - driver.salesPromotion.PV : 870000 + index * 6500
  }));
  const subSegmentMix = Object.entries(baseData.actual.segments.PV.subSegments).map(([name, mix]) => ({
    name,
    Actual: cube.bySegment.PV.Actual.netSales * mix,
    Base: cube.bySegment.PV.Base.netSales * mix * (name === 'SUV' ? 1.08 : 0.98)
  }));

  return (
    <Box className="chart-grid">
      <ChartCard title="V1 EBITDA Waterfall">
        <Waterfall data={waterfall} />
      </ChartCard>
      <ChartCard title="V2 Segment Profit Pool">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={segmentPool}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="segment" />
            <YAxis tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
            <Tooltip formatter={croreTooltip} />
            <Legend />
            <Bar dataKey="Actual" fill="#164a63" />
            <Bar dataKey="Base" fill="#0f766e" />
            <Bar dataKey="Optimistic" fill="#12805c" />
            <Bar dataKey="Downside" fill="#b54708" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="V3 Revenue & EBITDA% Trend">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="period" tick={{ fontSize: 10 }} interval={0} angle={-16} textAnchor="end" height={50} />
            <YAxis yAxisId="left" tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
            <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `${value}%`} />
            <Tooltip />
            <Bar yAxisId="left" dataKey="netSales" fill="#8bb8c7" />
            <Line yAxisId="right" type="monotone" dataKey="ebitdaPct" stroke="#0f766e" strokeWidth={3} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="V4 Powertrain Revenue Mix">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={powertrain}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="segment" />
            <YAxis tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
            <Tooltip formatter={croreTooltip} />
            <Legend />
            <Bar dataKey="EV" stackId="a" fill="#0f766e" />
            <Bar dataKey="Non-EV" stackId="a" fill="#164a63" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="V5 Commodity Sensitivity Heatmap">
        <CommodityHeatmap />
      </ChartCard>
      <ChartCard title="V6 PAT Bridge">
        <Waterfall data={patBridge} />
      </ChartCard>
      <ChartCard title="V7 Sales Promotion vs Net ASP Trend">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={promotionTrend}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="period" tick={{ fontSize: 10 }} interval={0} angle={-16} textAnchor="end" height={50} />
            <YAxis yAxisId="left" tickFormatter={(value) => formatCurrencyUnit(Number(value))} />
            <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
            <Tooltip />
            <Bar yAxisId="left" dataKey="promo" fill="#b54708" />
            <Line yAxisId="right" type="monotone" dataKey="netAsp" stroke="#0f766e" strokeWidth={3} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="V8 SubSegment Revenue Mix">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={subSegmentMix}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
            <Tooltip formatter={croreTooltip} />
            <Legend />
            <Bar dataKey="Actual" fill="#164a63" />
            <Bar dataKey="Base" fill="#0f766e" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </Box>
  );
}
