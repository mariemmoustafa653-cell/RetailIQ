import { motion } from "framer-motion"
import { useQuery } from "@tanstack/react-query"
import {
  DollarSign, TrendingUp, ShieldCheck, AlertTriangle,
  PackageCheck, Megaphone, ArrowUpRight, ArrowDownRight,
  Store, Clock, Zap, ChevronRight, Activity,
  Target, Users, Bell
} from "lucide-react"
import { PageHeader, SectionHeader } from "@/shared/components/ui/PageHeader"
import { StatCard } from "@/shared/components/ui/StatCard"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/Card"
import { Badge } from "@/shared/components/ui/Badge"
import { Button } from "@/shared/components/ui/Button"
import { RevenueTrendChart, ForecastTrendChart, SalesComparisonChart } from "@/shared/components/charts/Charts"
import { Skeleton } from "@/shared/components/ui/Skeleton"
import { DashboardService } from "@/shared/api/mock/dashboard.service"
import { cn } from "@/shared/lib/cn"

// ─── Animation Variants ────────────────────────────────────────────────────
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
}

// ─── Priority Styling Helper ────────────────────────────────────────────────
const priorityStyles: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-warning/10 text-warning border-warning/20",
  low: "bg-accent/10 text-accent border-accent/20",
}

// Additional mock data that wasn't in the dashboard service yet for layout completeness
const forecastData = [
  { name: "Mon", actual: 8200, forecast: 8200 },
  { name: "Tue", actual: 7900, forecast: 8100 },
  { name: "Wed", actual: 8600, forecast: 8400 },
  { name: "Thu", actual: 9200, forecast: 8800 },
  { name: "Fri", actual: 11300, forecast: 10500 },
  { name: "Sat", forecast: 12800 },
  { name: "Sun", forecast: 9600 },
]

const comparisonData = [
  { name: "Mon", current: 8200, previous: 7400 },
  { name: "Tue", current: 7900, previous: 7800 },
  { name: "Wed", current: 8600, previous: 8100 },
  { name: "Thu", current: 9200, previous: 8500 },
  { name: "Fri", current: 11300, previous: 10200 },
  { name: "Sat", current: 12800, previous: 11900 },
  { name: "Sun", current: 9600, previous: 9100 },
]

const underperformingStores = [
  { name: "Suburban Outlet", revenue: "$23,100", change: -8.5, reason: "Low foot traffic" },
  { name: "Industrial Zone", revenue: "$18,700", change: -12.3, reason: "New competitor opened" },
  { name: "Old Town Branch", revenue: "$31,400", change: -5.2, reason: "Seasonal drop" },
]

const recommendedActions = [
  { id: 1, priority: "high", title: "Restock Electronics — Downtown", impact: "+$12,400 projected", icon: PackageCheck },
  { id: 2, priority: "high", title: 'Extend "Summer Sale" by 1 week', impact: "+$8,200 projected", icon: Megaphone },
  { id: 3, priority: "medium", title: "Adjust staffing for weekend peak", impact: "15% efficiency gain", icon: Users },
  { id: 4, priority: "low", title: "Review pricing on seasonal items", impact: "+$3,100 projected", icon: Target },
]

const lowStockStores = [
  { store: "Downtown Flagship", items: 5, urgency: "critical" },
  { store: "Mall of Emirates", items: 3, urgency: "warning" },
  { store: "Airport Terminal 3", items: 2, urgency: "warning" },
]

const promotionOpportunities = [
  { title: "Back-to-School Bundle", potential: "+$18,500", confidence: 87 },
  { title: "Weekend Flash Sale — Electronics", potential: "+$12,300", confidence: 92 },
  { title: "Loyalty Member Exclusive", potential: "+$7,800", confidence: 78 },
]

// ─── Page ───────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: DashboardService.getData,
  })

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Executive Dashboard"
        description="Real-time overview of your retail operations"
      >
        <Button variant="outline" size="sm">
          <Clock className="h-4 w-4 mr-2" /> Last 7 Days
        </Button>
        <Button size="sm">
          <Zap className="h-4 w-4 mr-2" /> Quick Actions
        </Button>
      </PageHeader>

      {/* KPI Cards */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading || !data ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="py-4 space-y-3"><Skeleton className="h-4 w-24" /><Skeleton className="h-8 w-32" /><Skeleton className="h-3 w-20" /></CardContent></Card>
          ))
        ) : (
          <>
            <StatCard
              title={data.kpis[0].title}
              value={data.kpis[0].value}
              icon={DollarSign}
              trend={{ value: data.kpis[0].change, direction: data.kpis[0].trend, label: "vs yesterday" }}
              accentColor="primary"
            />
            <StatCard
              title={data.kpis[1].title}
              value={data.kpis[1].value}
              icon={TrendingUp}
              trend={{ value: data.kpis[1].change, direction: data.kpis[1].trend, label: "predicted" }}
              accentColor="accent"
            />
            <StatCard
              title={data.kpis[2].title}
              value={data.kpis[2].value}
              icon={ShieldCheck}
              subtitle="Model MAPE: 3.8%"
              accentColor="accent"
            />
            <StatCard
              title={data.kpis[3].title}
              value={data.kpis[3].value}
              icon={AlertTriangle}
              subtitle="2 require immediate action"
              accentColor="warning"
            />
          </>
        )}
      </motion.div>

      {/* Executive Summary */}
      <motion.div variants={fadeUp}>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              <CardTitle>Executive Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3 text-sm">
              <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
                <p className="text-accent font-semibold mb-1">↑ Revenue trending up</p>
                <p className="text-muted-foreground">Weekly revenue is 8.3% above target. Downtown Flagship is the top contributor, driven by electronics promotions.</p>
              </div>
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-primary font-semibold mb-1">⚡ Forecast accuracy improving</p>
                <p className="text-muted-foreground">The ML model MAPE dropped from 4.2% to 3.8% this week. Confidence intervals are tightening across all stores.</p>
              </div>
              <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                <p className="text-warning font-semibold mb-1">⚠ Action needed</p>
                <p className="text-muted-foreground">5 critical inventory items need restocking at Downtown Flagship. Summer Sale promotion decision due in 48 hours.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Row */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Revenue Trend</CardTitle>
              <Badge variant="outline" className="text-xs">YTD</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading || !data ? <div className="h-[300px] flex items-center justify-center"><Skeleton className="h-[250px] w-full" /></div> : (
              <RevenueTrendChart data={data.revenueChart.map(r => ({ name: r.date, revenue: r.revenue, target: r.forecast }))} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Forecast vs Actual</CardTitle>
              <Badge variant="outline" className="text-xs">This Week</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ForecastTrendChart data={forecastData} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Sales Comparison */}
      <motion.div variants={fadeUp}>
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Sales Comparison — Week over Week</CardTitle>
              <Badge variant="outline" className="text-xs">Current vs Previous</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <SalesComparisonChart data={comparisonData} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Stores + Alerts Row */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top Stores */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Top Performing Stores</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs h-7 px-2">View All <ChevronRight className="h-3 w-3 ml-1" /></Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading || !data ? (
               Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
            ) : data.topStores.map((store, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{i + 1}</div>
                  <div>
                    <p className="text-sm font-medium">{store.name}</p>
                    <p className="text-xs text-muted-foreground">${store.revenue.toLocaleString()}</p>
                  </div>
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-accent">
                  {store.delta >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{store.delta}%
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Underperforming Stores */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Underperforming Stores</CardTitle>
              <Badge variant="destructive" className="text-[10px]">Attention</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {underperformingStores.map((store, i) => (
              <div key={i} className="p-3 rounded-lg border border-destructive/20 bg-destructive/5">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium">{store.name}</p>
                  <span className="flex items-center gap-1 text-xs font-medium text-destructive">
                    <ArrowDownRight className="h-3 w-3" />{Math.abs(store.change)}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{store.revenue} · {store.reason}</p>
              </div>
            ))}

            {/* Low Stock Stores */}
            <div className="pt-2 border-t mt-4">
              <SectionHeader title="Low Stock Stores" />
              {lowStockStores.map((s, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <Store className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">{s.store}</span>
                  </div>
                  <Badge variant={s.urgency === "critical" ? "destructive" : "warning"} className="text-[10px]">
                    {s.items} items
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Critical Alerts */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Smart Alerts</CardTitle>
              <div className="flex items-center gap-1">
                <Bell className="h-3.5 w-3.5 text-muted-foreground" />
                <Badge variant="destructive" className="text-[10px]">{data?.alerts.length || 0}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {isLoading || !data ? (
               Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : data.alerts.map((alert) => (
              <div key={alert.id} className="p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                <div className="flex items-start gap-2">
                  <Badge variant={alert.severity === 'critical' ? 'destructive' : alert.severity === 'warning' ? 'warning' : 'secondary'} className="text-[10px] mt-0.5 shrink-0">
                    {alert.severity === "critical" ? "Critical" : alert.severity === "warning" ? "Warning" : "Info"}
                  </Badge>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.store}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{alert.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Recommended Actions & Promotion Opportunities */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recommended Actions */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Recommended Actions</CardTitle>
              <Badge variant="default" className="text-[10px]">AI Powered</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {recommendedActions.map((action) => (
              <div key={action.id} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors group cursor-pointer">
                <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0 border", priorityStyles[action.priority])}>
                  <action.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{action.title}</p>
                  <p className="text-xs text-muted-foreground">{action.impact}</p>
                </div>
                <Badge variant="outline" className={cn("text-[10px] capitalize", priorityStyles[action.priority])}>{action.priority}</Badge>
                <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Promotion Opportunities */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Promotion Opportunities</CardTitle>
              <Megaphone className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {promotionOpportunities.map((promo, i) => (
              <div key={i} className="p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium">{promo.title}</p>
                  <span className="text-sm font-semibold text-accent">{promo.potential}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-500"
                      style={{ width: `${promo.confidence}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-10 text-right">{promo.confidence}%</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Confidence Score</p>
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-full">
              View All Opportunities <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
