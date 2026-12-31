"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Database,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import type { NavbarLinkItem } from "@/lib/navbar";

interface NavbarPanelProps {
  initialLinks: NavbarLinkItem[];
  dbConfigured: boolean;
  dbError?: string;
}

const SECTION_SHORTCUTS = [
  { label: "Hero (#home)", href: "#home" },
  { label: "About (#about)", href: "#about" },
  { label: "Products (#products)", href: "#products" },
  { label: "Applications (#applications)", href: "#applications" },
  { label: "Support (#support)", href: "#support" },
  { label: "Contact (#contact)", href: "#contact" },
];

export default function NavbarPanel({
  initialLinks,
  dbConfigured,
  dbError,
}: NavbarPanelProps) {
  const router = useRouter();
  const [links, setLinks] = useState<NavbarLinkItem[]>(initialLinks);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NavbarLinkItem | null>(null);
  const [label, setLabel] = useState("");
  const [href, setHref] = useState("#home");
  const [order, setOrder] = useState(initialLinks.length + 1);
  const [active, setActive] = useState(true);
  const [isDefaultActive, setIsDefaultActive] = useState(false);
  const [saving, setSaving] = useState(false);

  // Delete Modal
  const [deletingItem, setDeletingItem] = useState<NavbarLinkItem | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (deletingItem) {
        setDeletingItem(null);
      } else if (modalOpen) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, deletingItem]);

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return links;
    return links.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q)
    );
  }, [links, searchQuery]);

  const handleAuthRedirect = () => {
    setLinks([]);
    router.replace("/admin/login");
    router.refresh();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setError("");
    try {
      const res = await fetch("/api/admin/navbar", { cache: "no-store" });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as {
        links?: NavbarLinkItem[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Failed to refresh navbar tags.");
      } else if (data.links) {
        setLinks(data.links);
      }
      router.refresh();
    } catch {
      setError("Network error while refreshing navbar tags.");
    } finally {
      setRefreshing(false);
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setLabel("");
    setHref("#home");
    setOrder(links.length + 1);
    setActive(true);
    setIsDefaultActive(false);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item: NavbarLinkItem) => {
    setEditingItem(item);
    setLabel(item.label);
    setHref(item.href);
    setOrder(item.order);
    setActive(item.active);
    setIsDefaultActive(item.isDefaultActive);
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const url = editingItem
        ? `/api/admin/navbar/${editingItem.id}`
        : "/api/admin/navbar";
      const method = editingItem ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          href,
          order,
          active,
          isDefaultActive,
        }),
      });

      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }

      const data = (await res.json()) as {
        link?: NavbarLinkItem;
        error?: string;
      };

      if (!res.ok || !data.link) {
        setError(data.error || "Failed to save navbar tag.");
        setSaving(false);
        return;
      }

      if (editingItem) {
        setLinks((prev) =>
          prev
            .map((item) => (item.id === editingItem.id ? data.link! : item))
            .sort((a, b) => a.order - b.order)
        );
        setSuccess(`Updated "${data.link.label}".`);
      } else {
        setLinks((prev) =>
          [...prev, data.link!].sort((a, b) => a.order - b.order)
        );
        setSuccess(`Added "${data.link.label}".`);
      }

      setModalOpen(false);
      router.refresh();
    } catch {
      setError("Network error while saving navbar tag.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: NavbarLinkItem) => {
    setError("");
    try {
      const res = await fetch(`/api/admin/navbar/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !item.active }),
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as {
        link?: NavbarLinkItem;
        error?: string;
      };
      if (!res.ok || !data.link) {
        setError(data.error || "Failed to update status.");
        return;
      }

      setLinks((prev) =>
        prev.map((row) => (row.id === item.id ? data.link! : row))
      );
      router.refresh();
    } catch {
      setError("Network error while updating status.");
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setDeletingBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/navbar/${deletingItem.id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to delete navbar tag.");
        setDeletingBusy(false);
        return;
      }

      setLinks((prev) => prev.filter((row) => row.id !== deletingItem.id));
      setSuccess(`Deleted "${deletingItem.label}".`);
      setDeletingItem(null);
      router.refresh();
    } catch {
      setError("Network error while deleting navbar tag.");
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <AdminShell
      activeSection="navbar"
      mobileTitle="Navbar Management"
      onLogoutCleanup={() => setLinks([])}
    >
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.01em] text-[#0F172A] sm:text-[24px]">
            Navbar Management
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Edit or add navigation tags shown in the website header (
            {links.length} total)
          </p>
        </div>
      </div>

      {!dbConfigured && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-[13px] text-amber-950"
        >
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">MongoDB Atlas is not configured yet</p>
            <p className="mt-0.5 text-amber-900/90">
              Set <code className="font-mono font-semibold">MONGODB_URI</code>{" "}
              in <code className="font-mono font-semibold">.env</code> to manage
              navbar tags.
            </p>
          </div>
        </div>
      )}

      {dbError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-[#E30613]"
        >
          {dbError}
        </div>
      )}

      {!modalOpen && error && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-[#E30613]"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{success}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss"
            className="cursor-pointer text-emerald-700 hover:text-emerald-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Action Toolbar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center rounded-lg border border-gray-200 bg-white px-3 sm:max-w-[380px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search navbar tags ..."
            className="w-full bg-transparent py-2 text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
          />
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh navbar tags"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={openAddModal}
            disabled={!dbConfigured}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#E30613] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#c70510] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>Add Tag</span>
          </button>
        </div>
      </div>

      {/* Navbar Tags Table */}
      <div className="mt-5 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/70 text-[13px] font-semibold text-[#0F172A]">
                <th className="w-16 px-4 py-3.5">S/N</th>
                <th className="px-4 py-3.5">Tag Label</th>
                <th className="px-4 py-3.5">Link / Section</th>
                <th className="w-20 px-4 py-3.5 text-center">Order</th>
                <th className="w-28 px-4 py-3.5">Status</th>
                <th className="w-28 px-4 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[13.5px] text-slate-700">
              {filteredLinks.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-[13.5px] text-slate-500"
                  >
                    {links.length === 0
                      ? "No navbar tags configured."
                      : "No navbar tags match your search."}
                  </td>
                </tr>
              ) : (
                filteredLinks.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-gray-50/70"
                  >
                    <td className="px-4 py-3.5 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                      <div className="flex items-center gap-2">
                        <span>{item.label}</span>
                        {item.isDefaultActive && (
                          <span className="rounded bg-red-50 px-2 py-0.5 text-[11px] font-medium text-[#E30613]">
                            Highlighted
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[12.5px] text-slate-600">
                      {item.href}
                    </td>
                    <td className="px-4 py-3.5 text-center text-slate-600">
                      {item.order}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(item)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[12px] font-medium transition-colors ${
                          item.active
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {item.active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          aria-label={`Edit ${item.label}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-sky-200 text-sky-600 transition-colors hover:bg-sky-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          aria-label={`Delete ${item.label}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-red-200 text-[#E30613] transition-colors hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Navbar Tag Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="navbar-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h2
                  id="navbar-modal-title"
                  className="text-[18px] font-bold text-[#0F172A]"
                >
                  {editingItem ? "Edit Navbar Tag" : "Add Navbar Tag"}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-slate-500">
                  Changes reflect in the website top navigation bar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-gray-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-[#E30613]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="nav-label"
                    className="block text-[13px] font-medium text-[#0F172A]"
                  >
                    Tag Label <span className="text-[#E30613]">*</span>
                  </label>
                  <input
                    id="nav-label"
                    type="text"
                    required
                    maxLength={40}
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="e.g. Products"
                    className="mt-1.5 w-full rounded-lg border border-gray-300 px-3.5 py-2 text-[13.5px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="nav-order"
                    className="block text-[13px] font-medium text-[#0F172A]"
                  >
                    Order
                  </label>
                  <input
                    id="nav-order"
                    type="number"
                    min={0}
                    max={9999}
                    value={order}
                    onChange={(e) =>
                      setOrder(Number.parseInt(e.target.value || "0", 10))
                    }
                    className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-[13.5px] text-[#0F172A] focus:border-[#0B1A2E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="nav-href"
                  className="block text-[13px] font-medium text-[#0F172A]"
                >
                  Link / Target Section <span className="text-[#E30613]">*</span>
                </label>
                <input
                  id="nav-href"
                  type="text"
                  required
                  maxLength={300}
                  value={href}
                  onChange={(e) => setHref(e.target.value)}
                  placeholder="#products or https://..."
                  className="mt-1.5 w-full rounded-lg border border-gray-300 px-3.5 py-2 font-mono text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SECTION_SHORTCUTS.map((sc) => (
                    <button
                      key={sc.href}
                      type="button"
                      onClick={() => setHref(sc.href)}
                      className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                        href === sc.href
                          ? "border-[#E30613] bg-red-50 text-[#E30613]"
                          : "border-gray-200 bg-gray-50 text-slate-600 hover:bg-gray-100"
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="h-4 w-4 accent-[#E30613]"
                  />
                  <span>Visible in navbar</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={isDefaultActive}
                    onChange={(e) => setIsDefaultActive(e.target.checked)}
                    className="h-4 w-4 accent-[#E30613]"
                  />
                  <span>Highlight (Red underline)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !dbConfigured}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E30613] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#c70510] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>{saving ? "Saving..." : "Save Tag"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-nav-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingItem(null);
          }}
        >
          <div className="w-full max-w-[400px] rounded-xl bg-white p-6 shadow-xl">
            <h2
              id="delete-nav-title"
              className="text-[17px] font-bold text-[#0F172A]"
            >
              Delete Navbar Tag
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              Remove{" "}
              <span className="font-semibold text-[#0F172A]">
                {deletingItem.label}
              </span>{" "}
              from the website navigation bar?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deletingBusy}
                className="cursor-pointer rounded-lg bg-[#E30613] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#c70510] disabled:opacity-50"
              >
                {deletingBusy ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
