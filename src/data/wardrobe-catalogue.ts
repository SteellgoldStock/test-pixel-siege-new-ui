import { COLLECTIONS_MILITAIRE } from "@/data/wardrobe/collections-militaire"
import { COLLECTIONS_HISTORIQUE } from "@/data/wardrobe/collections-historique"
import { COLLECTIONS_ORIGINALES_1 } from "@/data/wardrobe/collections-originales-1"
import { COLLECTIONS_ORIGINALES_2 } from "@/data/wardrobe/collections-originales-2"
import { COLLECTIONS_EVENEMENTS } from "@/data/wardrobe/collections-evenements"
import type { WardrobeCollection } from "@/types/wardrobe"

/** Every collection of the wardrobe, as the game's catalogue describes them: the vestiaire shows what the player holds of them, the boutique sells the rest. */
export const WARDROBE: readonly WardrobeCollection[] = [
  ...COLLECTIONS_MILITAIRE,
  ...COLLECTIONS_HISTORIQUE,
  ...COLLECTIONS_ORIGINALES_1,
  ...COLLECTIONS_ORIGINALES_2,
  ...COLLECTIONS_EVENEMENTS,
]
