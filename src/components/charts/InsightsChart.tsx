import {useEffect, useMemo, useRef, useState} from 'react';
import type {InsightsPoint} from '../../types/api';
import {formatCompactCurrency, formatCurrency} from '../../lib/format';

const PAD = {top: 18, right: 18, bottom: 30, left: 56};
const HEIGHT = 268;

type XY = {x: number; y: number};

function useContainerWidth() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  return {ref, width};
}

function smoothPath(points: XY[], top: number, bottom: number) {
  if (points.length === 0) {
    return '';
  }
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  const clamp = (value: number) => Math.min(bottom, Math.max(top, value));
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = clamp(p1.y + (p2.y - p0.y) / 6);
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = clamp(p2.y - (p3.y - p1.y) / 6);
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function InsightsChart({series}: {series: InsightsPoint[]}) {
  const {ref, width} = useContainerWidth();
  const [hover, setHover] = useState<number | null>(null);

  const chart = useMemo(() => {
    if (width === 0 || series.length === 0) {
      return null;
    }

    const innerWidth = Math.max(1, width - PAD.left - PAD.right);
    const plotTop = PAD.top;
    const plotBottom = HEIGHT - PAD.bottom;
    const plotHeight = plotBottom - plotTop;

    const rawMax = Math.max(1, ...series.flatMap((point) => [point.committed, point.weighted]));
    const max = rawMax * 1.12;

    const step = series.length > 1 ? innerWidth / (series.length - 1) : 0;
    const xAt = (index: number) =>
      series.length > 1 ? PAD.left + index * step : PAD.left + innerWidth / 2;
    const yAt = (value: number) => plotBottom - (value / max) * plotHeight;

    const committed = series.map((point, index) => ({x: xAt(index), y: yAt(point.committed)}));
    const weighted = series.map((point, index) => ({x: xAt(index), y: yAt(point.weighted)}));

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((fraction) => ({
      value: max * fraction,
      y: plotBottom - fraction * plotHeight,
    }));

    return {
      innerWidth,
      plotTop,
      plotBottom,
      step,
      xAt,
      yAt,
      committed,
      weighted,
      ticks,
      committedPath: smoothPath(committed, plotTop, plotBottom),
      weightedPath: smoothPath(weighted, plotTop, plotBottom),
    };
  }, [series, width]);

  if (series.length === 0) {
    return (
      <div className="grid h-[268px] place-items-center border border-hairline">
        <p className="text-[13.5px] text-muted">No forecast data yet.</p>
      </div>
    );
  }

  const active = hover !== null && chart ? hover : null;
  const first = series[0];
  const last = series[series.length - 1];

  return (
    <div ref={ref} className="relative w-full">
      {chart && (
        <svg
          width="100%"
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          role="img"
          aria-label={`Forecast from ${first.label} to ${last.label}. Committed and weighted pipeline by month.`}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const x = event.clientX - rect.left;
            if (series.length === 1) {
              setHover(0);
              return;
            }
            const index = Math.round((x - PAD.left) / chart.step);
            setHover(Math.min(series.length - 1, Math.max(0, index)));
          }}
        >
          <defs>
            <linearGradient id="insights-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-blue)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--color-blue)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {chart.ticks.map((tick) => (
            <g key={tick.y}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={tick.y}
                y2={tick.y}
                stroke="var(--color-hairline)"
                strokeWidth={1}
              />
              <text
                x={PAD.left - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-muted"
                fontSize={10.5}
                style={{fontVariantNumeric: 'tabular-nums'}}
              >
                {formatCompactCurrency(tick.value)}
              </text>
            </g>
          ))}

          {active !== null && chart && (
            <line
              x1={chart.xAt(active)}
              x2={chart.xAt(active)}
              y1={chart.plotTop}
              y2={chart.plotBottom}
              stroke="var(--color-ink)"
              strokeOpacity="0.18"
              strokeDasharray="3 3"
            />
          )}

          <path
            d={`${chart.weightedPath} L ${chart.weighted[chart.weighted.length - 1].x} ${chart.plotBottom} L ${chart.weighted[0].x} ${chart.plotBottom} Z`}
            fill="url(#insights-area)"
            className="insights-area"
          />

          <path
            d={chart.committedPath}
            fill="none"
            stroke="var(--color-muted)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            strokeLinecap="round"
            pathLength={1}
          />
          <path
            d={chart.weightedPath}
            fill="none"
            stroke="var(--color-blue)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className="insights-line"
          />

          {active !== null && chart && (
            <>
              <circle
                cx={chart.committed[active].x}
                cy={chart.committed[active].y}
                r={3.5}
                fill="var(--color-paper)"
                stroke="var(--color-muted)"
                strokeWidth={1.5}
              />
              <circle
                cx={chart.weighted[active].x}
                cy={chart.weighted[active].y}
                r={4}
                fill="var(--color-paper)"
                stroke="var(--color-blue)"
                strokeWidth={2}
              />
            </>
          )}

          {series.map((point, index) => (
            <text
              key={point.month}
              x={chart.xAt(index)}
              y={HEIGHT - 8}
              textAnchor="middle"
              className="fill-muted"
              fontSize={10.5}
            >
              {point.label}
            </text>
          ))}
        </svg>
      )}

      {active !== null && chart && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-[150px] border border-hairline bg-paper px-3 py-2"
          style={{
            left: Math.min(Math.max(chart.xAt(active) - 75, 0), Math.max(0, width - 160)),
          }}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
            {series[active].label}
          </p>
          <div className="mt-1.5 space-y-1">
            <div className="flex items-center justify-between gap-4 text-[12.5px]">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-1.5 w-1.5 bg-blue" />
                Weighted
              </span>
              <span className="font-medium tabular-nums text-ink">
                {formatCurrency(series[active].weighted)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-[12.5px]">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-0 w-2.5 border-t border-dashed border-muted" />
                Committed
              </span>
              <span className="font-medium tabular-nums text-ink">
                {formatCurrency(series[active].committed)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
