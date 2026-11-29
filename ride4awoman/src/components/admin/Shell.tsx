"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BarChart3, Bell, ExternalLink, FileBarChart, FileText, Images, LayoutDashboard, LogOut, Megaphone, MessageSquare, MessagesSquare, Settings, Users } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/feedback", label: "Feedback", icon: MessageSquare, badge: true },
  { href: "/admin/reports", label: "Reports", icon: FileBarChart },
  { href: "/admin/summaries", label: "AI summaries", icon: BarChart3 },
  { href: "/admin/forms", label: "Forms", icon: FileText },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/support", label: "Support chats", icon: MessagesSquare },
  { href: "/admin/team", label: "Team", icon: Users, ownerOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const iconBtn = "relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand-200 bg-white text-ink-soft transition hover:bg-sand-100 hover:text-ink focus-visible:outline";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "A";
}

function UserMenu({ user, logout }: { user: { name: string; role: string }; logout: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label="Account menu"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-clay-100 text-sm font-semibold text-clay-800 ring-2 ring-white transition hover:bg-clay-200 focus-visible:outline">
        {initials(user.name)}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-50 w-60 rounded-2xl border border-sand-200 bg-white p-2 shadow-xl animate-sheet">
          <div className="px-3 py-2"><p className="truncate text-sm font-semibold">{user.name}</p><p className="text-xs capitalize text-ink-mute">{user.role}</p></div>
          <div className="my-1 border-t border-sand-200" />
          <a role="menuitem" href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-sand-100"><ExternalLink className="h-4 w-4" aria-hidden /> View website</a>
          <form action={logout}><button role="menuitem" className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-sand-100"><LogOut className="h-4 w-4" aria-hidden /> Sign out</button></form>
        </div>
      )}
    </div>
  );
}

export function AdminShell({ user, unreviewed, logout, children }: { user: { name: string; role: string }; unreviewed: number; logout: () => Promise<void>; children: React.ReactNode }) {
  const path = usePathname();
  const items = NAV.filter((n) => !n.ownerOnly || user.role === "owner");
  return (
    <div className="admin-root min-h-dvh bg-sand-100 p-2 sm:p-4 lg:p-6">
      <div className="mx-auto max-w-[1400px] rounded-[2rem] border border-white bg-sand-50 p-3 shadow-[0_20px_60px_-30px_rgba(29,42,36,.35)] sm:p-5 lg:p-6">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Link href="/admin" aria-label="Admin overview" className="mr-auto flex items-center gap-2 xl:mr-0"><Logo className="h-9 w-auto" /></Link>

          <nav aria-label="Admin" className="no-scrollbar order-last -mx-1 w-full overflow-x-auto px-1 py-1 xl:order-none xl:mx-auto xl:w-auto xl:overflow-visible">
            <ul className="flex w-max items-center gap-1.5 xl:w-auto">
              {items.map((n) => {
                const on = n.exact ? path === n.href : path.startsWith(n.href);
                return (
                  <li key={n.href}>
                    <Link href={n.href} aria-current={on ? "page" : undefined}
                      className={cn("inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold transition focus-visible:outline",
                        on ? "bg-forest-900 text-white shadow-sm" : "border border-sand-200 bg-white text-ink-soft hover:border-sand-300 hover:bg-sand-100 hover:text-ink")}>
                      <n.icon className="h-4 w-4 xl:hidden 2xl:block" aria-hidden />{n.label}
                      {n.badge && unreviewed > 0 && <span className={cn("rounded-full px-1.5 py-0.5 text-[11px] leading-none", on ? "bg-white/20 text-white" : "bg-clay-100 text-clay-800")} aria-label={`${unreviewed} unreviewed`}>{unreviewed}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/admin/settings" className={iconBtn} aria-label="Settings"><Settings className="h-[18px] w-[18px]" aria-hidden /></Link>
            <Link href="/admin/feedback?status=unreviewed" className={iconBtn} aria-label={unreviewed > 0 ? `${unreviewed} unreviewed responses` : "No unreviewed responses"}>
              <Bell className="h-[18px] w-[18px]" aria-hidden />
              {unreviewed > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-clay-500 ring-2 ring-white" />}
            </Link>
            <UserMenu user={user} logout={logout} />
          </div>
        </header>

        <main id="main" className="mt-6 min-w-0 lg:mt-8">{children}</main>
      </div>
    </div>
  );
}