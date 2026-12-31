import { lazy, type ComponentType, type LazyExoticComponent } from "react"
import type { ScreenId } from "@/app/router/screens"
import { PendingScreen } from "@/features/pending/pending-screen"

export interface ScreenComponentProps {
  params: readonly string[]
}

export type ScreenComponent = ComponentType<ScreenComponentProps>
export type ScreenEntry = ScreenComponent | LazyExoticComponent<ScreenComponent>

export interface ScreenModule {
  default: ScreenComponent
}

/** A screen loaded when first reached. Preloading it and reaching it share one load. */
const lazyScreen = (load: () => Promise<ScreenModule>) => {
  let loading: Promise<ScreenModule> | null = null
  const start = () => (loading ??= load())
  return Object.assign(lazy(start), { preload: start })
}

/** The kit of the interface is a screen of development: nothing of it is built where the server of development does not run. */
const kit: ScreenEntry = import.meta.env.DEV
  ? lazyScreen(async (): Promise<ScreenModule> => ({ default: (await import("@/features/kit/kit-screen")).KitScreen }))
  : PendingScreen

/** A screen a screen of the registry maps to: one file a screen, loaded when first reached. */
export const SCREEN_COMPONENTS: Readonly<Record<ScreenId, ScreenEntry>> = {
  home: lazyScreen(async (): Promise<ScreenModule> => ({ default: (await import("@/features/home/home-screen")).HomeScreen })),
  "locker-room": lazyScreen(async (): Promise<ScreenModule> => ({ default: (await import("@/features/locker-room/locker-room-screen")).LockerRoomScreen })),
  loadout: PendingScreen,
  shop: lazyScreen(async (): Promise<ScreenModule> => ({ default: (await import("@/features/shop/shop-screen")).ShopScreen })),
  bestiary: lazyScreen(async (): Promise<ScreenModule> => ({ default: (await import("@/features/bestiary/bestiary-screen")).BestiaryScreen })),
  statistics: PendingScreen,
  updates: PendingScreen,
  settings: PendingScreen,
  multiplayer: PendingScreen,
  kit,
}

/** Loads the heavy screens once the shell is up, so a click on the navigation never shows a loader. */
export const preloadScreens = () => {
  for (const entry of Object.values(SCREEN_COMPONENTS)) {
    if ("preload" in entry) void (entry.preload as () => Promise<unknown>)()
  }
}
