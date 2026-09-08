import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  accentColor?: "emerald" | "cyan" | "amber" | "rose" | "indigo" | "purple";
  badge?: string;
}

const colorVariants = {
  emerald: {
    bgIcon: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    glow: "group-hover:border-emerald-500/30",
    textAccent: "text-emerald-400",
  },
  cyan: {
    bgIcon: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    glow: "group-hover:border-cyan-500/30",
    textAccent: "text-cyan-400",
  },
  amber: {
    bgIcon: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    glow: "group-hover:border-amber-500/30",
    textAccent: "text-amber-400",
  },
  rose: {
    bgIcon: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    glow: "group-hover:border-rose-500/30",
    textAccent: "text-rose-400",
  },
  indigo: {
    bgIcon: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    glow: "group-hover:border-indigo-500/30",
    textAccent: "text-indigo-400",
  },
  purple: {
    bgIcon: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    glow: "group-hover:border-purple-500/30",
    textAccent: "text-purple-400",
  },
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = "emerald",
  badge,
}: StatsCardProps) {
  const styles = colorVariants[accentColor];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl transition-all duration-300 hover:border-slate-700/80 hover:shadow-xl hover:shadow-slate-950/50",
        styles.glow
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105",
            styles.bgIcon
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          {value}
        </div>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full border",
              trend.positive
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
            )}
          >
            {trend.value}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between">
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        {badge && (
          <span className="ml-auto text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
