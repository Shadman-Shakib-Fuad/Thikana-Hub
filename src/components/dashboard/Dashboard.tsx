"use client";

import Link from "next/link";

import {
  ScanSearch,
  ShieldCheck,
  UserRound,
  ArrowRight,
  Database,
  RefreshCw,
  Bookmark,
  History,
  ListChecks,
  BarChart3,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/types/auth";

import DashboardShell from "./DashboardShell";
import "./native-overview.css";

const quickActions = [
  {
    title: "Saved Addresses",
    href: "/dashboard/saved/",
    icon: Bookmark,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Search History",
    href: "/dashboard/history/",
    icon: History,
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Manual Reviews",
    href: "/dashboard/reviews/",
    icon: ListChecks,
    color: "bg-violet-50 text-violet-700",
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics/",
    icon: BarChart3,
    color: "bg-amber-50 text-amber-700",
  },
] as const;

const systemFeatures = [
  {
    title: "Intelligent Matching",
    description:
      "Multilingual address normalization and ranked locality suggestions.",
    icon: ScanSearch,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Secure Authentication",
    description:
      "Protected sessions and role-based access controls.",
    icon: ShieldCheck,
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Encrypted Storage",
    description:
      "Private address fields are protected with AES-256-GCM encryption at rest.",
    icon: Database,
    color: "bg-violet-50 text-violet-700",
  },
] as const;

function DashboardOverview() {
  const { user, refreshUser } = useAuth();

  if (!user) return null;

  const isMerchant = user.role === "merchant";

  const accountDetails = [
    {
      label: "Full Name",
      value: user.name,
      style: "break-words text-slate-800",
    },
    {
      label: "Email Address",
      value: user.email,
      style: "break-all text-slate-800",
    },
    {
      label: "Account Role",
      value: ROLE_LABELS[user.role],
      style: "text-emerald-700",
    },
    {
      label: "Account Status",
      value: user.status,
      style: "capitalize text-slate-800",
    },
    {
      label: "Member Since",
      value: new Date(user.createdAt).toLocaleDateString(
        "en-GB",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      ),
      style: "text-slate-800",
    },
  ];

  return (
    <div className="th-overview space-y-8">

      {/* WELCOME BANNER */}

      <section className="th-overview-welcome relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-800 to-emerald-600 p-6 text-white sm:p-9">

        <div
          aria-hidden="true"
          className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10"
        />

        <div className="relative">

          <p className="mb-3 text-sm font-medium text-emerald-100">
            YOUR SECURE WORKSPACE
          </p>

          <h2 className="text-3xl font-bold sm:text-4xl">
            Welcome, {user.name}!
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-100 sm:text-base">
            Resolve incomplete addresses and manage
            your address workflow securely with
            ThikanaHub.
          </p>

          {isMerchant && (
            <Link
              href="/dashboard/resolve/"
              className="th-overview-welcome-action mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
            >
              Resolve an Address
              <ArrowRight size={18} />
            </Link>
          )}
        </div>
      </section>

      {/* NATIVE MERCHANT QUICK ACTIONS */}

      {isMerchant && (
        <section
          className="th-overview-quick"
          aria-label="Quick actions"
        >
          <h2 className="text-base font-bold text-slate-900">
            Quick Actions
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Access your workspace in one tap.
          </p>

          <div className="th-overview-quick-grid">

            {quickActions.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="th-overview-quick-card"
                >
                  <div
                    className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon
                      size={21}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-slate-800">
                      {item.title}
                    </span>

                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                      className="shrink-0 text-slate-400"
                    />
                  </div>
                </Link>
              );
            })}

          </div>
        </section>
      )}

      {/* SYSTEM FEATURES */}

      <section className="th-overview-features grid gap-4 md:grid-cols-3">

        {systemFeatures.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.title}
              className="th-overview-feature rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div
                className={`th-overview-feature-icon mb-4 w-fit rounded-xl p-3 ${item.color}`}
              >
                <Icon size={25} />
              </div>

              <h3 className="font-bold text-slate-900">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {item.description}
              </p>
            </article>
          );
        })}

      </section>

      {/* ACCOUNT INFORMATION */}

      <section className="th-overview-account rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-slate-100 p-3 text-slate-700">
              <UserRound size={24} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Account Information
              </h2>

              <p className="text-sm text-slate-500">
                Your current account details
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refreshUser()}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

        <dl className="grid gap-5 sm:grid-cols-2">

          {accountDetails.map((item) => (
            <div
              key={item.label}
              className="min-w-0 rounded-xl bg-slate-50 p-4"
            >
              <dt className="text-xs text-slate-500">
                {item.label}
              </dt>

              <dd
                className={`mt-1 font-semibold ${item.style}`}
              >
                {item.value}
              </dd>
            </div>
          ))}

        </dl>
      </section>
    </div>
  );
}

export function Dashboard() {
  return (
    <DashboardShell active="overview">
      <DashboardOverview />
    </DashboardShell>
  );
}

export default Dashboard;
