"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Scissors,
  Clock,
  Calendar,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Zap,
  Store,
  Star,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const allNavItems = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard, exact: true, memberVisible: true },
  { href: "/dashboard/store", label: "Minha Loja", icon: Store, memberVisible: false },
  { href: "/dashboard/services", label: "Serviços", icon: Scissors, memberVisible: false },
  { href: "/dashboard/availability", label: "Disponibilidade", icon: Clock, memberVisible: false },
  { href: "/dashboard/appointments", label: "Agendamentos", icon: Calendar, memberVisible: true },
  { href: "/dashboard/reviews", label: "Avaliações", icon: Star, memberVisible: true },
  { href: "/dashboard/team", label: "Equipe", icon: Users, memberVisible: false },
  { href: "/dashboard/settings", label: "Configurações", icon: Settings, memberVisible: false },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [teamRole, setTeamRole] = useState<string | null>(null);
  const [roleLoaded, setRoleLoaded] = useState(false);

  useEffect(() => {
    async function init() {
      const [roleRes, statsRes] = await Promise.all([
        fetch("/api/teams/role"),
        fetch("/api/appointments/stats"),
      ]);

      const roleData = await roleRes.json().catch(() => ({}));
      if (roleData.role) setTeamRole(roleData.role);
      setRoleLoaded(true);

      const statsData = await statsRes.json().catch(() => ({}));
      if (statsData.pending != null) setPendingCount(statsData.pending);
    }
    init();
  }, []);

  const isMember = teamRole === "member";
  const navItems = roleLoaded
    ? allNavItems.filter((item) => !isMember || item.memberVisible)
    : allNavItems;

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  function isActive(item: { href: string; exact?: boolean }) {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  }

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-6 py-5 border-b border-white/10">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/20">
          <Zap className="h-4 w-4 text-secondary" />
        </div>
        <div>
          <span className="font-heading text-lg font-bold text-white">Bokkai</span>
          <p className="text-[10px] text-blue-300 leading-none mt-0.5">
            {isMember ? "Painel do membro" : "Painel de controle"}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                active
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-blue-200 hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon
                className={cn("h-4 w-4 shrink-0", active ? "text-secondary" : "")}
              />
              {item.label}
              {item.href === "/dashboard/appointments" && pendingCount > 0 ? (
                <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                  {pendingCount}
                </span>
              ) : active ? (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-secondary" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-blue-200 hover:bg-white/10 hover:text-white transition-all duration-150"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sair
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 bg-primary flex-col shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between bg-primary px-4 py-3 shadow-md">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-secondary" />
          <span className="font-heading text-base font-bold text-white">Bokkai</span>
        </div>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          "md:hidden fixed top-0 left-0 z-40 h-full w-64 bg-primary flex flex-col transition-transform duration-300 pt-12",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
