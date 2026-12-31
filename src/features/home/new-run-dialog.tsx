import { useState } from "react"
import { DIFFICULTY_LIST } from "@/data/difficulties"
import type { DifficultyId } from "@/types/releases"
import { formatNumber } from "@/lib/format"
import { PixelIcon } from "@/components/icons/pixel-icon"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Dialog } from "@/components/ui/dialog"
import { FactList } from "@/components/ui/fact-list"
import { Kicker } from "@/components/ui/kicker"
import { DifficultyTile } from "@/components/game/difficulty-tile"

export interface NewRunDialogProps {
  open: boolean
  onClose: () => void
  level: number
  hasRun: boolean
  onDeploy: (difficulty: DifficultyId) => void
}

/** The deployment: a difficulty picked among those the level opens, the kit it starts with, and the jump. */
export const NewRunDialog = ({ open, onClose, level, hasRun, onDeploy }: NewRunDialogProps) => {
  const [picked, setPicked] = useState<DifficultyId>("normal")
  const [confirm, setConfirm] = useState(false)
  const difficulty = DIFFICULTY_LIST.find((item) => item.id === picked) ?? DIFFICULTY_LIST[1]!
  const deploy = () => {
    setConfirm(false)
    onDeploy(picked)
  }
  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) onClose()
        }}
        size="xl"
        title="Déploiement"
        description="Préparez la mission."
        footer={
          <>
            <Button onClick={onClose}>Annuler</Button>
            <Button variant="primary" icon="play" onClick={() => (hasRun ? setConfirm(true) : deploy())}>
              Déployer
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-24">
          <div role="radiogroup" aria-label="Difficulté" className="grid grid-cols-2 gap-12">
            {DIFFICULTY_LIST.map((item) => (
              <DifficultyTile key={item.id} difficulty={item} selected={item.id === picked} level={level} onSelect={() => setPicked(item.id)} />
            ))}
          </div>
          <div className="flex flex-col gap-16">
            <Kicker>Équipement de départ</Kicker>
            <ul className="flex flex-col gap-8">
              {difficulty.start.map((weapon, index) => (
                <li key={weapon} className="flex items-center gap-10 text-md text-text">
                  <PixelIcon name={index === 0 ? "rifle" : "target"} className="text-text-faint" />
                  {weapon}
                  <span className="ml-auto font-pixel text-2xs tracking-[var(--track)] text-text-faint uppercase">{index === 0 ? "Principale" : "Poing"}</span>
                </li>
              ))}
            </ul>
            <FactList
              facts={[
                { label: "Vagues", value: formatNumber(500) },
                { label: "Score", value: `×${difficulty.scoreMul}` },
                { label: "Joueurs", value: "1 à 12" },
              ]}
            />
          </div>
        </div>
      </Dialog>
      <ConfirmDialog
        open={confirm}
        tone="danger"
        title="Abandonner la partie en cours ?"
        message="La partie en cours sera perdue. Cette action est irréversible."
        confirmLabel="Abandonner"
        onConfirm={deploy}
        onClose={() => setConfirm(false)}
      />
    </>
  )
}
