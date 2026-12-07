import type { CalorieBlock } from '../data/plan'

/** 9.8 blocks: "A · Shake turbinado", the kcal on the right and what it is below. */
export function BlockList({ blocks }: { blocks: readonly CalorieBlock[] }) {
  return (
    <ul className="divide-y divide-rule border-t border-rule">
      {blocks.map((block) => (
        <li key={block.id} className="py-2.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-ink-0">
              {block.id} · {block.name}
            </span>
            <span className="shrink-0 font-mono text-ink-0">
              +{block.kcal}
              <span className="ml-1 text-sm text-ink-2">kcal</span>
            </span>
          </div>
          <p className="text-sm text-ink-2">{block.what}</p>
        </li>
      ))}
    </ul>
  )
}
