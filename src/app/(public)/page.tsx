import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Layers, Activity } from "lucide-react";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Background glow accents */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="h-[400px] w-[400px] rounded-full bg-blue-500/10 blur-[100px] -translate-y-20 translate-x-20" />
      </div>

      {/* Header / Brand */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 border-b border-slate-800/60 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20">
            <ShieldCheck className="h-5 w-5 stroke-[2.5]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Recover<span className="text-emerald-400">AI</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-xs font-medium text-slate-300 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-900"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition-all"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-4 py-1.5 text-xs font-medium text-slate-300 backdrop-blur shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          <span>Don’t just track lost revenue. Let AI recover it.</span>
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl text-white">
          AI-Powered Autonomous{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            Revenue Recovery
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed">
          RecoverAI helps businesses identify recoverable revenue, analyze payment recovery
          opportunities, and take intelligent actions.
        </p>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950 shadow-lg shadow-emerald-500/25 cursor-pointer"
          >
            <span>Explore Platform</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-6 py-3 text-sm font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-slate-600 focus:ring-offset-2 focus:ring-offset-slate-950 backdrop-blur cursor-pointer"
          >
            <Layers className="h-4 w-4 text-slate-400" />
            <span>Create Account</span>
          </Link>
        </div>

        {/* Feature Highlights Grid Preview */}
        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-3 w-full text-left">
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-sm">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <Activity className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-200">Failure Intelligence</h2>
            <p className="mt-1 text-xs text-slate-400">
              Categorize and analyze failed transactions with automated scoring.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-sm">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-200">AI Decision Engine</h2>
            <p className="mt-1 text-xs text-slate-400">
              Generate personalized recovery strategies and customer communication.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-sm">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-200">Payment Orchestration</h2>
            <p className="mt-1 text-xs text-slate-400">
              Direct integration with Razorpay links, retry flows, and webhooks.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mx-auto w-full max-w-6xl px-6 py-6 border-t border-slate-800/60 text-center text-xs text-slate-400">
        <p>RecoverAI &copy; {new Date().getFullYear()} — Autonomous Revenue Recovery Platform</p>
      </footer>
    </div>
  );
}
