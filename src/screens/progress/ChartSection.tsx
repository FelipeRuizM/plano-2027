import { useRef } from 'react'
import type { ReactNode } from 'react'
import { Section } from '../../components/Section'
import { CHART_HEIGHT, chartModel } from '../../lib/chart'
import type { ChartModel, Point } from '../../lib/chart'
import type { ISODate } from '../../lib/dates'
import { useStore } from '../../state/useStore'
import { useWidth } from './useWidth'

/** Coordinates to the tenth of a pixel keep the SVG short. */
const round = (value: number) => Math.round(value * 10) / 10
const pointsOf = (points: readonly Point[]) =>
  points.map(({ x, y }) => `${round(x)},${round(y)}`).join(' ')

const TEXT = 'fill-ink-2 font-mono text-label'

/** The drawing itself: everything comes from chartModel (lib/chart.ts). */
function Chart({ model }: { model: ChartModel }) {
  const { plot } = model
  return (
    <svg
      width={model.width}
      height={model.height}
      viewBox={`0 0 ${model.width} ${model.height}`}
      role="img"
      aria-label={model.description}
      className="block"
    >
      {model.bands.map((band) => (
        <rect
          key={band.label}
          x={round(band.x)}
          y={0}
          width={round(band.width)}
          height={plot.bottom}
          className="fill-rule"
        />
      ))}

      {/* The grid is rule on the ground and ground across the bands, so it shows on both. */}
      {model.ticks.map((tick) => (
        <g key={tick.label}>
          <line
            x1={plot.left}
            x2={plot.right}
            y1={round(tick.y)}
            y2={round(tick.y)}
            className="stroke-rule"
          />
          {model.bands.map((band) => (
            <line
              key={band.label}
              x1={round(band.x)}
              x2={round(band.x + band.width)}
              y1={round(tick.y)}
              y2={round(tick.y)}
              className="stroke-ground"
            />
          ))}
          <text
            x={plot.left - 6}
            y={round(tick.y)}
            dy="0.35em"
            textAnchor="end"
            className={TEXT}
          >
            {tick.label}
          </text>
        </g>
      ))}

      {model.bands.map((band) => (
        <text key={band.label} x={round(band.x) + 6} y={14} className={TEXT}>
          {band.label}
        </text>
      ))}
      {model.months.map((month) => (
        <text
          key={month.x}
          x={round(month.x)}
          y={model.height - 6}
          textAnchor="middle"
          className={TEXT}
        >
          {month.label}
        </text>
      ))}

      {model.today !== null && (
        <line
          x1={round(model.today)}
          x2={round(model.today)}
          y1={plot.top}
          y2={plot.bottom}
          className="stroke-ink-2"
        />
      )}

      <polyline
        points={pointsOf(model.plan)}
        fill="none"
        strokeWidth={1.5}
        strokeDasharray="4 4"
        className="stroke-ink-2"
      />

      {model.weighIns.map(({ x, y }) => (
        <circle key={x} cx={round(x)} cy={round(y)} r={2} className="fill-accent-dim" />
      ))}

      {model.averages.map((segment) =>
        segment.length > 1 ? (
          <polyline
            key={segment[0]?.x}
            points={pointsOf(segment)}
            fill="none"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-accent"
          />
        ) : null,
      )}
      {model.averages.flat().map(({ x, y }) => (
        <circle key={x} cx={round(x)} cy={round(y)} r={2.5} className="fill-accent" />
      ))}
    </svg>
  )
}

/** A key for one mark of the chart. */
function Key({ children, label }: { children: ReactNode; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <svg width="16" height="10" aria-hidden="true" className="shrink-0">
        {children}
      </svg>
      {label}
    </li>
  )
}

/**
 * The year's chart (CLAUDE.md §6): Corte and Bulk bands, the plan dashed, the weekly
 * average of valid weeks (D-19, D-42), each weigh-in and today, in the real width.
 */
export function ChartSection({ today }: { today: ISODate }) {
  const { state } = useStore()
  const box = useRef<HTMLDivElement>(null)
  const width = useWidth(box)
  const model = width > 0 ? chartModel(state.weighIns, today, width) : null

  return (
    <Section title="Peso no ano" note="1 dez 2026 a 31 dez 2027">
      <div ref={box} style={{ height: CHART_HEIGHT }}>
        {model && <Chart model={model} />}
      </div>
      {model?.empty && <p className="mt-3 text-ink-0">Registre seu primeiro peso.</p>}
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
        <Key label="Plano">
          <line
            x1="0"
            x2="16"
            y1="5"
            y2="5"
            strokeDasharray="4 4"
            className="stroke-ink-2"
            strokeWidth={1.5}
          />
        </Key>
        <Key label="Média semanal (3 pesagens ou mais)">
          <line
            x1="0"
            x2="16"
            y1="5"
            y2="5"
            className="stroke-accent"
            strokeWidth={2}
          />
        </Key>
        <Key label="Pesagem">
          <circle cx="8" cy="5" r="2.5" className="fill-accent-dim" />
        </Key>
        <Key label="Hoje">
          <line x1="8" x2="8" y1="0" y2="10" className="stroke-ink-2" />
        </Key>
      </ul>
    </Section>
  )
}
