"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Database,
  Eye,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import type {
  EnquiryItem,
  EnquiryStatus,
  EnquiryTypeOption,
} from "@/lib/enquiries";

interface EnquiriesPanelProps {
  initialEnquiries: EnquiryItem[];
  initialTypes: EnquiryTypeOption[];
  initialNotificationEmail: string;
  dbConfigured: boolean;
  dbError?: string;
  mailerConfigured: boolean;
}

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  in_progress: "In Progress",
  resolved: "Resolved",
};

const STATUS_BADGES: Record<EnquiryStatus, string> = {
  new: "bg-red-50 text-[#E30613] border-red-200",
  in_progress: "bg-amber-50 text-amber-800 border-amber-200",
  resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function EnquiriesPanel({
  initialEnquiries,
  initialTypes,
  initialNotificationEmail,
  dbConfigured,
  dbError,
  mailerConfigured,
}: EnquiriesPanelProps) {
  const router = useRouter();
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>(initialEnquiries);
  const [enquiryTypes, setEnquiryTypes] =
    useState<EnquiryTypeOption[]>(initialTypes);

  // Receiver Email setting
  const [notificationEmail, setNotificationEmail] = useState(
    initialNotificationEmail
  );
  const [savingEmail, setSavingEmail] = useState(false);

  // Filters
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Feedback banners
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modals
  const [viewingEnquiry, setViewingEnquiry] = useState<EnquiryItem | null>(
    null
  );
  const [deletingEnquiry, setDeletingEnquiry] = useState<EnquiryItem | null>(
    null
  );
  const [deletingBusy, setDeletingBusy] = useState(false);

  // Manage Enquiry Types modal
  const [typesModalOpen, setTypesModalOpen] = useState(false);
  const [newTypeLabel, setNewTypeLabel] = useState("");
  const [newTypeOrder, setNewTypeOrder] = useState(initialTypes.length + 1);
  const [typeActionBusy, setTypeActionBusy] = useState(false);
  const [typeError, setTypeError] = useState("");
  const [editingTypeId, setEditingTypeId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");
  const [editingOrder, setEditingOrder] = useState(1);
  const [confirmDeleteTypeId, setConfirmDeleteTypeId] = useState<string | null>(
    null
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (deletingEnquiry) {
        setDeletingEnquiry(null);
      } else if (viewingEnquiry) {
        setViewingEnquiry(null);
      } else if (typesModalOpen) {
        setTypesModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deletingEnquiry, viewingEnquiry, typesModalOpen]);

  const filterTypeOptions = useMemo(() => {
    const set = new Set<string>();
    for (const item of enquiryTypes) set.add(item.label);
    for (const item of enquiries) set.add(item.enquiryType);
    return Array.from(set);
  }, [enquiryTypes, enquiries]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      const matchesType =
        selectedType === "all" || item.enquiryType === selectedType;
      const matchesStatus =
        selectedStatus === "all" || item.status === selectedStatus;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return matchesType && matchesStatus && matchesSearch;
    });
  }, [enquiries, selectedType, selectedStatus, searchQuery]);

  const newCount = enquiries.filter((e) => e.status === "new").length;

  const handleAuthRedirect = () => {
    setEnquiries([]);
    router.replace("/admin/login");
    router.refresh();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setError("");
    try {
      const [enqRes, typeRes] = await Promise.all([
        fetch("/api/admin/enquiries", { cache: "no-store" }),
        fetch("/api/admin/enquiry-types", { cache: "no-store" }),
      ]);
      if (enqRes.status === 401 || typeRes.status === 401) {
        handleAuthRedirect();
        return;
      }
      const enqData = (await enqRes.json()) as {
        enquiries?: EnquiryItem[];
        error?: string;
      };
      const typeData = (await typeRes.json()) as {
        types?: EnquiryTypeOption[];
      };

      if (!enqRes.ok) {
        setError(enqData.error || "Failed to refresh enquiries.");
      } else if (enqData.enquiries) {
        setEnquiries(enqData.enquiries);
      }
      if (typeRes.ok && typeData.types) {
        setEnquiryTypes(typeData.types);
        setNewTypeOrder(typeData.types.length + 1);
      }
      router.refresh();
    } catch {
      setError("Network error while refreshing enquiries.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    setError("");
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as {
        enquiry?: EnquiryItem;
        error?: string;
      };
      if (!res.ok || !data.enquiry) {
        setError(data.error || "Failed to update status.");
        return;
      }

      setEnquiries((prev) =>
        prev.map((item) => (item.id === id ? data.enquiry! : item))
      );
      if (viewingEnquiry?.id === id) {
        setViewingEnquiry(data.enquiry);
      }
      setSuccess(`Updated enquiry status to "${STATUS_LABELS[nextStatus]}".`);
    } catch {
      setError("Network error while updating status.");
    }
  };

  const handleDeleteEnquiry = async () => {
    if (!deletingEnquiry) return;
    setDeletingBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/enquiries/${deletingEnquiry.id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to delete enquiry.");
        setDeletingBusy(false);
        return;
      }

      setEnquiries((prev) => prev.filter((item) => item.id !== deletingEnquiry.id));
      if (viewingEnquiry?.id === deletingEnquiry.id) {
        setViewingEnquiry(null);
      }
      setDeletingEnquiry(null);
      setSuccess("Enquiry deleted.");
    } catch {
      setError("Network error while deleting enquiry.");
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleSeedDefaultTypes = async () => {
    setTypeActionBusy(true);
    setTypeError("");
    try {
      const res = await fetch("/api/admin/enquiry-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as {
        types?: EnquiryTypeOption[];
        error?: string;
      };
      if (!res.ok) {
        setTypeError(data.error || "Could not load default options.");
        return;
      }
      if (data.types) {
        setEnquiryTypes(data.types);
        setNewTypeOrder(data.types.length + 1);
      }
      router.refresh();
    } catch {
      setTypeError("Network error while loading default options.");
    } finally {
      setTypeActionBusy(false);
    }
  };

  const handleAddType = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTypeActionBusy(true);
    setTypeError("");
    try {
      const res = await fetch("/api/admin/enquiry-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: newTypeLabel,
          order: newTypeOrder,
          active: true,
        }),
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as {
        type?: EnquiryTypeOption;
        error?: string;
      };
      if (!res.ok || !data.type) {
        setTypeError(data.error || "Failed to add enquiry type.");
        return;
      }

      const next = [...enquiryTypes, data.type].sort(
        (a, b) => a.order - b.order
      );
      setEnquiryTypes(next);
      setNewTypeLabel("");
      setNewTypeOrder(next.length + 1);
      router.refresh();
    } catch {
      setTypeError("Network error while adding enquiry type.");
    } finally {
      setTypeActionBusy(false);
    }
  };

  const handleSaveEditType = async (id: string) => {
    setTypeActionBusy(true);
    setTypeError("");
    try {
      const res = await fetch(`/api/admin/enquiry-types/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: editingLabel,
          order: editingOrder,
        }),
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as {
        type?: EnquiryTypeOption;
        error?: string;
      };
      if (!res.ok || !data.type) {
        setTypeError(data.error || "Failed to update enquiry type.");
        return;
      }

      setEnquiryTypes((prev) =>
        prev
          .map((item) => (item.id === id ? data.type! : item))
          .sort((a, b) => a.order - b.order)
      );
      setEditingTypeId(null);
      router.refresh();
    } catch {
      setTypeError("Network error while updating enquiry type.");
    } finally {
      setTypeActionBusy(false);
    }
  };

  const handleToggleTypeActive = async (item: EnquiryTypeOption) => {
    setTypeActionBusy(true);
    setTypeError("");
    try {
      const res = await fetch(`/api/admin/enquiry-types/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !item.active }),
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as {
        type?: EnquiryTypeOption;
        error?: string;
      };
      if (!res.ok || !data.type) {
        setTypeError(data.error || "Failed to update option status.");
        return;
      }

      setEnquiryTypes((prev) =>
        prev.map((t) => (t.id === item.id ? data.type! : t))
      );
      router.refresh();
    } catch {
      setTypeError("Network error while updating option status.");
    } finally {
      setTypeActionBusy(false);
    }
  };

  const handleDeleteType = async (id: string) => {
    setTypeActionBusy(true);
    setTypeError("");
    try {
      const res = await fetch(`/api/admin/enquiry-types/${id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setTypeError(data.error || "Failed to delete option.");
        return;
      }

      setEnquiryTypes((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteTypeId(null);
      router.refresh();
    } catch {
      setTypeError("Network error while deleting option.");
    } finally {
      setTypeActionBusy(false);
    }
  };

  const handleSaveNotificationEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingEmail(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/enquiry-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationEmail }),
      });
      if (res.status === 401) {
        handleAuthRedirect();
        return;
      }
      const data = (await res.json()) as {
        notificationEmail?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Failed to save receiver email.");
        return;
      }
      setNotificationEmail(data.notificationEmail ?? "");
      setSuccess(
        data.notificationEmail
          ? `Enquiry email alerts will be sent to ${data.notificationEmail}.`
          : "Receiver email cleared."
      );
      router.refresh();
    } catch {
      setError("Network error while saving receiver email.");
    } finally {
      setSavingEmail(false);
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <AdminShell
      activeSection="enquiries"
      mobileTitle="Enquiry Management"
      onLogoutCleanup={() => setEnquiries([])}
    >
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.01em] text-[#0F172A] sm:text-[24px]">
            Enquiry Management
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            View &ldquo;Get in Touch&rdquo; customer leads and manage enquiry
            type options ({enquiries.length} total &middot; {newCount} new)
          </p>
        </div>
      </div>

      {/* Config Warnings / Alerts */}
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
              in <code className="font-mono font-semibold">.env</code> to store
              enquiries and custom dropdown options.
            </p>
          </div>
        </div>
      )}

      {/* Receiver Email Settings Card */}
      <form
        onSubmit={handleSaveNotificationEmail}
        className="mt-5 flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="owner-receiver-email"
              className="text-[13.5px] font-semibold text-[#0F172A]"
            >
              Enquiry Receiver Email (Owner Gmail)
            </label>
            {mailerConfigured && notificationEmail && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                <Mail className="h-3 w-3" />
                Alerts Active
              </span>
            )}
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <input
            id="owner-receiver-email"
            type="email"
            maxLength={120}
            value={notificationEmail}
            onChange={(e) => setNotificationEmail(e.target.value)}
            placeholder="owner@gmail.com"
            className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none sm:w-[250px]"
          />
          <button
            type="submit"
            disabled={savingEmail || !dbConfigured}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#E30613] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#c70510] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingEmail ? "Saving..." : "Save Email"}
          </button>
        </div>
      </form>

      {dbError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-[#E30613]"
        >
          {dbError}
        </div>
      )}

      {error && (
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

      {/* Filter & Action Toolbar */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white sm:max-w-[660px] sm:flex-row">
          <select
            aria-label="Filter by enquiry type"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="border-b border-gray-200 bg-white px-3.5 py-2 text-[13px] text-slate-600 focus:outline-none sm:w-[190px] sm:border-b-0 sm:border-r"
          >
            <option value="all">All Enquiry Types</option>
            {filterTypeOptions.map((label) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="border-b border-gray-200 bg-white px-3.5 py-2 text-[13px] text-slate-600 focus:outline-none sm:w-[145px] sm:border-b-0 sm:border-r"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <div className="flex flex-1 items-center px-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, email, city ..."
              className="w-full bg-transparent py-2 text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
            />
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh enquiries"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setTypeError("");
              setTypesModalOpen(true);
            }}
            disabled={!dbConfigured}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-[#0B1A2E] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#142a47] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Settings2 className="h-4 w-4" />
            <span>Manage Enquiry Types ({enquiryTypes.length})</span>
          </button>
        </div>
      </div>

      {/* Enquiries Data Table */}
      <div className="mt-5 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/70 text-[13px] font-semibold text-[#0F172A]">
                <th className="w-14 px-4 py-3.5">S/N</th>
                <th className="w-28 px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">City / State</th>
                <th className="px-4 py-3.5">Enquiry Type</th>
                <th className="w-24 px-4 py-3.5">Email Alert</th>
                <th className="w-36 px-4 py-3.5">Status</th>
                <th className="w-28 px-4 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[13px] text-slate-700">
              {filteredEnquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-[13.5px] text-slate-500"
                  >
                    {enquiries.length === 0
                      ? "No customer enquiries submitted yet."
                      : "No enquiries match your current filters."}
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-gray-50/70"
                  >
                    <td className="px-4 py-3.5 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                      {item.name}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#0F172A]">{item.phone}</p>
                      <p className="text-[12px] text-slate-500">{item.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {item.city || "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-[#0F172A]">
                        {item.enquiryType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${
                          item.emailSent
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Mail className="h-3 w-3" />
                        {item.emailSent ? "Sent" : "Not Sent"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Status for ${item.name}`}
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(
                            item.id,
                            e.target.value as EnquiryStatus
                          )
                        }
                        className={`cursor-pointer rounded-md border px-2.5 py-1 text-[12px] font-semibold focus:outline-none ${STATUS_BADGES[item.status]}`}
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingEnquiry(item)}
                          aria-label={`View enquiry from ${item.name}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-sky-200 text-sky-600 transition-colors hover:bg-sky-50"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingEnquiry(item)}
                          aria-label={`Delete enquiry from ${item.name}`}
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

      {/* View Enquiry Modal */}
      {viewingEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-enquiry-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingEnquiry(null);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h2
                  id="view-enquiry-title"
                  className="text-[18px] font-bold text-[#0F172A]"
                >
                  Enquiry Details
                </h2>
                <p className="mt-0.5 text-[12px] text-slate-500">
                  Submitted on {formatDate(viewingEnquiry.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingEnquiry(null)}
                aria-label="Close details"
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-gray-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-[13.5px]">
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Name
                  </p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">
                    {viewingEnquiry.name}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Enquiry Type
                  </p>
                  <p className="mt-0.5 font-semibold text-[#E30613]">
                    {viewingEnquiry.enquiryType}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Phone
                  </p>
                  <p className="mt-0.5 text-[#0F172A]">
                    {viewingEnquiry.phone}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Email
                  </p>
                  <p className="mt-0.5 break-all text-[#0F172A]">
                    {viewingEnquiry.email}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    City / State
                  </p>
                  <p className="mt-0.5 text-[#0F172A]">
                    {viewingEnquiry.city || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Owner Email Alert
                  </p>
                  <p className="mt-0.5 text-[#0F172A]">
                    {viewingEnquiry.emailSent
                      ? "Sent"
                      : viewingEnquiry.emailError || "Not Sent"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[12px] font-semibold text-[#0F172A]">
                  Message
                </p>
                <div className="mt-1.5 rounded-lg border border-gray-200 bg-white p-3.5 text-[13px] leading-relaxed whitespace-pre-wrap text-slate-700">
                  {viewingEnquiry.message || "No message provided."}
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-medium text-slate-600">
                  Status:
                </span>
                <select
                  value={viewingEnquiry.status}
                  onChange={(e) =>
                    handleStatusChange(
                      viewingEnquiry.id,
                      e.target.value as EnquiryStatus
                    )
                  }
                  className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-[12.5px] font-semibold focus:outline-none ${STATUS_BADGES[viewingEnquiry.status]}`}
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setViewingEnquiry(null)}
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Enquiry Confirmation Modal */}
      {deletingEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-enquiry-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingEnquiry(null);
          }}
        >
          <div className="w-full max-w-[400px] rounded-xl bg-white p-6 shadow-xl">
            <h2
              id="delete-enquiry-title"
              className="text-[17px] font-bold text-[#0F172A]"
            >
              Delete Enquiry
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              Remove enquiry from{" "}
              <span className="font-semibold text-[#0F172A]">
                {deletingEnquiry.name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingEnquiry(null)}
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteEnquiry}
                disabled={deletingBusy}
                className="cursor-pointer rounded-lg bg-[#E30613] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#c70510] disabled:opacity-50"
              >
                {deletingBusy ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Enquiry Types Modal */}
      {typesModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-types-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTypesModalOpen(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-[580px] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h2
                  id="manage-types-title"
                  className="text-[18px] font-bold text-[#0F172A]"
                >
                  Manage Enquiry Type Options
                </h2>
                <p className="mt-0.5 text-[12.5px] text-slate-500">
                  Options edited here appear in the storefront &ldquo;Get in
                  Touch&rdquo; dropdown.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTypesModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-gray-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {typeError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-[#E30613]"
              >
                {typeError}
              </div>
            )}

            {/* Add New Option Form */}
            <form
              onSubmit={handleAddType}
              className="mt-4 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="text"
                required
                maxLength={60}
                value={newTypeLabel}
                onChange={(e) => setNewTypeLabel(e.target.value)}
                placeholder="New option label (e.g. Spare Parts Enquiry)"
                className="flex-1 rounded-lg border border-gray-300 px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none"
              />
              <input
                type="number"
                min={0}
                max={9999}
                aria-label="Display order"
                value={newTypeOrder}
                onChange={(e) =>
                  setNewTypeOrder(Number.parseInt(e.target.value || "0", 10))
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#0B1A2E] focus:outline-none sm:w-24"
              />
              <button
                type="submit"
                disabled={typeActionBusy}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#E30613] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#c70510] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </button>
            </form>

            {/* Types List */}
            <div className="mt-5 divide-y divide-gray-100 rounded-lg border border-gray-200">
              {enquiryTypes.length === 0 ? (
                <div className="p-6 text-center text-[13px] text-slate-500">
                  <p>
                    No custom options in MongoDB yet (storefront is currently
                    using the 4 standard options).
                  </p>
                  <button
                    type="button"
                    onClick={handleSeedDefaultTypes}
                    disabled={typeActionBusy}
                    className="mt-3 cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0F172A] hover:bg-gray-50 disabled:opacity-50"
                  >
                    Load Standard 4 Options to Edit
                  </button>
                </div>
              ) : (
                enquiryTypes.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    {editingTypeId === item.id ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editingLabel}
                          maxLength={60}
                          onChange={(e) => setEditingLabel(e.target.value)}
                          className="flex-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-[13px] text-[#0F172A] focus:border-[#0B1A2E] focus:outline-none"
                        />
                        <input
                          type="number"
                          min={0}
                          max={9999}
                          value={editingOrder}
                          onChange={(e) =>
                            setEditingOrder(
                              Number.parseInt(e.target.value || "0", 10)
                            )
                          }
                          className="w-20 rounded-md border border-gray-300 px-2.5 py-1.5 text-[13px] text-[#0F172A] focus:border-[#0B1A2E] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEditType(item.id)}
                          disabled={typeActionBusy}
                          aria-label="Save option"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTypeId(null)}
                          aria-label="Cancel edit"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-gray-300 text-slate-600 hover:bg-gray-50"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-semibold text-slate-400">
                              #{item.order}
                            </span>
                            <span className="truncate text-[13.5px] font-medium text-[#0F172A]">
                              {item.label}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleTypeActive(item)}
                            disabled={typeActionBusy}
                            className={`cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                              item.active
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {item.active ? "Active" : "Hidden"}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingTypeId(item.id);
                              setEditingLabel(item.label);
                              setEditingOrder(item.order);
                              setConfirmDeleteTypeId(null);
                            }}
                            aria-label={`Edit ${item.label}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-sky-200 text-sky-600 hover:bg-sky-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          {confirmDeleteTypeId === item.id ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteType(item.id)}
                              disabled={typeActionBusy}
                              className="cursor-pointer rounded-md bg-[#E30613] px-2.5 py-1 text-[11.5px] font-semibold text-white hover:bg-[#c70510]"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTypeId(item.id)}
                              aria-label={`Delete ${item.label}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-red-200 text-[#E30613] hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
