import { useState } from "react"
import { motion } from "framer-motion"
import {
  BarChart3, Calendar, ChevronRight, ChevronDown, Store,
  TrendingUp, TrendingDown, ArrowRight, Filter, Download
} from "lucide-react"
import { PageHeader, SectionHeader } from "@/shared/components/ui/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/Card"
import { Badge } from "@/shared/components/ui/Badge"
import { Button } from "@/shared/components/ui/Button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/components/ui/Tabs"
import { SalesComparisonChart, RevenueTrendChart } from "@/shared/components/charts/Charts"
import { cn } from "@/shared/lib/cn"

// ─── Drill-down breadcrumb state ────────────────────────────────────────────
type DrillLevel = "year" | "quarter" | "month" | "week" | "day" | "store"
const drillLabels: Record<DrillLevel, string> = { year: "Yearly", quarter: "Q3 2026", month: "July", week: "Week 27", day: "Jul 3", store: "Downtown" }
const drillOrder: DrillLevel[] = ["year", "quarter", "month", "week", "day", "store"]

const monthlyRevenue = [
  { name: "Jan", revenue: 42000 }, { name: "Feb", revenue: 38500 }, { name: "Mar", revenue: 45200 },
  { name: "Apr", revenue: 48100 }, { name: "May", revenue: 51300 }, { name: "Jun", revenue: 47800 },
  { name: "Jul", revenue: 53200 }, { name: "Aug", revenue: 56100 }, { name: "Sep", revenue: 52400 },
  { name: "Oct", revenue: 58700 }, { name: "Nov", revenue: 62300 }, { name: "Dec", revenue: 67500 },
]

const weeklyComparison = [
  { name: "Mon", current: 8200, previous: 7400 },
  { name: "Tue", current: 7900, previous: 7800 },
  { name: "Wed", current: 8600, previous: 8100 },
  { name: "Thu", current: 9200, previous: 8500 },
  { name: "Fri", current: 11300, previous: 10200 },
  { name: "Sat", current: 12800, previous: 11900 },
  { name: "Sun", current: 9600, previous: 9100 },
]

const storePerformance = [
  { name: "Downtown Flagship", revenue: 127450, growth: 12.4, rank: 1 },
  { name: "Mall of Emirates", revenue: 98320, growth: 8.2, rank: 2 },
  { name: "Airport Terminal 3", revenue: 87150, growth: 5.7, rank: 3 },
  { name: "City Center Plaza", revenue: 76890, growth: 3.1, rank: 4 },
  { name: "Suburban Outlet", revenue: 23100, growth: -8.5, rank: 5 },
  { name: "Old Town Branch", revenue: 31400, growth: -5.2, rank: 6 },
]

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }

export default function AnalyticsPage() {
  const [drillLevel, setDrillLevel] = useState<DrillLevel>("year")
  const currentIdx = drillOrder.indexOf(drillLevel)

  const drillDown = () => {
    if (currentIdx < drillOrder.length - 1) setDrillLevel(drillOrder[currentIdx + 1])
  }
  const navigateTo = (level: DrillLevel) => setDrillLevel(level)

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <PageHeader title="Analytics" description="Deep dive into your retail performance data">
        <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-2" /> Filters</Button>
        <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" /> Export</Button>
      </PageHeader>

      {/* Drill-Down Breadcrumb */}
      <motion.div variants={fadeUp}>
        <Card>
          <CardContent className="py-3 px-4">
            <div className="flex items-center gap-1 text-sm flex-wrap">
              {drillOrder.slice(0, currentIdx + 1).map((level, i) => (
                <div key={level} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
                  <button
                    onClick={() => navigateTo(level)}
                    className={cn(
                      "px-2 py-1 rounded-md transition-colors",
                      level === drillLevel
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    {drillLabels[level]}
                  </button>
                </div>
              ))}
              {currentIdx < drillOrder.length - 1 && (
                <button onClick={drillDown} className="flex items-center gap-1 ml-2 text-xs text-primary hover:underline">
                  Drill deeper <ChevronDown className="h-3 w-3" />
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Analysis Tabs */}
      <motion.div variants={fadeUp}>
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="promotion">Promotion Impact</TabsTrigger>
            <TabsTrigger value="holiday">Holiday Impact</TabsTrigger>
            <TabsTrigger value="competition">Competition</TabsTrigger>
            <TabsTrigger value="stores">Store Comparison</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Revenue Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <RevenueTrendChart data={monthlyRevenue} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Week-over-Week Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <SalesComparisonChart data={weeklyComparison} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="promotion" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Promotion Impact Analysis</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Summer Sale 2026", period: "Jun 15 — Jul 15", lift: 18.4, revenue: "$234,500", status: "active" },
                    { name: "Electronics Flash Sale", period: "Jun 28 — Jul 1", lift: 32.1, revenue: "$87,200", status: "ended" },
                    { name: "Loyalty Member Exclusive", period: "Jul 1 — Jul 7", lift: 12.7, revenue: "$45,800", status: "active" },
                  ].map((promo, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{promo.name}</p>
                          <Badge variant={promo.status === "active" ? "success" : "secondary"} className="text-[10px]">{promo.status}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{promo.period}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-accent">+{promo.lift}% lift</p>
                        <p className="text-xs text-muted-foreground">{promo.revenue} incremental</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="holiday" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Holiday Impact</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { holiday: "Eid Al-Adha", impact: "+42%", revenue: "$312K", emoji: "🕌" },
                    { holiday: "National Day", impact: "+28%", revenue: "$198K", emoji: "🇦🇪" },
                    { holiday: "Black Friday", impact: "+65%", revenue: "$487K", emoji: "🛒" },
                  ].map((h, i) => (
                    <div key={i} className="p-4 rounded-lg border bg-muted/30 text-center">
                      <span className="text-3xl mb-2 block">{h.emoji}</span>
                      <p className="font-semibold">{h.holiday}</p>
                      <p className="text-2xl font-bold text-primary mt-1">{h.impact}</p>
                      <p className="text-xs text-muted-foreground">{h.revenue} total revenue</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="competition" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Competition Analysis</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "RetailIQ (You)", share: 34, change: 2.1, isYou: true },
                    { name: "Competitor A", share: 28, change: -1.2, isYou: false },
                    { name: "Competitor B", share: 22, change: 0.5, isYou: false },
                    { name: "Others", share: 16, change: -1.4, isYou: false },
                  ].map((c, i) => (
                    <div key={i} className={cn("flex items-center gap-4 p-3 rounded-lg", c.isYou ? "bg-primary/5 border border-primary/20" : "bg-muted/30")}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={cn("text-sm font-medium", c.isYou && "text-primary")}>{c.name}</p>
                          {c.isYou && <Badge variant="default" className="text-[10px]">You</Badge>}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full", c.isYou ? "bg-primary" : "bg-muted-foreground/30")} style={{ width: `${c.share}%` }} />
                          </div>
                          <span className="text-xs font-medium w-10 text-right">{c.share}%</span>
                        </div>
                      </div>
                      <span className={cn("text-xs font-medium flex items-center gap-0.5", c.change > 0 ? "text-accent" : "text-destructive")}>
                        {c.change > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {c.change > 0 ? "+" : ""}{c.change}%
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stores" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Store Comparison</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="pb-3 font-medium text-muted-foreground">Rank</th>
                        <th className="pb-3 font-medium text-muted-foreground">Store</th>
                        <th className="pb-3 font-medium text-muted-foreground text-right">Revenue</th>
                        <th className="pb-3 font-medium text-muted-foreground text-right">Growth</th>
                      </tr>
                    </thead>
                    <tbody>
                      {storePerformance.map((store) => (
                        <tr key={store.rank} className="border-b last:border-b-0 hover:bg-muted/50 transition-colors">
                          <td className="py-3">
                            <div className={cn("w-6 h-6 rounded text-xs flex items-center justify-center font-bold", store.rank <= 3 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>{store.rank}</div>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <Store className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{store.name}</span>
                            </div>
                          </td>
                          <td className="py-3 text-right font-medium">${store.revenue.toLocaleString()}</td>
                          <td className="py-3 text-right">
                            <span className={cn("flex items-center justify-end gap-1 font-medium", store.growth >= 0 ? "text-accent" : "text-destructive")}>
                              {store.growth >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                              {store.growth >= 0 ? "+" : ""}{store.growth}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  )
}
