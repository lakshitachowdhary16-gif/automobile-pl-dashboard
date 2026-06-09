import { Box, Card, Chip, Typography } from '@mui/material';
import { useDriverStore } from '../../stores/useDriverStore';
import { useCalculatedStore } from '../../stores/useCalculatedStore';
import { formatBps, formatCrore, formatPercent, formatSignedPercent } from '../../utils/formatters';

export function KpiInsightsStrip() {
  useDriverStore();
  const cards = useCalculatedStore.getState().getKpiCards();

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(140px, 1fr))', gap: 1, p: '10px 12px 0' }}>
      {cards.map((card) => {
        const positive = card.delta >= 0;
        return (
          <Card key={card.label} sx={{ p: 1, minHeight: 72, borderTop: `3px solid ${positive ? '#12805c' : '#b42318'}` }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              {card.label}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 1, mt: 0.6 }}>
              <Typography variant="h6">{card.isPercent ? formatPercent(card.value) : formatCrore(card.value)}</Typography>
              <Chip
                size="small"
                label={card.isBps ? formatBps(card.delta) : formatSignedPercent(card.delta)}
                color={positive ? 'success' : 'error'}
                sx={{ height: 22, fontWeight: 800 }}
              />
            </Box>
          </Card>
        );
      })}
    </Box>
  );
}
