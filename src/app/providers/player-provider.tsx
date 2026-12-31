import { createContext, useContext, useMemo, type ReactNode } from "react"
import type { BoostId, Notification, Owned, PlayerProfile, RunInProgress } from "@/types/profile"
import type { BestiaryRecord } from "@/types/bestiary"
import type { QuestSeries } from "@/types/quests"
import type { Outfit, SoldierLook, WardrobeSlot } from "@/types/wardrobe"
import type { DifficultyId } from "@/types/releases"
import type { CrateDrop, CrateDropKind, CrateId, SkinKey } from "@/types/shop"
import { NOTIFICATIONS, PLAYER, QUEST_SERIES, RUN, BESTIARY, OWNED, SKIN_LOADOUT } from "@/data/player"
import { ARMS } from "@/data/shop/arms"
import { CRATES } from "@/data/shop/crates"
import { openCrate as drawCrate, skinOfDrop } from "@/data/shop/crate-odds"
import { ALL_WEAPONS, skinKey, skinOf, skinPrice } from "@/data/shop/skin-offers"
import { BASE_SOLDIER, outfitDeal, piecePrice } from "@/data/wardrobe"
import { createStore } from "@/lib/store"
import { addXp } from "@/lib/progression"

export interface PlayerState {
  profile: PlayerProfile
  run: RunInProgress | null
  quests: QuestSeries
  notifications: readonly Notification[]
  look: SoldierLook
  bestiary: BestiaryRecord
  owned: Owned
  /** The skin worn on each weapon, by weapon id; a weapon left out wears the common one. */
  skinLoadout: Readonly<Record<string, string>>
}

export interface PlayerApi extends PlayerState {
  claimQuest: (id: string) => void
  spendRoy: (amount: number) => boolean
  addRoy: (amount: number) => void
  markAllRead: () => void
  markRead: (id: string) => void
  startRun: (difficulty: DifficultyId) => void
  abandonRun: () => void
  wear: (slot: WardrobeSlot, piece: string) => void
  wearOutfit: (outfit: Outfit) => void
  bareAll: () => void
  /** Pays a skin of a weapon; `false` when it is held already or cannot be paid. */
  buySkin: (key: SkinKey) => boolean
  wearSkin: (weapon: string, skin: string) => void
  /** Pays a whole outfit, its missing pieces at the share off; `false` when nothing is missing or it cannot be paid. */
  buyOutfit: (outfit: Outfit) => boolean
  buyPiece: (piece: string) => boolean
  /** Pays a crate and gives what the server drew in it; `null` when it cannot be paid. */
  openCrate: (crate: CrateId) => CrateDrop[] | null
}

const initial = (): PlayerState => ({
  profile: PLAYER,
  run: RUN,
  quests: QUEST_SERIES,
  notifications: NOTIFICATIONS,
  look: BASE_SOLDIER.pieces,
  bestiary: BESTIARY,
  owned: OWNED,
  skinLoadout: SKIN_LOADOUT,
})
const store = createStore<PlayerState>(initial(), { key: "pixel-siege-ui:player:v7" })

if (store.get().quests.endsAt < Date.now()) store.set(initial())

const claimQuest = (id: string) =>
  store.set((state) => {
    const quest = state.quests.slots.find((slot) => slot.id === id)
    if (!quest || quest.claimed || quest.progress < quest.goal) return state
    const standing = addXp(state.profile.standing, quest.xp)
    const roy = Math.min(state.profile.royCap * 2, state.profile.roy + quest.roy)
    return {
      ...state,
      profile: { ...state.profile, standing, roy, xpToday: { ...state.profile.xpToday, earned: state.profile.xpToday.earned + quest.xp } },
      quests: { ...state.quests, slots: state.quests.slots.map((slot) => (slot.id === id ? { ...slot, claimed: true } : slot)) },
    }
  })

const spendRoy = (amount: number) => {
  if (store.get().profile.roy < amount) return false
  store.set((state) => ({ ...state, profile: { ...state.profile, roy: state.profile.roy - amount } }))
  return true
}

const addRoy = (amount: number) => store.set((state) => ({ ...state, profile: { ...state.profile, roy: state.profile.roy + amount } }))

const markAllRead = () => store.set((state) => ({ ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) }))
const markRead = (id: string) => store.set((state) => ({ ...state, notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }))

const startRun = (difficulty: DifficultyId) =>
  store.set((state) => ({
    ...state,
    run: {
      id: `run-${Date.now()}`,
      mode: "Opération Royaume",
      difficulty,
      wave: 1,
      waveCount: 500,
      score: 0,
      kills: 0,
      startedAt: Date.now(),
      players: [{ name: state.profile.name, level: state.profile.standing.level, host: true }],
    },
  }))

const abandonRun = () => store.set((state) => ({ ...state, run: null }))

const wear = (slot: WardrobeSlot, piece: string) => store.set((state) => ({ ...state, look: { ...state.look, [slot]: piece } }))
const wearOutfit = (outfit: Outfit) => store.set((state) => ({ ...state, look: outfit.pieces }))
const bareAll = () => store.set((state) => ({ ...state, look: {} }))

/** The price of a skin written as ownership is, `null` when no weapon of the game knows it. */
const priceOfSkin = (key: SkinKey) => {
  const [weapon, id] = key.split(":")
  const arm = weapon === ALL_WEAPONS ? ARMS[0] : ARMS.find((entry) => entry.id === weapon)
  const skin = arm ? skinOf(arm.model, id ?? "") : undefined
  return arm && skin ? skinPrice(arm, skin) : null
}

/** Pays `price` and records what was bought, in one move; `false` when the ROY are missing. */
const pay = (price: number, bought: (state: PlayerState) => Partial<PlayerState>) => {
  const state = store.get()
  if (state.profile.roy < price) return false
  store.set({ ...state, profile: { ...state.profile, roy: state.profile.roy - price }, ...bought(state) })
  return true
}

const buySkin = (key: SkinKey) => {
  if (store.get().owned.skins.includes(key)) return false
  const price = priceOfSkin(key)
  return price === null ? false : pay(price, (state) => ({ owned: { ...state.owned, skins: [...state.owned.skins, key] } }))
}

const wearSkin = (weapon: string, skin: string) => store.set((state) => ({ ...state, skinLoadout: { ...state.skinLoadout, [weapon]: skin } }))

const buyOutfit = (outfit: Outfit) => {
  const deal = outfitDeal(outfit, store.get().owned.pieces)
  if (deal.missing.length === 0) return false
  return pay(deal.price, (state) => ({ owned: { ...state.owned, pieces: [...state.owned.pieces, ...deal.missing] } }))
}

const buyPiece = (piece: string) => {
  const price = piecePrice(piece)
  if (price === null || store.get().owned.pieces.includes(piece)) return false
  return pay(price, (state) => ({ owned: { ...state.owned, pieces: [...state.owned.pieces, piece] } }))
}

/** Whether the player already holds what a drop is. */
const isOwned = (drop: CrateDrop) => {
  const { owned } = store.get()
  if (drop.kind === "skin") return owned.skins.includes(skinKey(skinOfDrop(drop).arm, skinOfDrop(drop).skin))
  if (drop.kind === "piece") return owned.pieces.includes(drop.id)
  if (drop.kind === "finish") return owned.finishes.includes(drop.id)
  return false
}

/** One more boost in the stock, or a line more for one not there yet. */
const stocked = (stock: PlayerProfile["boosts"]["stock"], id: string) => {
  const known = stock.find((entry) => entry.id === id)
  return known ? stock.map((entry) => (entry.id === id ? { ...entry, count: entry.count + 1 } : entry)) : [...stock, { id: id as BoostId, count: 1 }]
}

const openCrate = (crate: CrateId) => {
  const state = store.get()
  if (state.profile.roy < CRATES[crate].price) return null
  const drops = drawCrate(crate, Math.random, isOwned)
  const of = (kind: CrateDropKind) => drops.filter((drop) => drop.kind === kind)
  const skins = of("skin").map((drop) => {
    const { arm, skin } = skinOfDrop(drop)
    return skinKey(arm, skin)
  })
  store.set({
    ...state,
    profile: {
      ...state.profile,
      roy: state.profile.roy - CRATES[crate].price,
      boosts: { ...state.profile.boosts, stock: of("boost").reduce((stock, drop) => stocked(stock, drop.id), state.profile.boosts.stock) },
    },
    owned: {
      pieces: [...state.owned.pieces, ...of("piece").map((drop) => drop.id)],
      skins: [...state.owned.skins, ...skins],
      finishes: [...state.owned.finishes, ...of("finish").map((drop) => drop.id)],
    },
  })
  return drops
}

const PlayerContext = createContext<PlayerApi | null>(null)

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const state = store.use()
  const api = useMemo<PlayerApi>(
    () => ({
      ...state,
      claimQuest,
      spendRoy,
      addRoy,
      markAllRead,
      markRead,
      startRun,
      abandonRun,
      wear,
      wearOutfit,
      bareAll,
      buySkin,
      wearSkin,
      buyOutfit,
      buyPiece,
      openCrate,
    }),
    [state],
  )
  return <PlayerContext.Provider value={api}>{children}</PlayerContext.Provider>
}

export const usePlayer = () => {
  const api = useContext(PlayerContext)
  if (!api) throw new Error("usePlayer needs a PlayerProvider")
  return api
}
