import { navigate } from "@/app/router/navigation"
import { IconButton } from "@/components/ui/icon-button"
import { Kicker } from "@/components/ui/kicker"
import { cn } from "@/lib/cn"

export interface SectionBarProps {
  title: string
  subtitle: string
  className?: string
}

/** The head of a shop: the way back to the ways in, and what the shop sells. The ROY are those of the bar above. */
export const SectionBar = ({ title, subtitle, className }: SectionBarProps) => (
  <div className={cn("flex shrink-0 items-start gap-20 pb-20", className)}>
    <IconButton icon="arrow-left" label="Retour à la boutique" onClick={() => navigate("shop")} className="mt-4 shrink-0" />
    <div className="flex min-w-0 flex-col gap-6">
      <Kicker tone="siege">Boutique</Kicker>
      <h1 className="font-display text-3xl leading-none tracking-[var(--track-tight)] text-text uppercase">{title}</h1>
      <p className="text-md text-text-dim">{subtitle}</p>
    </div>
  </div>
)
