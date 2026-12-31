import type { ReactNode } from "react"
import { TONE_TEXT, type Tone } from "@/components/ui/tone"
import { cn } from "@/lib/cn"

export interface Fact {
  label: ReactNode
  value: ReactNode
  tone?: Tone
  hint?: string
}

export interface FactListProps {
  facts: readonly Fact[]
  columns?: 1 | 2
  labelWidth?: "auto" | "fixed"
  className?: string
}

/** What a thing is, a label beside its value: one figure by a line, nothing more. */
export const FactList = ({ facts, columns = 1, labelWidth = "auto", className }: FactListProps) => (
  <dl
    className={cn(
      "grid gap-x-32 gap-y-12",
      columns === 1 ? "grid-cols-[minmax(0,1fr)_auto]" : "grid-cols-2",
      labelWidth === "fixed" && columns === 1 && "grid-cols-[calc(160*var(--ui-unit))_minmax(0,1fr)]",
      className,
    )}
  >
    {facts.map(({ label, value, tone = "dim", hint }) => (
      <div key={String(label)} className="flex min-w-0 items-baseline justify-between gap-16 border-b-2 border-line pb-8 last:border-b-0">
        <dt className="truncate text-sm text-text-dim" title={hint}>
          {label}
        </dt>
        <dd className={cn("text-right font-mono text-base whitespace-nowrap tabular-nums", tone === "dim" ? "text-text" : TONE_TEXT[tone])}>{value}</dd>
      </div>
    ))}
  </dl>
)
