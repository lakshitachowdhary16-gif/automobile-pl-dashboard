import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  FormControl,
  FormControlLabel,
  InputAdornment,
  MenuItem,
  Select,
  Slider,
  Switch,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { CommodityKey, Segment } from '../../types/dashboard';
import { useDriverStore } from '../../stores/useDriverStore';
import { baseCommodityPrices, baseData, segmentLabels } from '../../utils/seedData';
import { formatCurrencyUnit } from '../../utils/formatters';

const segments: Segment[] = ['PV', '2W', 'CV'];
const commodityConfig: Array<{ key: CommodityKey; label: string; min: number; max: number; step: number; unit: string }> = [
  { key: 'steel', label: 'Steel', min: 40, max: 90, step: 1, unit: '₹/kg' },
  { key: 'aluminium', label: 'Aluminium', min: 150, max: 300, step: 5, unit: '₹/kg' },
  { key: 'copper', label: 'Copper', min: 600, max: 1000, step: 10, unit: '₹/kg' },
  { key: 'rubber', label: 'Natural Rubber', min: 120, max: 250, step: 5, unit: '₹/kg' },
  { key: 'polymers', label: 'Polymers', min: 80, max: 180, step: 2, unit: '₹/kg' },
  { key: 'pgm', label: 'PGM Index', min: 70, max: 140, step: 1, unit: 'index' }
];

function Delta({ value, inverse = false }: { value: number; inverse?: boolean }) {
  const good = inverse ? value <= 0 : value >= 0;
  return (
    <Chip
      size="small"
      label={`${value >= 0 ? '+' : ''}${value.toFixed(value % 1 ? 1 : 0)}`}
      color={good ? 'success' : 'warning'}
      sx={{ height: 18, minWidth: 44, fontSize: 10, fontWeight: 800 }}
    />
  );
}

function DriverLabel({ label, value, delta, inverse }: { label: string; value: string; delta: number; inverse?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.2, gap: 1 }}>
      <Typography variant="caption" fontWeight={800}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          {value}
        </Typography>
        <Delta value={delta} inverse={inverse} />
      </Box>
    </Box>
  );
}

export function DriverPanel() {
  const driver = useDriverStore();
  const effectiveRoyalty =
    segments.reduce((sum, segment) => sum + baseData.actual.segments[segment].royaltyRate * 100, 0) / segments.length;

  return (
    <Box sx={{ position: 'sticky', top: 62, display: 'grid', gap: 1, maxHeight: 'calc(100vh - 72px)', overflow: 'auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 0.5 }}>
        <Typography fontWeight={900}>Driver Panel</Typography>
        {!driver.royaltyOn && <Chip label="Royalty OFF" size="small" color="warning" sx={{ fontWeight: 900 }} />}
      </Box>
      <Accordion defaultExpanded>
        <AccordionSummary>
          <Typography fontWeight={900}>A. Volume & Powertrain Mix</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 0 }}>
          {segments.map((segment) => (
            <Box key={segment} sx={{ mb: 1.4 }}>
              <DriverLabel
                label={`${segment} wholesale volume index`}
                value={`${driver.volumeIndex[segment]}%`}
                delta={driver.volumeIndex[segment]}
              />
              <Tooltip title={`${segment} ${driver.volumeIndex[segment] >= 0 ? '+' : ''}${driver.volumeIndex[segment]}% volume -> approx ${Math.round(driver.volumeIndex[segment] * 18)} EBITDA bps`}>
                <Slider
                  value={driver.volumeIndex[segment]}
                  min={-20}
                  max={20}
                  step={1}
                  size="small"
                  onChange={(_, value) => driver.setVolumeIndex(segment, value as number)}
                  valueLabelDisplay="auto"
                />
              </Tooltip>
              <DriverLabel
                label={`${segment} EV share`}
                value={`${driver.evShare[segment]}% EV / ${100 - driver.evShare[segment]}% Non-EV`}
                delta={driver.evShare[segment] - Math.round(baseData.actual.segments[segment].evShare * 100)}
              />
              <FormControl fullWidth>
                <Select value={driver.evShare[segment]} onChange={(event) => driver.setEvShare(segment, Number(event.target.value))}>
                  {[0, 5, 10, 15, 20, 25, 30, 40].map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}% EV / {100 - value}% Non-EV
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          ))}
        </AccordionDetails>
      </Accordion>
      <Accordion defaultExpanded>
        <AccordionSummary>
          <Typography fontWeight={900}>B. Sales Promotions</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ display: 'grid', gap: 1 }}>
          {segments.map((segment) => (
            <Box key={segment}>
              <DriverLabel
                label={`${segmentLabels[segment]} promotion/unit`}
                value={formatCurrencyUnit(driver.salesPromotion[segment])}
                delta={driver.salesPromotion[segment] - baseData.actual.segments[segment].promoPerUnit}
                inverse
              />
              <TextField
                fullWidth
                type="number"
                value={Math.round(driver.salesPromotion[segment])}
                onChange={(event) => driver.setSalesPromotion(segment, Number(event.target.value))}
                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
              />
            </Box>
          ))}
        </AccordionDetails>
      </Accordion>
      <Accordion defaultExpanded>
        <AccordionSummary>
          <Typography fontWeight={900}>C. Commodity & FX</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {commodityConfig.map((item) => (
            <Box key={item.key} sx={{ mb: 1.2 }}>
              <DriverLabel
                label={item.label}
                value={`${Math.round(driver.commodities[item.key])} ${item.unit}`}
                delta={driver.commodities[item.key] - baseCommodityPrices[item.key]}
                inverse
              />
              <Tooltip title={`${item.label} delta -> estimated EBITDA ${Math.round((baseCommodityPrices[item.key] - driver.commodities[item.key]) * 7)} bps`}>
                <Slider
                  value={driver.commodities[item.key]}
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  size="small"
                  onChange={(_, value) => driver.setCommodity(item.key, value as number)}
                  valueLabelDisplay="auto"
                />
              </Tooltip>
            </Box>
          ))}
          <DriverLabel label="Net Forex Exposure" value={`${driver.netForexExposurePct}% of sales`} delta={driver.netForexExposurePct - 12} inverse />
          <Slider
            value={driver.netForexExposurePct}
            min={0}
            max={30}
            step={1}
            size="small"
            onChange={(_, value) => driver.setNetForexExposurePct(value as number)}
            valueLabelDisplay="auto"
          />
        </AccordionDetails>
      </Accordion>
      <Accordion defaultExpanded>
        <AccordionSummary>
          <Typography fontWeight={900}>D. Cost & Capex</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <FormControlLabel
            control={<Switch checked={driver.royaltyOn} onChange={(event) => driver.setRoyaltyOn(event.target.checked)} />}
            label={<Typography fontWeight={800}>Royalty Rate {driver.royaltyOn ? 'ON' : 'OFF'}</Typography>}
          />
          <Typography variant="caption" color="text.secondary">
            Effective blended rate: {driver.royaltyOn ? `${effectiveRoyalty.toFixed(1)}% of net sales` : '0.0% after indigenisation toggle'}
          </Typography>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
