"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  PanelTop,
  X,
} from "lucide-react";

interface AdminShellProps {
  activeSection: "products" | "enquiries" | "navbar";
  mobileTitle: string;
  onLogoutCleanup?: () => void;
  children: ReactNode;
}

export default function AdminShell({
  activeSection,
  mobileTitle,
  onLogoutCleanup,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    onLogoutCleanup?.();
    router.replace("/admin/login");
    router.refresh();
  };

  const navItemClass = (isActive: boolean) =>
    `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
      isActive
        ? "bg-white/12 text-white"
        : "text-slate-300 hover:bg-white/8 hover:text-white"
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1A2E] text-white">
      {/* Sidebar Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        {!sidebarCollapsed && (
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-12 shrink-0 items-center justify-center overflow-hidden rounded bg-white px-1">
              <Image
                src="/images/logo.png"
                alt="Ujala"
                width={263}
                height={262}
                className="h-11 w-11 object-contain"
              />
            </div>
            <span className="truncate text-[16px] font-bold tracking-tight text-white">
              Admin Panel
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-white/20 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close sidebar"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/20 text-white/80 hover:bg-white/10 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Admin Navigation" className="flex-1 space-y-1 p-3">
        <Link
          href="/admin"
          onClick={() => setMobileMenuOpen(false)}
          className={navItemClass(activeSection === "products")}
        >
          <Package
            className={`h-4 w-4 shrink-0 ${
              activeSection === "products" ? "text-[#E30613]" : ""
            }`}
          />
          {!sidebarCollapsed && <span>Products</span>}
        </Link>

        <Link
          href="/admin/enquiries"
          onClick={() => setMobileMenuOpen(false)}
          className={navItemClass(activeSection === "enquiries")}
        >
          <MessageSquareText
            className={`h-4 w-4 shrink-0 ${
              activeSection === "enquiries" ? "text-[#E30613]" : ""
            }`}
          />
          {!sidebarCollapsed && <span>Enquiries</span>}
        </Link>

        <Link
          href="/admin/navbar"
          onClick={() => setMobileMenuOpen(false)}
          className={navItemClass(activeSection === "navbar")}
        >
          <PanelTop
            className={`h-4 w-4 shrink-0 ${
              activeSection === "navbar" ? "text-[#E30613]" : ""
            }`}
          />
          {!sidebarCollapsed && <span>Navbar</span>}
        </Link>
      </nav>

      {/* Sidebar Bottom Logout */}
      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-medium text-slate-300 transition-colors hover:bg-red-500/15 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          sidebarCollapsed ? "w-[72px]" : "w-[230px]"
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50"
          />
          <aside className="relative z-10 w-[240px] max-w-[80vw]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-gray-200 text-[#0F172A]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-[15px] font-bold text-[#0F172A]">
            {mobileTitle}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-gray-200 text-slate-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
