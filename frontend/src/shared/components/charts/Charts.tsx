import { cn } from "@/shared/lib/cn"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"

// ─── Shared Chart Tooltip ──────────────────────────────────────────────────
function ChartTooltipContent({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-card p-3 shadow-dropdown text-sm">
      <p className="font-medium text-card-foreground mb-1.5">{label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-medium text-card-foreground">{entry.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Revenue Trend Chart ────────────────────────────────────────────────────
interface RevenueTrendChartProps {
  data: Array<{ name: string; revenue: number; target?: number }>
  className?: string
}

export function RevenueTrendChart({ data, className }: RevenueTrendChartProps) {
  return (
    <div className={cn("h-72", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="name" className="text-xs" tick={{ fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis className="text-xs" tick={{ fill: "#64748b" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
          <Tooltip content={<ChartTooltipContent />} />
          <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fill="url(#revGradient)" />
          {data[0]?.target !== undefined && (
            <Line type="monotone" dataKey="target" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// ─── Forecast Trend Chart ───────────────────────────────────────────────────
interface ForecastTrendChartProps {
  data: Array<{ name: string; actual?: number; forecast: number; lower?: number; upper?: number }>
  className?: string
}

export function ForecastTrendChart({ data, className }: ForecastTrendChartProps) {
  return (
    <div className={cn("h-72", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="name" className="text-xs" tick={{ fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis className="text-xs" tick={{ fill: "#64748b" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
          <Tooltip content={<ChartTooltipContent />} />
          {data[0]?.upper !== undefined && (
            <Area type="monotone" dataKey="upper" stroke="none" fill="#10b981" fillOpacity={0.06} />
          )}
          {data[0]?.lower !== undefined && (
            <Area type="monotone" dataKey="lower" stroke="none" fill="#ffffff" fillOpacity={1} />
          )}
          {data[0]?.actual !== undefined && (
            <Line type="monotone" dataKey="actual" stroke="#2563eb" strokeWidth={2} dot={false} />
          )}
          <Area type="monotone" dataKey="forecast" stroke="#10b981" strokeWidth={2} fill="url(#forecastGrad)" strokeDasharray={data[0]?.actual !== undefined ? "5 5" : "0"} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// ─── Sales Comparison Chart ─────────────────────────────────────────────────
interface SalesComparisonChartProps {
  data: Array<{ name: string; current: number; previous: number }>
  className?: string
}

export function SalesComparisonChart({ data, className }: SalesComparisonChartProps) {
  return (
    <div className={cn("h-72", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
          <XAxis dataKey="name" className="text-xs" tick={{ fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis className="text-xs" tick={{ fill: "#64748b" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
          <Tooltip content={<ChartTooltipContent />} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="previous" name="Previous Period" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={16} />
          <Bar dataKey="current" name="Current Period" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
