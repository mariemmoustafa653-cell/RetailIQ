import { cn } from "@/shared/lib/cn"
import { TrendingUp, TrendingDown, Minus, type LucideIcon } from "lucide-react"
import { motion } from "framer-motion"

type TrendDirection = "up" | "down" | "neutral"

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: {
    value: number
    direction: TrendDirection
    label?: string
  }
  icon?: LucideIcon
  className?: string
  accentColor?: "primary" | "accent" | "warning" | "destructive"
}

const trendConfig: Record<TrendDirection, { icon: LucideIcon; color: string }> = {
  up: { icon: TrendingUp, color: "text-accent" },
  down: { icon: TrendingDown, color: "text-destructive" },
  neutral: { icon: Minus, color: "text-muted-foreground" },
}

const accentBorderMap = {
  primary: "border-l-primary",
  accent: "border-l-accent",
  warning: "border-l-warning",
  destructive: "border-l-destructive",
}

export function StatCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  className,
  accentColor,
}: StatCardProps) {
  const TrendIcon = trend ? trendConfig[trend.direction].icon : null
  const trendColor = trend ? trendConfig[trend.direction].color : ""

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "rounded-xl border bg-card text-card-foreground shadow-card p-5 flex flex-col gap-3",
        accentColor && `border-l-4 ${accentBorderMap[accentColor]}`,
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
        {Icon && (
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        )}
      </div>

      <div className="flex items-end gap-3">
        <span className="text-2xl font-bold tracking-tight">{value}</span>
        {trend && TrendIcon && (
          <div className={cn("flex items-center gap-1 text-xs font-medium mb-0.5", trendColor)}>
            <TrendIcon className="h-3.5 w-3.5" />
            <span>{Math.abs(trend.value)}%</span>
            {trend.label && <span className="text-muted-foreground">{trend.label}</span>}
          </div>
        )}
      </div>

      {subtitle && (
        <span className="text-xs text-muted-foreground">{subtitle}</span>
      )}
    </motion.div>
  )
}
