"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/(store)/account/actions";
import { ThemeToggle } from "@/components/store/ThemeToggle";
import { Activity, ClipboardList, LayoutDashboard, Package, Settings, Shirt, Truck, type LucideIcon } from "lucide-react";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Shirt },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/stockpiles", label: "Stockpiles", icon: Package },
  { href: "/admin/deliveries", label: "Deliveries", icon: Truck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/activity", label: "Activity", icon: Activity },
];

export function AdminNav({ name }: { name: string }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <aside className="border-b border-line bg-cream md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-4 pt-5 md:block md:px-6">
        <div>
          <p className="font-display text-2xl font-semibold tracking-[0.2em] text-brown">TEEARK</p>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Admin · {name}</p>
        </div>
        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle compact />
        </div>
        <form action={logout} className="md:mt-8">
          <button type="submit" className="text-xs text-muted underline underline-offset-4 md:hidden">Sign out</button>
        </form>
      </div>
      <nav aria-label="Admin" className="mt-4 flex gap-1 overflow-x-auto px-2 pb-3 md:mt-10 md:flex-col md:gap-0.5 md:overflow-visible md:px-3 md:pb-0">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap px-3 py-2.5 text-sm transition md:rounded-none ${
              isActive(item.href) ? "bg-brown text-cream" : "text-espresso hover:bg-linen hover:text-brown"
            }`}
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto hidden px-6 pb-6 md:absolute md:bottom-0 md:block">
        <div className="mb-3"><ThemeToggle /></div>
        <form action={logout}>
          <button type="submit" className="text-sm text-muted underline underline-offset-4">Sign out</button>
        </form>
      </div>
    </aside>
  );
}
