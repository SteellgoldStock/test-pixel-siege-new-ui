import { RoyIcon } from "@/components/game/roy-icon"
import { formatNumber } from "@/lib/format"
import { cn } from "@/lib/cn"

export interface ProfilePlateProps {
  name: string
  avatarUrl?: string
  roy: number
  onOpen?: () => void
  className?: string
}

/** The player as the top bar shows them: the Discord picture and name, the ROY they hold under the name. The level lives in the pages. */
export const ProfilePlate = ({ name, avatarUrl, roy, onOpen, className }: ProfilePlateProps) => {
  const body = (
    <>
      {avatarUrl ? (
        <img src={avatarUrl} alt="" className="px-block size-40 shrink-0 object-cover [--px-line:var(--color-steel)] px-notch" draggable={false} />
      ) : (
        <span className="px-block flex size-40 shrink-0 items-center justify-center font-display text-2xl leading-none text-steel-bright [--px-fill:var(--color-steel-soft)] [--px-line:var(--color-steel)] px-notch">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-2 text-left">
        <span className="truncate font-display text-lg leading-none tracking-[var(--track)] text-text">{name}</span>
        <span
          className="flex items-center gap-4 pl-4 font-mono text-sm leading-none text-text-dim tabular-nums"
          aria-label={`${formatNumber(roy)} ROY`}
          title="ROY"
        >
          <RoyIcon className="size-16" />
          {formatNumber(roy)}
        </span>
      </span>
    </>
  )
  return (
    <div className={cn("flex items-center", className)}>
      {onOpen ? (
        <button type="button" onClick={onOpen} className="flex min-w-0 cursor-pointer items-center gap-10 text-left">
          {body}
        </button>
      ) : (
        <div className="flex min-w-0 items-center gap-10">{body}</div>
      )}
    </div>
  )
}
