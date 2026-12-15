"use client";

import BrandLogo from "@/components/branding/BrandLogo";

import Link from "next/link";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  ScanSearch,
  History,
  Bookmark,
  BarChart3,
  FileText,
  ListChecks,
  ShieldCheck,
  LogOut,
  Loader2,
  AlertCircle,
  RefreshCw,
  House,
  Menu,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/types/auth";

import "./native-dashboard.css";

// =====================================
// DASHBOARD TYPES
// =====================================

interface DashboardShellProps {
  children: ReactNode;

  active:
    | "overview"
    | "resolve"
    | "history"
    | "saved"
    | "reviews"
    | "analytics"
    | "reports"
    | "reviewer";
}

const pageTitles = {
  overview: "Overview",
  resolve: "Address Resolver",
  history: "Search History",
  saved: "Saved Addresses",
  reviews: "Manual Reviews",
  analytics: "Merchant Analytics",
  reports: "Analytics Reports",
  reviewer: "Reviewer Dashboard",
};

// =====================================
// MERCHANT NAVIGATION
// =====================================

const merchantNavigation = [
  {
    id: "resolve",
    href: "/dashboard/resolve/",
    label: "Resolve Address",
    icon: ScanSearch,
  },
  {
    id: "history",
    href: "/dashboard/history/",
    label: "Search History",
    icon: History,
  },
  {
    id: "saved",
    href: "/dashboard/saved/",
    label: "Saved Addresses",
    icon: Bookmark,
  },
  {
    id: "reviews",
    href: "/dashboard/reviews/",
    label: "Manual Reviews",
    icon: ListChecks,
  },
  {
    id: "analytics",
    href: "/dashboard/analytics/",
    label: "Analytics",
    icon: BarChart3,
  },
  {
    id: "reports",
    href: "/dashboard/reports/",
    label: "Reports",
    icon: FileText,
  },
] as const;

// =====================================
// NATIVE MOBILE NAVIGATION
// =====================================

const primaryMerchantNavigation =
  merchantNavigation.filter(
    (item) =>
      item.id === "resolve" ||
      item.id === "saved"
  );

const moreMerchantNavigation =
  merchantNavigation.filter(
    (item) =>
      item.id !== "resolve" &&
      item.id !== "saved"
  );

// =====================================
// DASHBOARD SHELL
// =====================================

export default function DashboardShell({
  children,
  active,
}: DashboardShellProps) {
  const router = useRouter();

  const {
    user,
    status,
    logout,
    refreshUser,
  } = useAuth();

  const [logoutLoading, setLogoutLoading] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState("");

  const [moreOpen, setMoreOpen] =
    useState(false);

  const moreButtonRef =
    useRef<HTMLButtonElement>(null);

  const isMerchant =
    user?.role === "merchant";

  const isReviewer =
    user?.role === "reviewer";

  const redirectReviewer =
    status === "authenticated" &&
    isReviewer &&
    active === "overview";

  // =================================
  // AUTHENTICATION AND REDIRECTION
  // =================================

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/login/");
      return;
    }

    if (redirectReviewer) {
      router.replace("/dashboard/reviewer/");
    }
  }, [
    status,
    redirectReviewer,
    router,
  ]);

  // =================================
  // LOGOUT
  // =================================

  async function handleLogout() {
    if (logoutLoading) return;

    setLogoutError("");
    setLogoutLoading(true);

    try {
      await logout();

      router.replace("/login/");
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to sign out."
      );
    } finally {
      setLogoutLoading(false);
    }
  }

  // =================================
  // AUTHENTICATION LOADING
  // =================================

  if (
    status === "loading" ||
    status === "anonymous" ||
    redirectReviewer
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="th-session-loading text-center" role="status" aria-live="polite">
          {status === "loading" && (
            <div className="th-session-skeleton" aria-hidden="true">
              <div className="th-skeleton th-session-skeleton-banner" />
              <div className="th-session-skeleton-grid">
                <div className="th-skeleton" />
                <div className="th-skeleton" />
              </div>
            </div>
          )}
          <Loader2
            size={40}
            className="mx-auto mb-4 animate-spin text-emerald-600"
          />

          <p className="font-semibold text-slate-700">
            {redirectReviewer
              ? "Opening reviewer workspace..."
              : "Verifying your session..."}
          </p>
        </div>
      </div>
    );
  }

  // =================================
  // CONNECTION ERROR
  // =================================

  if (status === "error" || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <AlertCircle
            size={44}
            className="mx-auto mb-4 text-amber-500"
          />

          <h2 className="text-xl font-bold text-slate-900">
            Connection unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            We could not verify your session.
          </p>

          <button
            type="button"
            onClick={() => void refreshUser()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =================================
  // USER INFORMATION
  // =================================

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  const overviewHref = isReviewer
    ? "/dashboard/reviewer/"
    : "/dashboard/";

  const overviewActive = isReviewer
    ? active === "reviewer"
    : active === "overview";

  const moreActive =
    isMerchant &&
    moreMerchantNavigation.some(
      (item) => item.id === active
    );

  // =================================
  // ROLE-BASED PAGE ACCESS
  // =================================

  const canAccessPage =
    active === "overview" ||

    (active === "reviewer" && isReviewer) ||

    (
      merchantNavigation.some(
        (item) => item.id === active
      ) &&
      isMerchant
    );

  const navClass = (selected: boolean) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
      selected
        ? "bg-emerald-700 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <div className="th-dashboard-root min-h-screen bg-slate-50 lg:flex">

      {/* EXISTING WEBSITE SIDEBAR */}

      <aside className="th-dashboard-sidebar flex w-full flex-col bg-slate-900 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto">

        <Link
          href="/"
          className="flex items-center gap-3 px-6 py-6"
        >
          <BrandLogo variant="icon" decorative />

          <div>
            <h1 className="text-xl font-bold">
              ThikanaHub
            </h1>

            <p className="text-xs text-slate-400">
              Secure Address Workspace
            </p>
          </div>
        </Link>

        <div className="mx-5 border-t border-slate-800" />

        <nav
          aria-label="Dashboard navigation"
          className="flex flex-wrap gap-2 p-4 lg:flex-col"
        >
          <p className="hidden px-4 pb-2 pt-3 text-xs font-semibold tracking-widest text-slate-500 lg:block">
            {isReviewer
              ? "REVIEWER WORKSPACE"
              : isMerchant
                ? "MERCHANT WORKSPACE"
                : "WORKSPACE"}
          </p>

          <Link
            href={overviewHref}
            aria-current={
              overviewActive ? "page" : undefined
            }
            className={navClass(overviewActive)}
          >
            <LayoutDashboard size={20} />

            {isReviewer
              ? "Reviewer Overview"
              : "Overview"}
          </Link>

          {isMerchant &&
            merchantNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={
                    active === item.id
                      ? "page"
                      : undefined
                  }
                  className={navClass(
                    active === item.id
                  )}
                >
                  <Icon size={20} />
                  {item.label}
                </Link>
              );
            })}

          <Link
            href="/"
            className={navClass(false)}
          >
            <House size={20} />
            Homepage
          </Link>
        </nav>

        <div className="mt-auto border-t border-slate-800 p-4">

          <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-800 p-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 font-bold">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user.name}
              </p>

              <p className="text-xs text-slate-400">
                {ROLE_LABELS[user.role]}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={logoutLoading}
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
          >
            {logoutLoading ? (
              <Loader2
                size={20}
                className="animate-spin"
              />
            ) : (
              <LogOut size={20} />
            )}

            {logoutLoading
              ? "Signing out..."
              : "Sign Out"}
          </button>

          {logoutError && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-300"
            >
              {logoutError}
            </p>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <div className="min-w-0 flex-1">

        <header className="th-dashboard-header flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">

          {/* ANDROID-ONLY BRAND HEADER */}

          <div className="th-dashboard-native-brand">

            <Link
              href="/"
              className="flex items-center gap-2"
            >
              <BrandLogo
                variant="icon"
                decorative
              />

              <div>
                <p className="text-lg font-extrabold tracking-tight text-emerald-800">
                  ThikanaHub
                </p>

                <p className="text-[10px] font-medium text-slate-500">
                  Secure Address Workspace
                </p>
              </div>
            </Link>

            <div
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800"
            >
              {initials}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-400">
              Workspace / Dashboard
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-800">
              {pageTitles[active]}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck size={16} />
            Authenticated session
          </div>
        </header>

        {/* PROTECTED CONTENT */}

        <main
          key={`${user.id}:${active}`}
          className="th-motion-enter mx-auto max-w-7xl p-4 sm:p-8"
        >
          {canAccessPage ? (
            children
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">

              <AlertCircle className="mb-3 text-amber-600" />

              <h2 className="font-bold text-amber-900">
                Access restricted
              </h2>

              <p className="mt-2 text-sm text-amber-800">
                Your account role does not have
                permission to access this workspace.
              </p>

              <Link
                href={overviewHref}
                className="mt-4 inline-block text-sm font-semibold text-emerald-700"
              >
                Return to your workspace
              </Link>
            </div>
          )}
        </main>
      </div>

      {/* ANDROID BOTTOM NAVIGATION */}

      <nav
        aria-label="Mobile dashboard navigation"
        className="th-dashboard-native-nav"
        onKeyDown={(event) => {
          if (
            event.key === "Escape" &&
            moreOpen
          ) {
            setMoreOpen(false);
            moreButtonRef.current?.focus();
          }
        }}
      >

        {/* MORE MENU */}

        <div
          id="th-dashboard-more"
          hidden={!moreOpen}
          className="th-dashboard-native-panel th-motion-enter"
        >

          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {user.name}
              </p>

              <p className="mt-1 text-xs text-emerald-700">
                {ROLE_LABELS[user.role]}
              </p>
            </div>
          </div>

          <div className="space-y-1">

            {isMerchant &&
              moreMerchantNavigation.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={
                      active === item.id
                        ? "page"
                        : undefined
                    }
                    onClick={() => setMoreOpen(false)}
                    className="th-dashboard-native-menu-link"
                  >
                    <Icon
                      size={21}
                      aria-hidden="true"
                    />

                    {item.label}
                  </Link>
                );
              })}

            {isMerchant && (
              <Link
                href="/"
                onClick={() => setMoreOpen(false)}
                className="th-dashboard-native-menu-link"
              >
                <House
                  size={21}
                  aria-hidden="true"
                />

                Homepage
              </Link>
            )}
          </div>

          <div className="mt-3 border-t border-slate-200 pt-3">

            <button
              type="button"
              disabled={logoutLoading}
              onClick={() => void handleLogout()}
              className="flex min-h-12 w-full items-center gap-3 rounded-xl bg-red-50 px-3 py-3 text-sm font-semibold text-red-700 disabled:opacity-50"
            >
              {logoutLoading ? (
                <Loader2
                  size={20}
                  className="animate-spin"
                />
              ) : (
                <LogOut size={20} />
              )}

              {logoutLoading
                ? "Signing out..."
                : "Sign Out"}
            </button>

            {logoutError && (
              <p
                role="alert"
                className="mt-2 text-xs text-red-700"
              >
                {logoutError}
              </p>
            )}
          </div>
        </div>

        {/* PRIMARY TABS */}

        <div className="th-dashboard-native-tabs">

          <Link
            href={overviewHref}
            aria-current={
              overviewActive ? "page" : undefined
            }
            data-selected={overviewActive}
            onClick={() => setMoreOpen(false)}
            className="th-dashboard-native-tab"
          >
            <span className="th-dashboard-native-tab-icon">
              <LayoutDashboard
                size={23}
                aria-hidden="true"
              />
            </span>

            Overview
          </Link>

          {isMerchant &&
            primaryMerchantNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={
                    active === item.id
                      ? "page"
                      : undefined
                  }
                  data-selected={active === item.id}
                  onClick={() => setMoreOpen(false)}
                  className="th-dashboard-native-tab"
                >
                  <span className="th-dashboard-native-tab-icon">
                    <Icon
                      size={23}
                      aria-hidden="true"
                    />
                  </span>

                  {item.id === "resolve"
                    ? "Resolve"
                    : "Saved"}
                </Link>
              );
            })}

          {!isMerchant && (
            <Link
              href="/"
              onClick={() => setMoreOpen(false)}
              className="th-dashboard-native-tab"
            >
              <span className="th-dashboard-native-tab-icon">
                <House
                  size={23}
                  aria-hidden="true"
                />
              </span>

              Homepage
            </Link>
          )}

          <button
            ref={moreButtonRef}
            type="button"
            aria-expanded={moreOpen}
            aria-controls="th-dashboard-more"
            data-selected={moreOpen || moreActive}
            onClick={() => setMoreOpen((open) => !open)}
            className="th-dashboard-native-tab"
          >
            <span className="th-dashboard-native-tab-icon">
              <Menu
                size={23}
                aria-hidden="true"
              />
            </span>

            More
          </button>
        </div>
      </nav>
    </div>
  );
}
