"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";

interface LoginFormProps {
  authConfigured: boolean;
}

export default function LoginForm({ authConfigured }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-[390px] rounded-xl border border-gray-200 bg-white p-7 shadow-sm sm:p-8">
        {/* Centered Ujala Logo */}
        <div className="flex justify-center">
          <div className="flex h-14 items-center justify-center overflow-hidden">
            <Image
              src="/images/logo.png"
              alt="Ujala Pumps"
              width={263}
              height={262}
              priority
              className="h-28 w-28 object-contain"
            />
          </div>
        </div>

        <div className="mt-4 text-center">
          <h1 className="text-[20px] font-bold tracking-[-0.01em] text-[#0F172A]">
            Admin Login
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Enter your credentials to access the admin panel
          </p>
        </div>

        {!authConfigured && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-amber-900"
          >
            Admin credentials are not configured yet. Set{" "}
            <code className="font-mono font-semibold">ADMIN_EMAIL</code>,{" "}
            <code className="font-mono font-semibold">ADMIN_PASSWORD</code>, and{" "}
            <code className="font-mono font-semibold">
              ADMIN_SESSION_SECRET
            </code>{" "}
            in <code className="font-mono font-semibold">.env</code>.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-[#E30613]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none focus:ring-1 focus:ring-[#0B1A2E]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[13px] font-medium text-[#0F172A]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-3.5 pr-10 text-[13.5px] text-[#0F172A] placeholder:text-slate-400 focus:border-[#0B1A2E] focus:outline-none focus:ring-1 focus:ring-[#0B1A2E]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !authConfigured}
            className="mt-2 w-full cursor-pointer rounded-lg bg-[#E30613] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#c70510] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>
      </div>

      <Link
        href="/"
        className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 transition-colors hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Website</span>
      </Link>
    </div>
  );
}
