"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenIcon,
  ClapperboardIcon,
  ClipboardCheckIcon,
  GaugeIcon,
  LayoutDashboardIcon,
  LightbulbIcon,
  ListChecksIcon,
  LogOutIcon,
  PaletteIcon,
  RotateCcwIcon,
  TrophyIcon,
  UserCogIcon,
  UsersIcon,
} from "lucide-react";
import type * as React from "react";
import { ModeToggle } from "@/components/mode-toggle";
import { Menu, MenuGroup, MenuGroupLabel, MenuItem, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { signInAs, signOut } from "@/features/auth/lib/actions";
import { can, ROLE_LABEL, type Permission } from "@/features/auth/lib/permissions";
import { resetDemoData, useCurrentUser, useStudio } from "../lib/store";
import { UserAvatar } from "./ui-bits";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  permission?: Permission;
}

const NAV: { label: string; items: NavItem[] }[] = [
  {
    label: "Work",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
      { href: "/videos", label: "Videos", icon: ClapperboardIcon },
      { href: "/reviews", label: "Reviews", icon: ClipboardCheckIcon, permission: "reviews:manage" },
      { href: "/ideas", label: "Ideas", icon: LightbulbIcon, permission: "ideas:manage" },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/editors", label: "Editors", icon: UsersIcon, permission: "editors:viewAll" },
      { href: "/leaderboard", label: "Leaderboard", icon: TrophyIcon },
      { href: "/team", label: "Team & access", icon: UserCogIcon, permission: "team:manage" },
    ],
  },
  {
    label: "Libraries",
    items: [
      { href: "/styles", label: "Styles", icon: PaletteIcon },
      { href: "/learning", label: "Learning", icon: BookOpenIcon },
      { href: "/sops", label: "SOPs", icon: ListChecksIcon, permission: "sops:manage" },
      { href: "/kpis", label: "KPIs", icon: GaugeIcon, permission: "kpis:manage" },
    ],
  },
];

function StudioNav() {
  const user = useCurrentUser();
  const { videos, users } = useStudio();
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const badges: Record<string, number> = {
    "/reviews": videos.filter((v) => v.status === "in_review").length,
    "/team": users.filter((u) => u.status === "pending").length,
  };

  const items: { label: string; items: NavItem[] }[] = NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.permission || can(user, item.permission)),
  })).filter((group) => group.items.length);

  if (user.role === "editor") {
    items.find((g) => g.label === "People")?.items.unshift({ href: `/editors/${user.id}`, label: "My profile", icon: UsersIcon });
  }

  return items.map((group) => (
    <SidebarGroup key={group.label}>
      <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {group.items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  isActive={active}
                  render={<Link aria-current={active ? "page" : undefined} href={href} onClick={() => setOpenMobile(false)} />}
                >
                  <Icon aria-hidden />
                  <span>{label}</span>
                </SidebarMenuButton>
                {badges[href] ? <SidebarMenuBadge>{badges[href]}</SidebarMenuBadge> : null}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ));
}

function AccountMenu() {
  const user = useCurrentUser();
  const { users } = useStudio();
  return (
    <Menu>
      <MenuTrigger render={<SidebarMenuButton size="lg" />}>
        <UserAvatar name={user.name} />
        <span className="min-w-0 text-start leading-tight">
          <span className="block truncate font-medium">{user.name}</span>
          <span className="block truncate text-muted-foreground text-xs">{ROLE_LABEL[user.role]}</span>
        </span>
      </MenuTrigger>
      <MenuPopup align="start" side="top">
        {/* Demo-only role switcher. BACKEND: remove once real sessions exist. */}
        <MenuGroup>
          <MenuGroupLabel>View as (demo)</MenuGroupLabel>
          <MenuRadioGroup onValueChange={(id) => signInAs(id as string)} value={user.id}>
            {users.filter((u) => u.status === "approved").map((u) => (
              <MenuRadioItem key={u.id} value={u.id}>
                {u.name} · {ROLE_LABEL[u.role]}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem onClick={resetDemoData}>
          <RotateCcwIcon aria-hidden /> Reset demo data
        </MenuItem>
        <MenuItem onClick={signOut}>
          <LogOutIcon aria-hidden /> Sign out
        </MenuItem>
      </MenuPopup>
    </Menu>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Link className="px-2 py-1 font-semibold text-foreground tracking-tight" href="/dashboard">
            Unicorn Space Media
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <StudioNav />
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <AccountMenu />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <div className="sticky top-0 z-20 flex h-12 items-center justify-between gap-2 border-b bg-background/90 px-3 backdrop-blur">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-xs">Demo mode · data stays in this browser</span>
            <ModeToggle className="size-8" />
          </div>
        </div>
        <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 p-4 sm:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
