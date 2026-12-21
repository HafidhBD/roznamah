/**
 * The Roznamah mark: the year at a glance, a rounded tile holding 3×4 months, one of them blue for
 * "today". Authored SVG, drawn in the Waves purple and blue.
 */
export function YearMark({ className = 'size-7' }: { className?: string }) {
  const dots = Array.from({ length: 12 }, (_, i) => ({ x: 7 + (i % 3) * 7, y: 6.5 + Math.floor(i / 3) * 6.33, i }));
  return (
    <svg viewBox="0 0 28 32" aria-hidden className={className}>
      <rect x="0.75" y="0.75" width="26.5" height="30.5" rx="8" fill="#f4eef9" stroke="#662d91" strokeWidth="1.5" />
      {dots.map((d) => (
        <circle key={d.i} cx={d.x} cy={d.y} r="2" fill={d.i === 10 ? '#3399d6' : '#662d91'} opacity={d.i === 10 ? 1 : 0.9} />
      ))}
    </svg>
  );
}
