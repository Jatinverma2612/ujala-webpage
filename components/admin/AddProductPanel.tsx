"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Database,
  ImageIcon,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import type { ShowcaseProduct } from "@/lib/default-products";

interface AddProductPanelProps {
  initialProducts: ShowcaseProduct[];
  dbConfigured: boolean;
  dbError?: string;
  adminEmail: string;
}

export default function AddProductPanel({
  initialProducts,
  dbConfigured,
  dbError,
}: AddProductPanelProps) {
  const router = useRouter();
  const [products, setProducts] = useState<ShowcaseProduct[]>(initialProducts);

  // Search / refresh state
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Add / Edit Product modal state (Title, Description, Image only)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ShowcaseProduct | null>(
    null
  );
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [image, setImage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  // Delete confirmation modal state
  const [deletingProduct, setDeletingProduct] =
    useState<ShowcaseProduct | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (deletingProduct) {
        setDeletingProduct(null);
      } else if (modalOpen) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, deletingProduct]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;
    return products.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.shortDescription.toLowerCase().includes(query)
    );
  }, [products, searchQuery]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError("");
    try {
      const res = await fetch("/api/admin/products", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }
      const data = (await res.json()) as {
        products?: ShowcaseProduct[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Failed to refresh products.");
      } else if (data.products) {
        setProducts(data.products);
      }
      router.refresh();
    } catch {
      setError("Network error while refreshing products.");
    } finally {
      setRefreshing(false);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setTitle("");
    setShortDescription("");
    setImage("");
    setError("");
    setPreviewFailed(false);
    setModalOpen(true);
  };

  const openEditModal = (product: ShowcaseProduct) => {
    setEditingProduct(product);
    setTitle(product.title);
    setShortDescription(product.shortDescription);
    setImage(product.image);
    setError("");
    setPreviewFailed(false);
    setModalOpen(true);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be 2 MB or less.");
      e.target.value = "";
      return;
    }

    setUploadingImage(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (res.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed.");
        return;
      }

      setImage(data.url);
      setPreviewFailed(false);
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const isEdit = Boolean(editingProduct);
      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          shortDescription,
          image,
        }),
      });

      if (res.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }

      const data = (await res.json()) as {
        error?: string;
        product?: ShowcaseProduct;
      };

      if (!res.ok || !data.product) {
        setError(
          data.error ||
            (isEdit ? "Failed to update product." : "Failed to add product.")
        );
        setSubmitting(false);
        return;
      }

      if (isEdit && editingProduct) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === editingProduct.id ? data.product! : item
          )
        );
        setSuccess(`Updated "${data.product.title}".`);
      } else {
        setProducts((prev) => [data.product!, ...prev]);
        setSuccess(`Added "${data.product.title}".`);
      }

      setEditingProduct(null);
      setTitle("");
      setShortDescription("");
      setImage("");
      setPreviewFailed(false);
      setModalOpen(false);
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deletingProduct) return;
    setDeletingBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/products/${deletingProduct.id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to delete product.");
        setDeletingBusy(false);
        return;
      }

      setProducts((prev) =>
        prev.filter((item) => item.id !== deletingProduct.id)
      );
      setSuccess(`Deleted "${deletingProduct.title}".`);
      setDeletingProduct(null);
      router.refresh();
    } catch {
      setError("Network error while deleting product.");
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <AdminShell
      activeSection="products"
      mobileTitle="Product Management"
      onLogoutCleanup={() => setProducts([])}
    >
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.01em] text-[#0F172A] sm:text-[24px]">
            Product Management
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Manage showcase products displayed on the storefront (
            {products.length} total)
          </p>
        </div>
      </div>

      {/* DB Warning / Error / Success Alerts */}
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
              in <code className="font-mono font-semibold">.env</code> or Vercel
              Environment Variables to save products.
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
            placeholder="Search products ..."
            className="w-full bg-transparent py-2 text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
          />
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh products"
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
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Product Data Table */}
      <div className="mt-5 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/70 text-[13px] font-semibold text-[#0F172A]">
                <th className="w-16 px-4 py-3.5">S/N</th>
                <th className="w-24 px-4 py-3.5">Image</th>
                <th className="px-4 py-3.5">Product Title</th>
                <th className="px-4 py-3.5">Description</th>
                <th className="w-28 px-4 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[13.5px] text-slate-700">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-12 text-center text-[13.5px] text-slate-500"
                  >
                    {products.length === 0 ? (
                      <div className="flex flex-col items-center gap-3">
                        <p>No products in MongoDB yet.</p>
                        {dbConfigured && !dbError && (
                          <button
                            type="button"
                            onClick={openAddModal}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E30613] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#c70510]"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Add First Product</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      "No products match your search."
                    )}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product, index) => (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-gray-50/70"
                  >
                    <td className="px-4 py-3.5 text-slate-500">{index + 1}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex h-11 w-16 items-center justify-center overflow-hidden rounded border border-gray-200 bg-white p-1">
                        <Image
                          src={product.image}
                          alt={product.title}
                          width={64}
                          height={44}
                          unoptimized
                          className="h-full w-full object-contain mix-blend-multiply"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                      {product.title}
                    </td>
                    <td className="max-w-[420px] px-4 py-3.5">
                      <p className="line-clamp-2 text-[12.5px] text-slate-500">
                        {product.shortDescription}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.title}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-sky-200 text-sky-600 transition-colors hover:bg-sky-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProduct(product)}
                          aria-label={`Delete ${product.title}`}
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

      {/* Add Product Modal (Title, Description, Image only) */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h2
                  id="add-product-modal-title"
                  className="text-[18px] font-bold text-[#0F172A]"
                >
                  {editingProduct ? "Edit Product" : "Add Product"}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-slate-500">
                  {editingProduct
                    ? "Update showcase pump details shown on the storefront."
                    : "Add a showcase pump to the storefront slider."}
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

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="product-title"
                  className="block text-[13px] font-medium text-[#0F172A]"
                >
                  Product Title <span className="text-[#E30613]">*</span>
                </label>
                <input
                  id="product-title"
                  type="text"
                  required
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Solar Submersible Pump"
                  className="mt-1.5 w-full rounded-lg border border-gray-300 px-3.5 py-2 text-[13.5px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="product-description"
                  className="block text-[13px] font-medium text-[#0F172A]"
                >
                  Description <span className="text-[#E30613]">*</span>
                </label>
                <textarea
                  id="product-description"
                  rows={3}
                  required
                  maxLength={220}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Concise 1–2 line summary shown on the product card..."
                  className="mt-1.5 w-full resize-none rounded-lg border border-gray-300 px-3.5 py-2 text-[13.5px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="product-image"
                  className="block text-[13px] font-medium text-[#0F172A]"
                >
                  Image <span className="text-[#E30613]">*</span>
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="mt-1.5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage || !dbConfigured}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-gray-50 px-3.5 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Upload className="h-4 w-4 text-[#E30613]" />
                    <span>
                      {uploadingImage ? "Uploading..." : "Upload from Device"}
                    </span>
                  </button>
                  <span className="text-[11.5px] text-slate-400">
                    PNG, JPG, WebP (Max 2 MB)
                  </span>
                </div>

                <input
                  id="product-image"
                  type="text"
                  required
                  maxLength={500}
                  value={image}
                  onChange={(e) => {
                    setImage(e.target.value);
                    setPreviewFailed(false);
                  }}
                  placeholder="Or paste image URL (https://... or /images/...)"
                  className="mt-2.5 w-full rounded-lg border border-gray-300 px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none"
                />

                <div className="relative mt-3 flex h-[116px] w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 p-2">
                  {image && !previewFailed ? (
                    <>
                      <Image
                        src={image}
                        alt="Product preview"
                        width={200}
                        height={96}
                        unoptimized
                        onError={() => setPreviewFailed(true)}
                        className="h-full w-auto max-w-full object-contain mix-blend-multiply"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImage("");
                          setPreviewFailed(false);
                        }}
                        aria-label="Remove selected image"
                        className="absolute right-2 top-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-slate-500 shadow-xs hover:text-[#E30613]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-slate-400">
                      <ImageIcon className="h-5 w-5" />
                      <span className="text-[11.5px]">
                        Upload an image or paste a URL to preview
                      </span>
                    </div>
                  )}
                </div>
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
                  disabled={submitting || uploadingImage || !dbConfigured}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E30613] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#c70510] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Saving..."
                      : editingProduct
                        ? "Update Product"
                        : "Save Product"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {deletingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeletingProduct(null);
          }}
        >
          <div className="w-full max-w-[400px] rounded-xl bg-white p-6 shadow-xl">
            <h2
              id="delete-product-title"
              className="text-[17px] font-bold text-[#0F172A]"
            >
              Delete Product
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-[#0F172A]">
                {deletingProduct.title}
              </span>
              ? This will remove it from the storefront immediately.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProduct}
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
