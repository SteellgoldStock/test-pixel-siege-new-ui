import { IconButton } from "@/components/ui/icon-button"
import { NavBar } from "@/components/navigation/nav-bar"
import { NotificationsButton } from "@/components/navigation/notifications-button"
import { ProfilePlate } from "@/components/navigation/profile-plate"
import { isScreenId, NAV_ITEMS } from "@/app/router/screens"
import { navigate, pathOf, useNavigation } from "@/app/router/navigation"
import { usePlayer } from "@/app/providers/player-provider"

/** The bar along the top: the brand, the screens, the player. Every screen of the menus shows it. */
export const TopBar = () => {
  const { screen } = useNavigation()
  const player = usePlayer()
  return (
    <header className="px-block relative z-(--z-bar) h-(--bar-height) shrink-0 [--px-fill:var(--color-plate)] [--px-line:var(--color-line-strong)] [--px-shadow:var(--px-lift)] px-stair">
      <div className="absolute inset-0 bg-dither" />
      <div className="relative grid h-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-16 px-20">
        <a
          href="/"
          aria-label="Accueil"
          className="flex h-full shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-[-4px]"
          onClick={(event) => {
            event.preventDefault()
            navigate("home")
          }}
        >
          <img
            src="/brand/logo-pixel-siege.png"
            alt=""
            className="h-32 w-[calc(128*var(--ui-unit))] object-contain object-left select-none"
            draggable={false}
          />
        </a>
        <NavBar
          label="Navigation principale"
          active={screen}
          items={NAV_ITEMS.map((item) => ({ id: item.id, href: pathOf(item.id), label: item.label }))}
          onSelect={(id) => {
            if (isScreenId(id)) navigate(id)
          }}
          className="ml-24"
        />
        <div className="flex items-center gap-16">
          <ProfilePlate name={player.profile.name} avatarUrl={player.profile.avatarUrl} roy={player.profile.roy} />
          <NotificationsButton
            notices={player.notifications}
            onOpen={(id) => {
              player.markRead(id)
              const notice = player.notifications.find((n) => n.id === id)
              if (notice?.link && isScreenId(notice.link)) navigate(notice.link)
            }}
            onReadAll={player.markAllRead}
          />
          <IconButton icon="gear" label="Paramètres" onClick={() => navigate("settings")} />
        </div>
      </div>
    </header>
  )
}
