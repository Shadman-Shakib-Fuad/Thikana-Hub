import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import BrandLogo from "@/components/branding/BrandLogo";
import Footer from "@/components/shared/Footer";

interface LegalPageProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 border-b border-slate-200 pb-7 last:border-0">
      <h2 className="text-xl font-bold text-slate-900">
        {title}
      </h2>

      <div className="space-y-3 text-sm leading-7 text-slate-600 sm:text-base">
        {children}
      </div>
    </section>
  );
}

export default function LegalPage({
  title,
  description,
  children,
}: LegalPageProps) {
  return (
    <>
      <main className="min-h-screen bg-slate-50">
        <header className="bg-slate-950 text-white">
          <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">

            <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-emerald-400">
              <ArrowLeft size={18} />
              Back to Home
            </Link>

            <div className="mb-8 flex items-center gap-3">
              <BrandLogo variant="icon" decorative />
              <span className="text-2xl font-extrabold">
                Thikana<span className="text-emerald-400">Hub</span>
              </span>
            </div>

            <ShieldCheck className="mb-5 text-emerald-400" size={36} />

            <h1 className="text-4xl font-bold sm:text-5xl">
              {title}
            </h1>

            <p className="mt-5 max-w-2xl leading-7 text-slate-300">
              {description}
            </p>

            <p className="mt-5 text-sm text-slate-400">
              Last updated: December 18, 2026
            </p>
          </div>
        </header>

        <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
          <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            {children}
          </div>

          <div className="mt-8 flex flex-wrap gap-5 text-sm font-semibold text-emerald-700">
            <Link href="/privacy/">Privacy Policy</Link>
            <Link href="/terms/">Terms of Service</Link>
            <Link href="/">Homepage</Link>
          </div>
        </article>
      </main>

      <Footer />
    </>
  );
}
