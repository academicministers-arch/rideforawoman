"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, FileText, Images, LayoutDashboard, Megaphone, Menu, MessageSquare, MessagesSquare, Settings, Users, X, LogOut, ExternalLink } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/feedback", label: "Feedback", icon: MessageSquare, badge: true },
  { href: "/admin/summaries", label: "AI summaries", icon: BarChart3 },
  { href: "/admin/forms", label: "Form builder", icon: FileText },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/support", label: "Support chats", icon: MessagesSquare },
  { href: "/admin/team", label: "Team", icon: Users, ownerOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ user, unreviewed, logout, children }: { user: { name: string; role: string }; unreviewed: number; logout: () => Promise<void>; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const items = NAV.filter((n) => !n.ownerOnly || user.role === "owner");
  const nav = (
    <nav aria-label="Admin" className="flex-1 space-y-1 p-3">
      {items.map((n) => {
        const on = n.exact ? path === n.href : path.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition", on ? "bg-forest-700 text-white" : "text-ink-soft hover:bg-sand-100")}>
            <n.icon className="h-4 w-4" aria-hidden />{n.label}
            {n.badge && unreviewed > 0 && <span className={cn("ml-auto rounded-full px-2 py-0.5 text-xs font-semibold", on ? "bg-white/20 text-white" : "bg-clay-100 text-clay-800")} aria-label={`${unreviewed} unreviewed`}>{unreviewed}</span>}
          </Link>
        );
      })}
    </nav>
  );
  const foot = (
    <div className="border-t border-sand-200 p-3 text-sm">
      <p className="truncate px-2 font-medium">{user.name}</p><p className="px-2 text-xs capitalize text-ink-mute">{user.role}</p>
      <a href="/" target="_blank" className="mt-2 flex items-center gap-2 rounded-lg px-2 py-2 text-ink-soft hover:bg-sand-100"><ExternalLink className="h-4 w-4" /> View website</a>
      <form action={logout}><button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-ink-soft hover:bg-sand-100"><LogOut className="h-4 w-4" /> Sign out</button></form>
    </div>
  );
  return (
    <div className="min-h-dvh bg-sand-50 lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-sand-200 bg-white lg:flex">
        <div className="border-b border-sand-200 p-4"><Logo className="h-10 w-auto" /><p className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-ink-mute">Admin</p></div>
        {nav}{foot}
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-sand-200 bg-white px-4 py-2 lg:hidden">
          <Logo className="h-9 w-auto" />
          <button onClick={() => setOpen(true)} className="rounded-lg p-2" aria-label="Open menu" aria-expanded={open}><Menu /></button>
        </header>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
            <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-sand-200 p-4"><Logo className="h-9 w-auto" /><button onClick={() => setOpen(false)} className="rounded-lg p-2" aria-label="Close menu"><X /></button></div>
              {nav}{foot}
            </div>
          </div>
        )}
        <main id="main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
