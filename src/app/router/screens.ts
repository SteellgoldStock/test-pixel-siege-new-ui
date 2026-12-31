import type { IconName } from "@/components/icons/pixel-icon"

export type ScreenId = "home" | "locker-room" | "loadout" | "shop" | "bestiary" | "statistics" | "updates" | "settings" | "multiplayer" | "kit"

export interface ScreenDefinition {
  id: ScreenId
  label: string
  title: string
  icon: IconName
  inNav: boolean
}

const EVERY: readonly ScreenDefinition[] = [
  { id: "home", label: "Accueil", title: "Menu principal", icon: "home", inNav: true },
  { id: "locker-room", label: "Vestiaire", title: "Vestiaire", icon: "shirt", inNav: true },
  { id: "loadout", label: "Casier", title: "Casier", icon: "rifle", inNav: true },
  { id: "shop", label: "Boutique", title: "Boutique", icon: "bag", inNav: true },
  { id: "bestiary", label: "Bestiaire", title: "Bestiaire", icon: "skull", inNav: true },
  { id: "statistics", label: "Statistiques", title: "Statistiques", icon: "chart", inNav: true },
  { id: "updates", label: "Mises à jour", title: "Mises à jour", icon: "news", inNav: false },
  { id: "settings", label: "Paramètres", title: "Paramètres", icon: "gear", inNav: false },
  { id: "multiplayer", label: "Multijoueur", title: "Multijoueur", icon: "users", inNav: false },
  { id: "kit", label: "Kit UI", title: "Kit UI", icon: "target", inNav: false },
]

/** Every screen of the interface, in the order the navigation shows them. A screen added here is reachable; the kit is not one of the game, reached only where the server of development runs. */
export const SCREENS: readonly ScreenDefinition[] = EVERY.filter((screen) => screen.id !== "kit" || import.meta.env.DEV)

export const NAV_ITEMS = SCREENS.filter((screen) => screen.inNav)

export const isScreenId = (value: string): value is ScreenId => SCREENS.some((screen) => screen.id === value)

export const screenOf = (id: ScreenId) => SCREENS.find((screen) => screen.id === id) ?? SCREENS[0]!
