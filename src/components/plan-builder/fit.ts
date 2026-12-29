import type { Recommendation } from '@/lib/recommend';

/** The fit's colour: green for a strong fit, amber for a good one, grey for the rest. */
export const FIT_DOT: Record<Recommendation['band'], string> = {
  high: 'bg-success',
  good: 'bg-warning',
  low: 'bg-line-strong',
};
